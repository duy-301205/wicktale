import { Suspense } from "react";
import type { Metadata } from "next";
import { DiscoverView } from "@/features/discover";
import { WicktaleLoader } from "@/features/layout";

export const metadata: Metadata = {
  title: "Khám phá",
};

export default function DiscoverPage() {
  return (
    <Suspense fallback={<WicktaleLoader label="Đang mở kho truyện..." />}>
      <DiscoverView />
    </Suspense>
  );
}
