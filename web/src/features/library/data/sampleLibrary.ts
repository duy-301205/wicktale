import type { RightsType } from "@/features/home";

export type LibraryStatus = "reading" | "saved" | "completed";

export interface LibraryStory {
  readonly id: string;
  readonly title: string;
  readonly author: string;
  readonly genreLabel: string;
  readonly rightsType: RightsType;
  readonly rightsLabel: string;
  readonly chapterTitle: string;
  readonly progressPercent: number;
  readonly durationLabel: string;
  readonly status: LibraryStatus;
  readonly isSyntheticVoice: boolean;
}

export type LibraryTab = "all" | LibraryStatus;

export const LIBRARY_TABS: readonly {
  readonly id: LibraryTab;
  readonly label: string;
}[] = [
  { id: "all", label: "Tất cả" },
  { id: "reading", label: "Đang đọc & nghe" },
  { id: "saved", label: "Đã lưu" },
  { id: "completed", label: "Đã hoàn thành" },
];

export const INITIAL_LIBRARY_STORIES: readonly LibraryStory[] = [
  {
    id: "ngon-den-duoi-hien-mua",
    title: "Ngọn Đèn Dưới Hiên Nhà Mưa",
    author: "Wicktale Studio",
    genreLabel: "Đời thường",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    chapterTitle: "Chương 2 • Tiếng chuông gió bên giàn mướp",
    progressPercent: 34,
    durationLabel: "24:10",
    status: "reading",
    isSyntheticVoice: true,
  },
  {
    id: "chuyen-tau-cuoi-mua",
    title: "Chuyến Tàu Cuối Mùa Sương",
    author: "Wicktale Studio",
    genreLabel: "Trinh thám",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    chapterTitle: "Chương 3 • Sân ga vắng",
    progressPercent: 62,
    durationLabel: "32:15",
    status: "reading",
    isSyntheticVoice: true,
  },
  {
    id: "khu-vuon-hoa-cuc-trang",
    title: "Khu Vườn Hoa Cúc Trắng",
    author: "Wicktale Studio",
    genreLabel: "Cổ tích",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    chapterTitle: "Chương 1 • Hộp thư mùa thu",
    progressPercent: 0,
    durationLabel: "19:30",
    status: "saved",
    isSyntheticVoice: true,
  },
  {
    id: "su-tich-dem-trang",
    title: "Sự Tích Đêm Trăng Rừng Tre",
    author: "Wicktale Studio",
    genreLabel: "Dân gian",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    chapterTitle: "Trọn bộ • 1 chương",
    progressPercent: 100,
    durationLabel: "16:50",
    status: "completed",
    isSyntheticVoice: true,
  },
];
