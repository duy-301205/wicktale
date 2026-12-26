import type { Metadata } from "next";
import {
  MOCK_STORIES,
  ApiStoryView,
  getChapterBySlug,
} from "@/features/stories";

interface ReaderPageProps {
  readonly params: Promise<{
    readonly slug: string;
    readonly chuong: string;
  }>;
}

export function generateStaticParams() {
  return MOCK_STORIES.flatMap((story) =>
    story.chapters.map((chapter) => ({
      slug: story.slug,
      chuong: chapter.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: ReaderPageProps): Promise<Metadata> {
  const { slug, chuong } = await params;
  const result = getChapterBySlug(slug, chuong);

  if (!result) {
    return { title: "Đọc truyện" };
  }

  return {
    title: `${result.chapter.title} — ${result.story.title}`,
  };
}

export default async function ReaderPage({ params }: ReaderPageProps) {
  const { slug, chuong } = await params;
  const fallback = getChapterBySlug(slug, chuong)?.story;
  return (
    <ApiStoryView
      key={`${slug}/${chuong}`}
      slug={slug}
      chapterSlug={chuong}
      fallback={fallback}
    />
  );
}
