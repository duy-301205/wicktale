import { Suspense } from "react";
import { HomeEntry } from "@/features/home";
import { WicktaleLoader } from "@/features/layout";
import { loadRecentStories } from "@/features/stories";

async function HomeContent() {
  const featured = await loadRecentStories(AbortSignal.timeout(5000)).catch(
    () => null,
  );
  return <HomeEntry featured={featured} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<WicktaleLoader label="Đang mở trang chủ…" />}>
      <HomeContent />
    </Suspense>
  );
}
