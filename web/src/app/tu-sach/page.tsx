import type { Metadata } from "next";
import { LibraryView } from "@/features/library";

export const metadata: Metadata = {
  title: "Tủ sách của tôi",
};

export default function LibraryPage() {
  return <LibraryView />;
}
