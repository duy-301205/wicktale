import type { Metadata } from "next";
import { ReviewListView } from "@/features/reviews";

export const metadata: Metadata = {
  title: "Review sách",
};

export default function BookReviewsPage() {
  return <ReviewListView />;
}
