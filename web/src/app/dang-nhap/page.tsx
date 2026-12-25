import type { Metadata } from "next";
import { LoginForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Đăng nhập",
};

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-var(--header-height)-5rem)] w-full max-w-md items-center justify-center py-2">
      <LoginForm />
    </div>
  );
}
