import type { Metadata } from "next";
import { AdminStoryWizardView } from "@/features/admin";

export const metadata: Metadata = {
  title: "Soạn và xuất bản",
};

export default function AdminStoryWizardPage() {
  return <AdminStoryWizardView />;
}
