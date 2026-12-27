"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/features/auth";
import selectStyles from "@/styles/selectPicker.module.css";
import { adminRequest, object, text } from "../utils/adminApi";

const path = "/v1/admin/users";
const pageSize = 20;
const control =
  "min-h-[var(--touch-min)] rounded-md border border-line bg-page px-3 disabled:cursor-not-allowed disabled:opacity-50";

function parseAccount(value: unknown) {
  const row = object(value);
  const role = row.role;
  if (
    (role !== "admin" && role !== "member") ||
    typeof row.is_locked !== "boolean"
  )
    throw new Error("Dữ liệu tài khoản không hợp lệ.");
  return {
    id: text(row.id),
    name: text(row.name),
    email: text(row.email),
    role,
    isLocked: row.is_locked,
  };
}

export function AdminAccountsView() {
  const user = useAuthStore((state) => state.user);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState({ query: "", offset: 0 });
  const [accounts, setAccounts] = useState<ReturnType<typeof parseAccount>[]>(
    [],
  );
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const request = new AbortController();
    const params = new URLSearchParams({
      q: page.query,
      limit: String(pageSize),
      offset: String(page.offset),
    });
    adminRequest(`${path}?${params}`, "GET", undefined, request.signal)
      .then(object)
      .then((data) => {
        if (!Array.isArray(data.items) || typeof data.has_more !== "boolean")
          throw new Error("Danh sách tài khoản không hợp lệ.");
        setAccounts(data.items.map(parseAccount));
        setMore(data.has_more);
      })
      .catch((cause: unknown) => {
        if (!request.signal.aborted) {
          setAccounts([]);
          setMore(false);
          setError(
            cause instanceof Error
              ? cause.message
              : "Không tải được tài khoản.",
          );
        }
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false);
      });
    return () => request.abort();
  }, [page]);

  function go(query: string, offset: number) {
    setLoading(true);
    setError("");
    setPage({ query, offset });
  }

  async function update(
    account: ReturnType<typeof parseAccount>,
    role: string,
    isLocked: boolean,
  ) {
    setSaving(true);
    setError("");
    try {
      const updated = parseAccount(
        await adminRequest(`${path}/${account.id}`, "PATCH", {
          role,
          is_locked: isLocked,
        }),
      );
      setAccounts((rows) =>
        rows.map((row) => (row.id === updated.id ? updated : row)),
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không lưu được tài khoản.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Quản lý tài khoản</h1>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          go(search.trim(), 0);
        }}
      >
        <input
          className={control}
          aria-label="Tên hoặc email"
          placeholder="Tên hoặc email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          maxLength={320}
        />
        <button className={control} disabled={saving}>
          Tìm kiếm
        </button>
      </form>
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status">Đang tải tài khoản…</p>
      ) : (
        <>
          {!accounts.length && !error && <p>Không tìm thấy tài khoản.</p>}
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {accounts.map((account) => {
              const ownAccount = user?.id === account.id;
              return (
                <li
                  key={account.id}
                  className="flex flex-wrap items-center gap-3 p-4"
                >
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="font-semibold">
                      {account.name}
                      {ownAccount && " (bạn)"}
                    </p>
                    <p className="break-all text-sm text-ink-secondary">
                      {account.email}
                    </p>
                  </div>
                  <select
                    className={`${selectStyles.filter} ${control}`}
                    aria-label={`Quyền của ${account.email}`}
                    disabled={saving || ownAccount}
                    value={account.role}
                    onChange={(event) =>
                      void update(account, event.target.value, account.isLocked)
                    }
                  >
                    <option value="member">Thành viên</option>
                    <option value="admin">Quản trị viên</option>
                  </select>
                  <button
                    className={control}
                    type="button"
                    disabled={saving || ownAccount}
                    onClick={() =>
                      void update(account, account.role, !account.isLocked)
                    }
                  >
                    {account.isLocked ? "Mở khóa" : "Khóa tài khoản"}
                  </button>
                </li>
              );
            })}
          </ul>
          {(page.offset > 0 || more) && (
            <div className="flex gap-2">
              <button
                className={control}
                disabled={saving || page.offset === 0}
                onClick={() => go(page.query, page.offset - pageSize)}
              >
                Trang trước
              </button>
              <button
                className={control}
                disabled={saving || !more}
                onClick={() => go(page.query, page.offset + pageSize)}
              >
                Trang sau
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
