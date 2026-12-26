import type { ReactNode } from "react";
import type { Metadata } from "next";
import { AdminShell } from "@/features/admin";

export const metadata: Metadata = {
  title: {
    default: "Quản trị | Wicktale",
    template: "%s | Quản trị Wicktale",
  },
};

export default function AdminLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
