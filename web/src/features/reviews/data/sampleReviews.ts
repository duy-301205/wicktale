import type { BookReviewDetail } from "../types/review";

export const REVIEW_COPY = {
  pageTitle: "Review sách",
  pageSubtitle:
    "Góc nhìn cá nhân sau khi đọc và thử áp dụng từng cuốn sách vào đời sống. Có bản chữ và bản nghe lại chính bài review.",
  searchPlaceholder: "Tìm theo tên sách, tác giả hoặc tiêu đề review...",
  searchAriaLabel: "Tìm kiếm bài review sách",
  emptyState: "Chưa có bài review nào khớp với từ khóa bạn tìm.",
  listenHeading: "Nghe bài review",
  listenNote:
    "Đây là bản thu âm đọc lại chính bài review bên dưới, không phải bản đọc toàn bộ cuốn sách.",
  listenButton: "Nghe bài review",
  pauseButton: "Tạm dừng bài review",
  loadingAudio: "Đang tải audio bài review...",
  noAudioNote: "Bài review này đang cập nhật bản audio. Bạn có thể đọc toàn văn bên dưới.",
  audioErrorNote: "Chưa thể phát audio bài review lúc này. Bạn thử lại sau nhé.",
  whoHeading: "Cuốn này hợp với ai?",
  affiliateButtonDefault: "Xem sách",
  affiliateDisclosure:
    "Mình có thể nhận một khoản hoa hồng nhỏ nếu bạn chọn mua sách qua liên kết này.",
  backToList: "Quay lại danh sách Review sách",
} as const;

export const SAMPLE_REVIEWS: readonly BookReviewDetail[] = [
  {
    id: "sample-dac-nhan-tam",
    slug: "dac-nhan-tam",
    bookTitle: "Đắc Nhân Tâm",
    bookAuthor: "Dale Carnegie",
    reviewTitle:
      "Thử áp dụng Đắc Nhân Tâm ngoài đời thực: điều gì hữu ích và khi nào khó dùng",
    summary:
      "Không tóm tắt lại cả cuốn sách, bài viết ghi lại trải nghiệm thử nhớ tên người đối diện, lắng nghe nhiều hơn và những tình huống mà lời khuyên kinh điển này không dễ áp dụng.",
    durationSeconds: 0,
    durationLabel: "Đang cập nhật audio",
    voice: null,
    isSyntheticVoice: false,
    hasAudio: false,
    coverUrl: null,
    viewsCount: 0,
    commentsCount: 0,
    publishedAt: null,
    whoIsItFor:
      "Hợp với người mới đi làm, người hay ngại mở lời trong môi trường mới, hoặc ai muốn rà lại cách mình lắng nghe người khác. Nếu bạn đang tìm kỹ năng đàm phán cứng hay xử lý xung đột sâu ở cấp quản lý, cuốn này chỉ nên xem như nền tảng ban đầu.",
    segments: [
      {
        id: "r1",
        text: "Nhiều người nhắc đến Đắc Nhân Tâm như một cuốn sách dạy cách lấy lòng người khác. Khi đọc lại ở tuổi trưởng thành và thử đem vài nguyên tắc ra dùng trong công việc hằng ngày, mình nhận ra phần giá trị nhất của cuốn sách lại nằm ở những việc rất nhỏ: chú ý lắng nghe thay vì vội phản bác, và gọi đúng tên người đang nói chuyện với mình.",
        startTime: 0,
        endTime: 0,
      },
      {
        id: "r2",
        text: "Điều mình thấy hiệu quả rõ nhất là nguyên tắc đặt câu hỏi mở và giữ im lặng thêm vài giây sau khi người khác trả lời. Trong các buổi trao đổi công việc, chỉ cần không ngắt lời để chứng minh mình đúng, người đối diện thường tự nói ra vấn đề thật sự họ đang vướng, giúp cuộc trò chuyện đỡ căng thẳng hơn rất nhiều.",
        startTime: 0,
        endTime: 0,
      },
      {
        id: "r3",
        text: "Ngược lại, có những lời khuyên trong sách khá khó áp dụng nếu hiểu quá máy móc — đặc biệt là việc khen ngợi hay tránh chỉ trích trực diện. Trong môi trường làm việc cần phản hồi rõ ràng về tiến độ hoặc sai sót, việc vòng vo khen trước rồi mới góp ý đôi khi khiến người nghe mất tập trung vào điều cần sửa.",
        startTime: 0,
        endTime: 0,
      },
      {
        id: "r4",
        text: "Tóm lại, Đắc Nhân Tâm không phải công thức giao tiếp áp dụng cho mọi tình huống. Điểm hay của cuốn sách là nhắc mình chậm lại một nhịp để đặt mình vào góc nhìn của người đối diện, còn cách nói thẳng hay mềm mỏng thế nào vẫn phải tùy hoàn cảnh thực tế.",
        startTime: 0,
        endTime: 0,
      },
    ],
    affiliateUrl: null,
    affiliateLabel: null,
  },
];
