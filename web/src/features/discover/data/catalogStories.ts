import type { RightsType, StoryMood } from "@/features/home";

export type GenreCategory =
  | "all"
  | "co-tich"
  | "dan-gian"
  | "doi-thuong"
  | "hien-thuc"
  | "trinh-tham"
  | "tam-ly";

export interface CatalogStory {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly author: string;
  readonly genreId: Exclude<GenreCategory, "all">;
  readonly genreLabel: string;
  readonly mood: StoryMood;
  readonly rightsType: RightsType;
  readonly rightsLabel: string;
  readonly chapterCountLabel: string;
  readonly durationLabel: string;
  readonly summary: string;
  readonly isSyntheticVoice: boolean;
}

export const GENRE_FILTERS: readonly {
  readonly id: GenreCategory;
  readonly label: string;
}[] = [
  { id: "all", label: "Tất cả thể loại" },
  { id: "co-tich", label: "Cổ tích" },
  { id: "dan-gian", label: "Dân gian" },
  { id: "doi-thuong", label: "Đời thường" },
  { id: "hien-thuc", label: "Hiện thực" },
  { id: "trinh-tham", label: "Trinh thám" },
  { id: "tam-ly", label: "Tâm lý" },
];

export const CATALOG_STORIES: readonly CatalogStory[] = [
  {
    id: "ngon-den-duoi-hien-mua",
    slug: "ngon-den-duoi-hien-mua",
    title: "Ngọn Đèn Dưới Hiên Nhà Mưa",
    author: "Wicktale Studio",
    genreId: "doi-thuong",
    genreLabel: "Đời thường",
    mood: "folk",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    chapterCountLabel: "4 chương",
    durationLabel: "24:10",
    summary:
      "Một đêm mưa đầu hạ ở xóm nhỏ ven đồi, nơi ánh đèn dầu cũ vẫn sáng chờ người đi xa trở về.",
    isSyntheticVoice: true,
  },
  {
    id: "su-tich-dem-trang",
    slug: "su-tich-dem-trang",
    title: "Sự Tích Đêm Trăng Rừng Tre",
    author: "Wicktale Studio",
    genreId: "dan-gian",
    genreLabel: "Dân gian",
    mood: "folk",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    chapterCountLabel: "Trọn bộ",
    durationLabel: "16:50",
    summary:
      "Câu chuyện nhỏ về người gác rừng và ngọn lửa ấm giữa sương đêm trên triền núi.",
    isSyntheticVoice: true,
  },
  {
    id: "khu-vuon-hoa-cuc-trang",
    slug: "khu-vuon-hoa-cuc-trang",
    title: "Khu Vườn Hoa Cúc Trắng",
    author: "Wicktale Studio",
    genreId: "co-tich",
    genreLabel: "Cổ tích",
    mood: "folk",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    chapterCountLabel: "3 chương",
    durationLabel: "19:30",
    summary:
      "Cô bé trồng hoa bên ga tàu cũ phát hiện những bức thư gửi từ mùa thu năm trước.",
    isSyntheticVoice: true,
  },
  {
    id: "chuyen-tau-cuoi-mua",
    slug: "chuyen-tau-cuoi-mua",
    title: "Chuyến Tàu Cuối Mùa Sương",
    author: "Wicktale Studio",
    genreId: "trinh-tham",
    genreLabel: "Trinh thám",
    mood: "noir",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    chapterCountLabel: "5 chương",
    durationLabel: "32:15",
    summary:
      "Chiếc đồng hồ bỏ quên trên toa tàu đêm dẫn thám tử về một sân ga bị lãng quên.",
    isSyntheticVoice: true,
  },
  {
    id: "pho-nho-sau-con-mua",
    slug: "pho-nho-sau-con-mua",
    title: "Phố Nhỏ Sau Cơn Mưa Rào",
    author: "Wicktale Studio",
    genreId: "hien-thuc",
    genreLabel: "Hiện thực",
    mood: "noir",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    chapterCountLabel: "2 chương",
    durationLabel: "15:40",
    summary:
      "Những mảnh ghép đời thường tại tiệm sửa đồng hồ cũ ở góc phố yên tĩnh.",
    isSyntheticVoice: true,
  },
  {
    id: "can-gac-nha-cu",
    slug: "can-gac-nha-cu",
    title: "Tiếng Bước Chân Gác Mái",
    author: "Wicktale Studio",
    genreId: "tam-ly",
    genreLabel: "Tâm lý",
    mood: "horror",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    chapterCountLabel: "4 chương",
    durationLabel: "22:40",
    summary:
      "Những âm thanh lặp lại đúng nửa đêm sau cơn mưa rào và chiếc chìa khóa đồng cũ kỹ.",
    isSyntheticVoice: true,
  },
];
