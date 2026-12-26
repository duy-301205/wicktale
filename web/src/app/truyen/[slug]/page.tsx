import type { Metadata } from "next";
import { MOCK_STORIES, ApiStoryView, getStoryBySlug } from "@/features/stories";

interface StoryDetailPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export function generateStaticParams() {
  return MOCK_STORIES.map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({
  params,
}: StoryDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const story = getStoryBySlug(slug);

  if (!story) {
    return { title: "Chi tiết truyện" };
  }

  return {
    title: story.title,
    description: story.summary,
  };
}

export default async function StoryDetailPage({
  params,
}: StoryDetailPageProps) {
  const { slug } = await params;
  return (
    <ApiStoryView key={slug} slug={slug} fallback={getStoryBySlug(slug)} />
  );
}
