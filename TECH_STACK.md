# Công nghệ đề xuất

Phiên bản tra ngày 25/12/2026. Khoá phiên bản bằng lockfile và thử tương thích trước khi nâng cấp.

## Frontend (`web/`)

| Công nghệ | Phiên bản | Dùng để | Lý do |
| --- | --- | --- | --- |
| Node.js | 22 | Runtime | Đáp ứng yêu cầu của Next.js 16 |
| Next.js (App Router) | 16.x | Khung web | SEO cho kho truyện, intercepting route |
| React | 19.x | Giao diện | Đi cùng Next.js |
| TypeScript | 6.x | Kiểu dữ liệu | Đã có 7.x; chỉ nâng khi công cụ trong dự án hỗ trợ |
| Tailwind CSS | 4.x | Style | Mood theme bằng CSS variables |
| Motion | 15.x | Animation | Tên mới của Framer Motion, có `layoutId` |
| Lenis | 1.3.x | Cuộn mượt | Dùng cho auto-scroll |
| Zustand | 5.x | State của player | Nhẹ, chỉ giữ state ít đổi |

## Audio

| Công nghệ | Dùng để |
| --- | --- |
| Thẻ `<audio>` | Giọng đọc: stream, tua, đổi tốc độ |
| Web Audio API (`GainNode`) | Âm thanh nền, chỉnh âm lượng được trên iOS |
| Media Session API | Điều khiển từ màn hình khoá |
| `requestAnimationFrame` + binary search | Đồng bộ chữ và tiếng |

Howler.js và WaveSurfer.js chưa cần: waveform vẽ từ mảng peaks tính sẵn (pipeline hiện chưa sinh peaks).

## Backend (`api/`)

| Công nghệ | Phiên bản | Dùng để |
| --- | --- | --- |
| Python | 3.12 | Chung cho API và pipeline |
| FastAPI | 0.168.x | REST API |
| Pydantic | 2.x | Kiểm tra dữ liệu |
| SQLAlchemy | 2.1.x | ORM |
| Alembic | 1.x | Migration |
| PostgreSQL | bản ổn định mà nhà cung cấp hỗ trợ | Metadata, văn bản, tiến độ |

Đăng nhập: chọn ở giai đoạn 3, ưu tiên OAuth hoặc dịch vụ có sẵn thay vì tự lưu mật khẩu.

## Pipeline (`pipeline/`)

| Công nghệ | Dùng để |
| --- | --- |
| edge-tts 7.x | TTS cho prototype (đường không chính thức) |
| Azure Speech gói trả phí | TTS khi phát hành |
| FFmpeg | Chuyển đổi, nén MP3 mono 64 kbps |
| WhisperX | Căn thời gian cho giọng thu thật |
| boto3 | Upload lên R2 qua S3 API |

## Lưu trữ

- **Cloudflare R2:** audio, ảnh bìa `.webp`, file sync. Dùng custom domain khi chạy thật.
- Tên file kèm hash để cache lâu dài.

## Triển khai và kiểm thử (đề xuất)

| Việc | Công cụ |
| --- | --- |
| Host web | Vercel (kiểm tra điều khoản gói miễn phí nếu có thu tiền) hoặc Cloudflare |
| Host API và DB | VPS dùng Docker Compose, hoặc dịch vụ quản lý sẵn |
| CI | GitHub Actions |
| Test | Vitest, Playwright, pytest |

## Cài đặt khi bắt đầu

    npx create-next-app@16 web --typescript --tailwind --app --src-dir
    cd web
    npm install motion lenis zustand
