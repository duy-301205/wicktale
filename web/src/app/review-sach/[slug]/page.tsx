import type { Metadata } from "next";
import { ReviewDetailView } from "@/features/reviews";

export const metadata: Metadata = {
  title: "Chi tiết review sách",
};

export default async function BookReviewDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ReviewDetailView slug={slug} />;
}
