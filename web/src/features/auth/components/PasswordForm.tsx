"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authCopy } from "../authCopy";
import { authConfigured, supabase } from "../supabase";

export function PasswordForm({ reset = false }: { reset?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);
  const [ready, setReady] = useState(!reset);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!reset || !authConfigured) return;
    const { data } = supabase().auth.onAuthStateChange((_event, session) => {
      setReady(Boolean(session));
      setMessage(session ? "" : authCopy.resetInvalid);
      setFailed(!session);
    });
    return () => data.subscription.unsubscribe();
  }, [reset]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setFailed(false);
    try {
      if (reset) {
        const { error } = await supabase().auth.updateUser({ password: value });
        if (error) throw error;
        router.replace("/");
      } else {
        const { error } = await supabase().auth.resetPasswordForEmail(
          value.trim(),
          {
            redirectTo: new URL("/dat-lai-mat-khau", window.location.origin)
              .href,
          },
        );
        if (error) throw error;
        setMessage(authCopy.resetSent);
      }
    } catch {
      setFailed(true);
      setMessage(reset ? authCopy.passwordFailed : authCopy.resetFailed);
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-md rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
      <h1 className="text-2xl font-bold text-ink">
        {reset ? authCopy.resetTitle : authCopy.forgotTitle}
      </h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label
          className="block text-sm font-semibold text-ink"
          htmlFor="recovery-input"
        >
          {reset ? authCopy.newPassword : authCopy.email}
        </label>
        <input
          id="recovery-input"
          required
          disabled={!ready}
          type={reset ? "password" : "email"}
          autoComplete={reset ? "new-password" : "email"}
          minLength={reset ? 8 : undefined}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink"
        />
        {message && (
          <p role={failed ? "alert" : "status"} className="text-sm text-ink">
            {message}
          </p>
        )}
        <button
          type="submit"
          disabled={pending || !ready}
          className="min-h-[var(--touch-min)] w-full rounded-pill bg-lantern px-4 text-sm font-bold text-on-accent disabled:opacity-60"
        >
          {pending
            ? authCopy.loading
            : reset
              ? authCopy.savePassword
              : authCopy.sendReset}
        </button>
      </form>
      <Link
        href={reset ? "/quen-mat-khau" : "/dang-nhap"}
        className="mt-3 inline-flex min-h-[var(--touch-min)] items-center text-sm text-sage hover:underline"
      >
        {reset ? authCopy.forgotTitle : authCopy.login}
      </Link>
    </section>
  );
}
