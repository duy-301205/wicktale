import type { Metadata } from "next";
import { AdminOverviewView } from "@/features/admin";

export const metadata: Metadata = { title: "Tổng quan" };

export default function AdminOverviewPage() {
  return <AdminOverviewView />;
}
