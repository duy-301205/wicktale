"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lamp } from "lucide-react";
import { requestAccount } from "../accountApi";
import { authCopy } from "../authCopy";
import { getLoginDestination } from "../loginDestination";
import { useAuthStore } from "../store/useAuthStore";
import { supabase } from "../supabase";
import { PasswordInput } from "./PasswordInput";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setErrorMessage("");
    try {
      const { data, error } = await supabase().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error || !data.session) {
        setErrorMessage(authCopy.loginFailed);
        return;
      }
      const user = await requestAccount(data.session.access_token).catch(
        () => null,
      );
      if (!user) {
        setErrorMessage(authCopy.profileFailed);
        return;
      }
      useAuthStore.setState({ user, hasHydrated: true });
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(getLoginDestination(user.role, next));
    } catch {
      setErrorMessage(authCopy.loginFailed);
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="w-full rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-7">
      <div className="flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-lantern-soft/80 text-ink">
          <Lamp className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">
          Đăng nhập Wicktale
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Đăng nhập để đọc và nghe truyện.
        </p>
        {errorMessage && (
          <p role="alert" className="mt-3 text-sm font-medium text-error">
            {errorMessage}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold text-ink"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="minh@example.com"
            className="h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold text-ink"
          >
            Mật khẩu
          </label>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            required
            value={password}
            onChange={setPassword}
            placeholder="••••••••"
          />
        </div>

        <Link
          href="/quen-mat-khau"
          className="inline-flex min-h-[var(--touch-min)] items-center text-sm text-sage hover:underline"
        >
          {authCopy.forgotTitle}
        </Link>
        <button
          disabled={pending}
          type="submit"
          className="mt-2 flex min-h-[var(--touch-min)] w-full cursor-pointer items-center justify-center rounded-pill bg-lantern text-sm font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern disabled:cursor-wait"
        >
          Đăng nhập
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-ink-secondary">
        Chưa có tài khoản?{" "}
        <Link
          href="/dang-ky"
          className="font-semibold text-sage underline-offset-4 hover:underline"
        >
          Đăng ký ngay
        </Link>
      </p>
    </section>
  );
}
