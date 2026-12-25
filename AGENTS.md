# Quy tắc cho agent viết code (Wicktale)

Đọc file này trước khi sinh hoặc sửa code. Đặc tả ở `README.md`, công nghệ ở `TECH_STACK.md`.

## 1. Cách làm việc
- Đọc code liên quan trước khi viết; theo đúng pattern đang có.
- Chỉ sửa trong phạm vi được yêu cầu. Không tiện tay refactor chỗ khác.
- Không thêm thư viện khi chưa được đồng ý.
- Yêu cầu mơ hồ hoặc mâu thuẫn với tài liệu thì hỏi lại.
- Xong việc phải chạy format, lint, type check, test. Chưa chạy được thì nói rõ, không báo là đã chạy.

## 2. Nguyên tắc chung
- Ưu tiên code đơn giản, dễ đọc. Chỉ trừu tượng hoá khi đã lặp lại từ 3 lần.
- Mỗi hàm, component, module làm một việc. File vượt khoảng 250 dòng thì cân nhắc tách.
- Tên biến, hàm, file, commit bằng tiếng Anh. Chữ hiển thị cho người dùng bằng tiếng Việt, gom một chỗ.
- Comment giải thích "tại sao", không lặp lại "làm gì".
- Không để code chết, `console.log`, `print` gỡ lỗi (trừ output của script CLI).
- Không hard-code secret; dùng biến môi trường và cập nhật `.env.example`.
- Không nuốt lỗi: xử lý cụ thể hoặc ném tiếp.

## 3. Frontend (`web/`)
- TypeScript `strict`; không dùng `any`. Dữ liệu từ ngoài vào phải được kiểm tra.
- Mặc định Server Component; chỉ `"use client"` khi cần state, effect hoặc API trình duyệt.
- Tổ chức theo tính năng: `features/<tên>/`. Feature chỉ import feature khác qua `index.ts`.
- `app/` chỉ lo routing và ghép component.
- Component `PascalCase.tsx`, hook `useX.ts`, còn lại `camelCase.ts`.
- Màu, font, khoảng cách lấy từ design token (CSS variables). Không viết mã màu trong component.
- Thêm mood mới chỉ cần thêm token, không thêm `if mood === ...` trong component.

## 4. Audio và animation
- Chỉ có một thẻ `<audio>` cho giọng đọc, đặt ở cấp app.
- Không đưa `currentTime` vào React state; dùng ref và `requestAnimationFrame`.
- Dọn listener, rAF, AudioContext khi unmount.
- Chỉ phát âm thanh sau thao tác của người dùng.
- Animate `transform` và `opacity`; tôn trọng `prefers-reduced-motion`.

## 5. Giao diện
- Hài hoà, dễ đọc: nền dịu, ít màu nhấn, nhiều khoảng trắng.
- Trang chủ không dùng banner kinh dị hay tương phản gắt; không khí kinh dị chỉ ở trang truyện kinh dị.
- Dùng được bằng bàn phím, chữ đủ tương phản, vùng chạm tối thiểu 44px, chạy tốt trên điện thoại.

## 6. Backend (`api/`)
- Phân lớp: `routers` (HTTP) → `services` (nghiệp vụ) → `models` (DB). Router không chứa truy vấn.
- Schema Pydantic cho mọi request và response; không trả thẳng model ORM.
- Đổi DB luôn qua migration Alembic; không sửa migration đã chạy.
- Danh sách phải phân trang. Truy vấn dùng tham số, không ghép chuỗi.
- Kiểm tra quyền ở server.

## 7. Pipeline (`pipeline/`)
- Chạy lại nhiều lần cho cùng kết quả; dùng cache theo hash.
- TTS mới thêm vào `ENGINES`, không sửa bước ghép audio.
- Không đổi `id` của đoạn văn không đổi chữ. Đổi cấu trúc `sync.json` thì tăng `version` và cập nhật tài liệu.

## 8. Nội dung và bản quyền
- Không tự chép văn bản truyện vào code hay dữ liệu mẫu nếu chưa rõ quyền; dùng câu mẫu tự viết.
- Mọi truyện, âm thanh, ảnh, font đều ghi nguồn và giấy phép.

## 9. Test và Git
- Logic thuần (tìm đoạn, tách đoạn, tính timestamp) phải có test. Sửa bug thì thêm test tái hiện.
- Công cụ: ESLint, Prettier, Vitest, Playwright; Ruff, pytest.
- Commit nhỏ, theo Conventional Commits (`feat:`, `fix:`, `refactor:`...). Không commit `.env`, `out/`, file audio.
