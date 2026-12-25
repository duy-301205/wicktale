export type StoryMood = "folk" | "noir" | "horror";

export type RightsType = "public_domain" | "original" | "licensed";

export interface StoryItem {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly author: string;
  readonly genreLabel: string;
  readonly mood: StoryMood;
  readonly rightsType: RightsType;
  readonly rightsLabel: string;
  readonly sourceNote: string;
  readonly chapterTitle: string;
  readonly summary: string;
  readonly progressPercent: number;
  readonly currentTimeLabel: string;
  readonly durationLabel: string;
  readonly isSyntheticVoice: boolean;
  readonly coverAccent: "sage" | "lantern" | "mist";
}

export interface MoodCategory {
  readonly id: StoryMood;
  readonly title: string;
  readonly subtitle: string;
  readonly badge: string;
}

export const LANDING_COPY = {
  greetingTitle: "Đèn đêm kể chuyện",
  greetingSubtitle:
    "Khám phá kho truyện đọc kết hợp nghe audio đồng bộ. Đăng nhập để mở khóa toàn bộ chương truyện và lưu tủ sách riêng.",
  heroPrimaryCta: "Đăng nhập để đọc & nghe",
  heroSecondaryCta: "Tạo tài khoản miễn phí",
  heroVoiceNote: "Giọng đọc tổng hợp",
  featuredSectionTitle: "Truyện nổi bật trong kho",
  featuredSectionAction: "Xem tất cả truyện",
  previewActionLabel: "Đăng nhập để đọc",
  moodSectionTitle: "Khám phá theo tâm trạng",
  moodSectionAction: "Tất cả thể loại",
  memberCardTitle: "Quyền lợi thành viên",
  memberCardDescription:
    "Mở khóa đọc và nghe toàn bộ truyện, đồng bộ tiến độ giữa các thiết bị và tùy chỉnh giao diện theo tâm trạng.",
  memberCardCta: "Đăng ký ngay",
  rightsNoticeTitle: "Minh bạch nguồn & giọng đọc",
  rightsNoticeBody:
    "Mỗi tác phẩm trên Wicktale đều ghi rõ loại quyền (Public Domain, Tự biên soạn, Cấp phép) và thông tin giọng đọc tổng hợp.",
} as const;

export const HERO_STORY: StoryItem = {
  id: "ngon-den-duoi-hien-mua",
  slug: "ngon-den-duoi-hien-mua",
  title: "Ngọn Đèn Dưới Hiên Nhà Mưa",
  author: "Wicktale Studio",
  genreLabel: "Đời thường / Cổ tích hiện đại",
  mood: "folk",
  rightsType: "original",
  rightsLabel: "Tự biên soạn",
  sourceNote: "Tác phẩm mẫu tự viết cho prototype Wicktale",
  chapterTitle: "Chương 2: Tiếng chuông gió bên giàn mướp",
  summary:
    "Một đêm mưa đầu hạ ở xóm nhỏ ven đồi, nơi ánh đèn dầu cũ vẫn sáng chờ người đi xa trở về.",
  progressPercent: 34,
  currentTimeLabel: "08:15",
  durationLabel: "24:10",
  isSyntheticVoice: true,
  coverAccent: "sage",
};

export const CONTINUE_STORIES: readonly StoryItem[] = [
  {
    id: "su-tich-dem-trang",
    slug: "su-tich-dem-trang",
    title: "Sự Tích Đêm Trăng Rừng Tre",
    author: "Wicktale Studio",
    genreLabel: "Dân gian",
    mood: "folk",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    sourceNote: "Truyện mẫu tự biên soạn theo mô-típ dân gian",
    chapterTitle: "Trọn bộ • 1 chương",
    summary: "Câu chuyện nhỏ về người gác rừng và ngọn lửa ấm giữa sương đêm.",
    progressPercent: 85,
    currentTimeLabel: "14:20",
    durationLabel: "16:50",
    isSyntheticVoice: true,
    coverAccent: "sage",
  },
  {
    id: "chuyen-tau-cuoi-mua",
    slug: "chuyen-tau-cuoi-mua",
    title: "Chuyến Tàu Cuối Mùa Sương",
    author: "Wicktale Studio",
    genreLabel: "Hiện thực / Trinh thám",
    mood: "noir",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    sourceNote: "Truyện mẫu tự biên soạn",
    chapterTitle: "Chương 3 • Sân ga vắng",
    summary: "Bức thư bỏ quên trên toa tàu đêm dẫn về một ký ức cũ.",
    progressPercent: 62,
    currentTimeLabel: "11:05",
    durationLabel: "18:00",
    isSyntheticVoice: true,
    coverAccent: "mist",
  },
  {
    id: "can-gac-nha-cu",
    slug: "can-gac-nha-cu",
    title: "Tiếng Bước Chân Gác Mái",
    author: "Wicktale Studio",
    genreLabel: "Tâm lý / Kinh dị nhẹ",
    mood: "horror",
    rightsType: "original",
    rightsLabel: "Tự biên soạn",
    sourceNote: "Truyện mẫu tự biên soạn",
    chapterTitle: "Chương 1 • Chiếc chìa khóa đồng",
    summary: "Những âm thanh lặp lại đúng nửa đêm sau cơn mưa rào.",
    progressPercent: 18,
    currentTimeLabel: "04:10",
    durationLabel: "22:40",
    isSyntheticVoice: true,
    coverAccent: "lantern",
  },
];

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
