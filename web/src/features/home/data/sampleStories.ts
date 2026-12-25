import {
  getAllMockStories,
  type MockStory,
  type RightsType,
  type StoryMood,
} from "@/features/stories";

export type { RightsType, StoryMood };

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
  readonly coverUrl: string;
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

function toStoryItem(
  story: MockStory,
  options: {
    readonly chapterIndex: number;
    readonly progressPercent: number;
    readonly currentTimeLabel: string;
    readonly coverAccent: "sage" | "lantern" | "mist";
  }
): StoryItem {
  const chapter = story.chapters[options.chapterIndex] ?? story.chapters[0];

  return {
    id: story.id,
    slug: story.slug,
    title: story.title,
    author: story.author,
    genreLabel: story.genreLabel,
    mood: story.mood,
    rightsType: story.rightsType,
    rightsLabel: story.rightsLabel,
    sourceNote: story.sourceNote,
    chapterTitle: chapter?.title ?? `${story.chapters.length} chương`,
    summary: story.summary,
    coverUrl: story.coverUrl,
    progressPercent: options.progressPercent,
    currentTimeLabel: options.currentTimeLabel,
    durationLabel: chapter?.durationLabel ?? story.totalDurationLabel,
    isSyntheticVoice: chapter?.isSyntheticVoice ?? true,
    coverAccent: options.coverAccent,
  };
}

const ALL_MOCK_STORIES = getAllMockStories();

export const HERO_STORY: StoryItem = toStoryItem(ALL_MOCK_STORIES[0], {
  chapterIndex: 1,
  progressPercent: 45,
  currentTimeLabel: "00:38",
  coverAccent: "sage",
});

export const CONTINUE_STORIES: readonly StoryItem[] = [
  toStoryItem(ALL_MOCK_STORIES[0], {
    chapterIndex: 1,
    progressPercent: 45,
    currentTimeLabel: "00:38",
    coverAccent: "sage",
  }),
  toStoryItem(ALL_MOCK_STORIES[1], {
    chapterIndex: 1,
    progressPercent: 62,
    currentTimeLabel: "00:48",
    coverAccent: "mist",
  }),
  toStoryItem(ALL_MOCK_STORIES[2], {
    chapterIndex: 0,
    progressPercent: 25,
    currentTimeLabel: "00:18",
    coverAccent: "lantern",
  }),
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
