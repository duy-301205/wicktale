"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { authCopy } from "../authCopy";
import { supabase } from "../supabase";

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setFailed(false);
    setMessage("");
    try {
      const { data, error } = await supabase().auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { name: name.trim() },
          emailRedirectTo: window.location.origin,
        },
      });
      if (error) throw error;
      if (!data.session) {
        setMessage(authCopy.signupSent);
        return;
      }
      router.push("/");
    } catch {
      setFailed(true);
      setMessage(authCopy.signupFailed);
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="w-full rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-7">
      <div className="flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-sage-soft text-sage">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">
          Tạo tài khoản Wicktale
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Bắt đầu hành trình đọc và nghe truyện với không gian Ghibli dịu mắt.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="register-name"
            className="block text-xs font-semibold text-ink"
          >
            Tên hiển thị
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            maxLength={100}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Minh"
            className="h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="block text-xs font-semibold text-ink"
          >
            Email
          </label>
          <input
            id="register-email"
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
            htmlFor="register-password"
            className="block text-xs font-semibold text-ink"
          >
            Mật khẩu
          </label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            className="h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
        </div>

        {message && (
          <p role={failed ? "alert" : "status"} className="text-sm text-ink">
            {message}
          </p>
        )}
        <button
          disabled={pending}
          type="submit"
          className="mt-2 flex min-h-[var(--touch-min)] w-full cursor-pointer items-center justify-center rounded-pill bg-lantern text-sm font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern disabled:cursor-wait"
        >
          Đăng ký tài khoản
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-ink-secondary">
        Đã có tài khoản?{" "}
        <Link
          href="/dang-nhap"
          className="font-semibold text-sage underline-offset-4 hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </section>
  );
}
