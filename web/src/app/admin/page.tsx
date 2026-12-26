import type { Metadata } from "next";
import { AdminStoryCatalogView } from "@/features/admin";

export const metadata: Metadata = {
  title: "Kho truyện",
};

export default function AdminPage() {
  return <AdminStoryCatalogView />;
}
