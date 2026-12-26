"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Headphones,
  Lock,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { authCopy, type AuthUser, useAuthStore } from "@/features/auth";
import {
  SITE_THEME_OPTIONS,
  WicktaleLoader,
  useThemeStore,
} from "@/features/layout";
import { type ListeningMode, usePlayerStore } from "@/features/player";

type FontSizeOption = "small" | "medium" | "large";

const FONT_SIZE_OPTIONS: readonly {
  readonly id: FontSizeOption;
  readonly label: string;
}[] = [
  { id: "small", label: "Nhỏ (16px)" },
  { id: "medium", label: "Vừa (18px)" },
  { id: "large", label: "Lớn (20px)" },
];

const MODE_OPTIONS: readonly {
  readonly id: ListeningMode;
  readonly label: string;
}[] = [
  { id: "read", label: "Chỉ đọc" },
  { id: "listen", label: "Nghe audio" },
  { id: "sync", label: "Vừa đọc vừa nghe" },
];

const READING_STATS = [
  { label: "Đang đọc & nghe", value: "2 truyện", icon: BookOpen },
  { label: "Đã hoàn thành", value: "1 truyện", icon: CheckCircle2 },
  { label: "Thời gian nghe", value: "2 giờ 15 phút", icon: Clock },
] as const;

interface ProfileFormProps {
  readonly user: AuthUser;
  readonly onSave: (payload: { name: string; bio: string }) => Promise<void>;
}

function ProfileEditForm({ user, onSave }: ProfileFormProps) {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(
    user.bio ?? "Yêu thích đọc truyện chậm rãi vào mỗi tối.",
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const [saveError, setSaveError] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setSaveError(false);
    setSavedNotice(false);
    try {
      await onSave({ name, bio });
      setSavedNotice(true);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="profile-name"
          className="flex items-center gap-2 text-xs font-semibold text-ink"
        >
          <User className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
          <span>Tên hiển thị</span>
        </label>
        <input
          id="profile-name"
          required
          maxLength={100}
          type="text"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setSavedNotice(false);
          }}
          className="h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink focus:border-line-strong focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="profile-email"
          className="flex items-center gap-2 text-xs font-semibold text-ink"
        >
          <Mail className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
          <span>Email</span>
        </label>
        <input
          id="profile-email"
          type="email"
          value={user.email}
          disabled
          className="h-11 w-full cursor-not-allowed rounded-pill border border-line bg-subtle/45 px-4 text-sm text-ink-secondary"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="profile-bio"
          className="block text-xs font-semibold text-ink"
        >
          Giới thiệu ngắn
        </label>
        <textarea
          id="profile-bio"
          maxLength={1000}
          rows={3}
          value={bio}
          onChange={(event) => {
            setBio(event.target.value);
            setSavedNotice(false);
          }}
          className="w-full rounded-md border border-line bg-page px-4 py-2.5 text-sm text-ink focus:border-line-strong focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-lantern px-5 text-sm font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>Lưu thay đổi</span>
        </button>

        {saveError && <p role="alert">{authCopy.profileFailed}</p>}
        {savedNotice && (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Đã cập nhật hồ sơ</span>
          </span>
        )}
      </div>
    </form>
  );
}

export function ProfileView() {
  const router = useRouter();
  const { user, hasHydrated, updateProfile, logout } = useAuthStore();
  const { mode, setMode } = usePlayerStore();
  const { siteTheme, setSiteTheme } = useThemeStore();
  const [logoutError, setLogoutError] = useState(false);
  const [fontSize, setFontSize] = useState<FontSizeOption>("medium");

  if (!hasHydrated) {
    return <WicktaleLoader label="Đang tải thông tin hồ sơ..." />;
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-xl rounded-lg border border-line bg-surface p-6 text-center shadow-[var(--shadow-soft)] sm:p-10">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-lantern-soft/70 text-lantern">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">
          Bạn chưa đăng nhập
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Đăng nhập để quản lý hồ sơ cá nhân, tùy chỉnh chế độ đọc và đồng bộ
          tiến độ truyện.
        </p>
        <Link
          href="/dang-nhap"
          className="mt-6 inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-pill bg-lantern px-6 text-sm font-bold text-on-accent"
        >
          Đến trang đăng nhập
        </Link>
      </section>
    );
  }

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/");
    } catch {
      setLogoutError(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner thông tin thành viên */}
      <section className="rounded-lg border border-line bg-gradient-to-br from-surface via-subtle/50 to-sage-soft/70 p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-line bg-gradient-to-br from-sage-soft to-lantern-soft text-xl font-bold text-ink shadow-xs">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-2xl font-bold tracking-tight text-ink">
                  {user.name}
                </h1>
                <span className="rounded-pill border border-line bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-sage">
                  Thành viên Wicktale
                </span>
              </div>
              <p className="mt-0.5 truncate text-sm text-ink-secondary">
                {user.email}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                {user.bio ?? "Yêu thích đọc truyện chậm rãi vào mỗi tối."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/tu-sach"
              className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-pill border border-line bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft"
            >
              Mở tủ sách của tôi
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[var(--touch-min)] items-center justify-center gap-2 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-lantern-soft/50"
            >
              <LogOut className="h-3.5 w-3.5 text-lantern" aria-hidden="true" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>

        {logoutError && <p role="alert">{authCopy.logoutFailed}</p>}
        {/* Thống kê đọc & nghe */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {READING_STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex items-center gap-3 rounded-md border border-line bg-surface/90 px-4 py-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-ink-secondary">
                    {stat.label}
                  </p>
                  <p className="text-sm font-bold text-ink">{stat.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bố cục 2 cột chi tiết */}
      <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
        {/* Cột trái: Chỉnh sửa thông tin cá nhân */}
        <section
          aria-labelledby="profile-edit-heading"
          className="rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)]"
        >
          <h2
            id="profile-edit-heading"
            className="mb-4 text-lg font-bold tracking-tight text-ink"
          >
            Thông tin cá nhân
          </h2>
          <ProfileEditForm
            key={`${user.email}-${user.name}`}
            user={user}
            onSave={updateProfile}
          />
        </section>

        {/* Cột phải: Tùy chọn đọc/nghe & Trạng thái phiên */}
        <div className="space-y-5">
          <section
            aria-labelledby="preferences-heading"
            className="rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)]"
          >
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                className="h-4 w-4 text-sage"
                aria-hidden="true"
              />
              <h2
                id="preferences-heading"
                className="text-base font-bold tracking-tight text-ink"
              >
                Tùy chọn đọc &amp; nghe mặc định
              </h2>
            </div>

            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
                  <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Chế độ khi mở truyện</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {MODE_OPTIONS.map((option) => {
                    const active = mode === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setMode(option.id)}
                        aria-pressed={active}
                        className={`min-h-[38px] rounded-pill border px-3.5 text-xs font-semibold transition-colors ${
                          active
                            ? "border-lantern bg-lantern-soft/75 text-ink"
                            : "border-line bg-page text-ink-secondary hover:text-ink"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 border-t border-line pt-4">
                <p className="text-xs font-semibold text-ink-secondary">
                  Cỡ chữ đọc mặc định
                </p>
                <div className="flex flex-wrap gap-2">
                  {FONT_SIZE_OPTIONS.map((option) => {
                    const active = fontSize === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setFontSize(option.id)}
                        aria-pressed={active}
                        className={`min-h-[38px] rounded-pill border px-3.5 text-xs font-semibold transition-colors ${
                          active
                            ? "border-sage bg-sage-soft text-ink"
                            : "border-line bg-page text-ink-secondary hover:text-ink"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 border-t border-line pt-4">
                <p className="text-xs font-semibold text-ink-secondary">
                  Màu nền toàn trang web
                </p>
                <div className="flex flex-wrap gap-2">
                  {SITE_THEME_OPTIONS.map((option) => {
                    const active = siteTheme === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSiteTheme(option.id)}
                        aria-pressed={active}
                        className={`inline-flex min-h-[38px] items-center gap-2 rounded-pill border px-3.5 text-xs font-semibold transition-colors ${
                          active
                            ? "border-sage bg-sage-soft text-ink"
                            : "border-line bg-page text-ink-secondary hover:text-ink"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-3.5 w-3.5 rounded-full border ${option.swatchClass}`}
                        />
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-sage"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h2 className="text-xs font-bold tracking-wide text-ink uppercase">
                  Phiên đăng nhập &amp; đồng bộ
                </h2>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  Hiện tại hồ sơ và tiến độ đang được lưu trên trình duyệt (giai
                  đoạn hoàn thiện giao diện). Khi nối backend ở giai đoạn 3, dữ
                  liệu sẽ tự động đồng bộ đa thiết bị.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
