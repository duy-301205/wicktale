import { Suspense } from "react";
import type { Metadata } from "next";
import { WicktaleLoader } from "@/features/layout";
import { ApiStoryView } from "@/features/stories";

export const metadata: Metadata = { title: "Chi tiết truyện" };

interface StoryPageProps {
  readonly params: Promise<{ slug: string }>;
}

async function StoryContent({ params }: StoryPageProps) {
  const { slug } = await params;
  return <ApiStoryView key={slug} slug={slug} />;
}

export default function StoryPage(props: StoryPageProps) {
  return (
    <Suspense fallback={<WicktaleLoader label="Đang tải truyện…" />}>
      <StoryContent {...props} />
    </Suspense>
  );
}
