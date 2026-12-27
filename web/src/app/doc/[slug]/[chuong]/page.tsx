import { Suspense } from "react";
import type { Metadata } from "next";
import { WicktaleLoader } from "@/features/layout";
import { ApiStoryView } from "@/features/stories";

export const metadata: Metadata = { title: "Đọc truyện" };

interface StoryPageProps {
  readonly params: Promise<{ slug: string; chuong: string }>;
}

async function StoryContent({ params }: StoryPageProps) {
  const { slug, chuong } = await params;
  return (
    <ApiStoryView key={`${slug}/${chuong}`} slug={slug} chapterSlug={chuong} />
  );
}

export default function StoryPage(props: StoryPageProps) {
  return (
    <Suspense fallback={<WicktaleLoader label="Đang tải truyện…" />}>
      <StoryContent {...props} />
    </Suspense>
  );
}
