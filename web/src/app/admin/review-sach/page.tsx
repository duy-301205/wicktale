import type { Metadata } from "next";
import { AdminReviewsView } from "@/features/admin";

export const metadata: Metadata = {
  title: "Quản lý Review sách",
};

export default function AdminReviewsPage() {
  return <AdminReviewsView />;
}
