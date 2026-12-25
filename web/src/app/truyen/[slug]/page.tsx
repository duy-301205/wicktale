import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MOCK_STORIES,
  StoryDetailView,
  getStoryBySlug,
} from "@/features/stories";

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
    return { title: "Không tìm thấy truyện" };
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
  const story = getStoryBySlug(slug);

  if (!story) {
    notFound();
  }

  return <StoryDetailView story={story} />;
}
