import type { Metadata } from "next";
import { AdminAccountsView } from "@/features/admin";

export const metadata: Metadata = { title: "Tài khoản" };

export default function AdminAccountsPage() {
  return <AdminAccountsView />;
}
