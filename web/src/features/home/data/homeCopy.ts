import type { GenreId } from "@/features/stories";

export interface GenreCategoryCard {
  readonly id: GenreId;
  readonly title: string;
  readonly subtitle: string;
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
  genreSectionTitle: "Khám phá theo thể loại",
  genreSectionAction: "Tất cả thể loại",
  rightsNoticeTitle: "Minh bạch nguồn & giọng đọc",
  rightsNoticeBody:
    "Mỗi tác phẩm trên Wicktale đều ghi rõ loại quyền và thông tin giọng đọc tổng hợp.",
} as const;

export const GENRE_CATEGORIES: readonly GenreCategoryCard[] = [
  {
    id: "doi-thuong",
    title: "Đời thường",
    subtitle: "Ấm áp, chậm rãi, gần gũi nhịp sống thường ngày",
  },
  {
    id: "trinh-tham",
    title: "Trinh thám",
    subtitle: "Trầm lắng, sâu sắc, giàu chi tiết gợi mở",
  },
  {
    id: "tam-ly",
    title: "Tâm lý",
    subtitle: "Khai thác chiều sâu cảm xúc và diễn biến nội tâm",
  },
];
