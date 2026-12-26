"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, ShieldCheck, User } from "lucide-react";
import { authCopy } from "../authCopy";
import { type AuthUser, useAuthStore } from "../store/useAuthStore";

interface UserMenuProps {
  readonly user: AuthUser;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "W";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

export function UserMenu({ user }: UserMenuProps) {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const [logoutError, setLogoutError] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setOpen(false);
      router.push("/");
    } catch {
      setLogoutError(true);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex min-h-[var(--touch-min)] items-center gap-2.5 rounded-pill border border-line bg-surface py-1 pr-3 pl-1.5 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
      >
        {/* Avatar phong cách Ghibli ấm áp */}
        <span
          aria-hidden="true"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-gradient-to-br from-sage-soft to-lantern-soft text-xs font-bold text-ink"
        >
          {getInitials(user.name)}
        </span>
        <span className="max-w-28 truncate">{user.name}</span>
        <ChevronDown
          className={`h-4 w-4 text-ink-secondary transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Tài khoản người dùng"
          className="absolute right-0 mt-2 w-56 rounded-md border border-line bg-surface p-1.5 shadow-[var(--shadow-float)]"
        >
          <div className="border-b border-line px-3 py-2">
            <p className="truncate text-xs font-bold text-ink">{user.name}</p>
            <p className="truncate text-[11px] text-ink-secondary">
              {user.email}
            </p>
          </div>

          <Link
            role="menuitem"
            href="/ho-so"
            onClick={() => setOpen(false)}
            className="mt-1 flex min-h-[var(--touch-min)] items-center gap-2.5 rounded-sm px-3 text-sm font-medium text-ink transition-colors hover:bg-sage-soft"
          >
            <User className="h-4 w-4 text-sage" aria-hidden="true" />
            <span>Xem hồ sơ</span>
          </Link>

          {user.role === "admin" && (
            <Link
              role="menuitem"
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex min-h-[var(--touch-min)] items-center gap-2.5 rounded-sm px-3 text-sm font-medium text-ink transition-colors hover:bg-sage-soft"
            >
              <ShieldCheck className="h-4 w-4 text-sage" aria-hidden="true" />
              <span>{authCopy.adminMenu}</span>
            </Link>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex min-h-[var(--touch-min)] w-full items-center gap-2.5 rounded-sm px-3 text-sm font-medium text-ink transition-colors hover:bg-lantern-soft/55"
          >
            <LogOut className="h-4 w-4 text-lantern" aria-hidden="true" />
            <span>Đăng xuất</span>
          </button>
          {logoutError && <p role="alert">{authCopy.logoutFailed}</p>}
        </div>
      )}
    </div>
  );
}
