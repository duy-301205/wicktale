import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Đăng ký",
};

export default function RegisterPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-var(--header-height)-5rem)] w-full max-w-md items-center justify-center py-2">
      <RegisterForm />
    </div>
  );
}
