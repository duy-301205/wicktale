import type { Metadata } from "next";
import { AmbientView } from "@/features/ambient";

export const metadata: Metadata = {
  title: "Âm thanh nền",
};

export default function AmbientPage() {
  return <AmbientView />;
}
