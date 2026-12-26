import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MOCK_STORIES,
  StoryReaderView,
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
    }))
  );
}

export async function generateMetadata({
  params,
}: ReaderPageProps): Promise<Metadata> {
  const { slug, chuong } = await params;
  const result = getChapterBySlug(slug, chuong);

  if (!result) {
    return { title: "Không tìm thấy chương truyện" };
  }

  return {
    title: `${result.chapter.title} — ${result.story.title}`,
  };
}

export default async function ReaderPage({ params }: ReaderPageProps) {
  const { slug, chuong } = await params;
  const result = getChapterBySlug(slug, chuong);

  if (!result) {
    notFound();
  }

  return <StoryReaderView story={result.story} chapter={result.chapter} />;
}
