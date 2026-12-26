import type { Metadata } from "next";
import { AdminMoodAudioView } from "@/features/admin";

export const metadata: Metadata = { title: "Âm thanh và mood" };

export default function AdminMoodAudioPage() {
  return <AdminMoodAudioView />;
}
