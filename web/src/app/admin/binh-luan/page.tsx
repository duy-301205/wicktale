import type { Metadata } from "next";
import { AdminCommentsView } from "@/features/admin";

export const metadata: Metadata = {
  title: "Bình luận",
};

export default function AdminCommentsPage() {
  return <AdminCommentsView />;
}
