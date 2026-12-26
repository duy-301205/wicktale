import type { StoryMood } from "@/features/stories";

export interface MoodCategory {
  readonly id: StoryMood;
  readonly title: string;
  readonly subtitle: string;
  readonly badge: string;
}

export const HOME_COPY = {
  emptyCatalog: "Kho truyện chưa có tác phẩm xuất bản.",
  catalogFailed: "Chưa thể tải truyện mới. Vui lòng thử lại sau.",
  readingHeading: "Tiếp tục đọc & nghe",
  libraryLink: "Xem tủ sách của tôi",
  readingLoading: "Đang tải tiến độ đọc…",
  readingFailed: "Chưa thể tải tiến độ đọc.",
  readingEmpty: "Chưa có truyện đang đọc dở.",
  retry: "Thử lại",
  continue: "Đọc & nghe tiếp",
  chapterProgress: "Tiến độ chương",
  latestHeading: "Truyện mới xuất bản",
  discover: "Khám phá kho truyện",
  voiceNote: "Giọng đọc tổng hợp",
  moodSectionTitle: "Khám phá theo tâm trạng",
  moodSectionAction: "Tất cả thể loại",
  rightsNoticeTitle: "Minh bạch nguồn & giọng đọc",
  rightsNoticeBody:
    "Mỗi tác phẩm trên Wicktale đều ghi rõ loại quyền và thông tin giọng đọc tổng hợp.",
} as const;

export const MOOD_CATEGORIES: readonly MoodCategory[] = [
  {
    id: "folk",
    title: "Cổ tích & Dân gian",
    subtitle: "Ấm áp, chậm rãi, gần gũi thiên nhiên",
    badge: "Folk",
  },
  {
    id: "noir",
    title: "Hiện thực & Trinh thám",
    subtitle: "Trầm lắng, sâu sắc, giàu nhịp kể",
    badge: "Noir",
  },
  {
    id: "horror",
    title: "Kinh dị & Tâm lý",
    subtitle: "Hồi hộp vừa phải, tập trung không khí",
    badge: "Horror",
  },
];
