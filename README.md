# Immersive Reading

Web đọc truyện kết hợp nghe audio, ưu tiên thẩm mỹ, chuyển động mượt và cảm giác đọc chìm đắm.

## Trạng thái

| Phần | Tình trạng |
| --- | --- |
| `pipeline/` | Đã viết, chạy thử bằng engine giả; engine `edge` chưa thử |
| `web/` | Chưa bắt đầu |
| `api/` | Chưa bắt đầu |

Công nghệ sử dụng: xem [TECH_STACK.md](TECH_STACK.md).

## Nội dung

- **Public Domain:** văn học kinh điển Việt Nam và thế giới. Bản tiếng Việt của tác phẩm nước ngoài phải tự dịch hoặc được cấp phép.
- **Tự biên soạn:** drama, kinh dị, tâm lý. Chỉ lấy mô-típ chung, tự dựng diễn biến, nhân vật và cái kết.

Mỗi truyện phải ghi loại quyền (`public_domain`, `original`, `licensed`), nguồn văn bản và người dịch (nếu có).

## Người dùng

- **Độc giả (chưa đăng nhập):** xem trang giới thiệu, duyệt danh sách và thông tin truyện; cần đăng nhập để đọc và nghe.
- **Thành viên:** đọc, nghe và đồng bộ tiến độ giữa các thiết bị.
- **Quản trị:** thêm, sửa, xuất bản truyện.

## Chức năng

Mức ưu tiên: **P1** prototype giao diện, **P2** audio sync, **P3** backend. Mục "Sau" nằm ngoài MVP.

### Khám phá
| Chức năng | Mô tả | Ưu tiên |
| --- | --- | --- |
| Trang chủ showcase | Hero toàn màn hình, nền ambient blur theo màu bìa, card lớn | P1 |
| Chi tiết truyện | Bìa, tóm tắt, danh sách chương, nút đọc tiếp | P1 |
| Shared element transition | Bìa phóng từ card sang trang chi tiết | P1 |

### Đọc
| Chức năng | Mô tả | Ưu tiên |
| --- | --- | --- |
| Mood theme | `folk`, `noir`, `horror` trước; `classic`, `drama` thêm sau | P1 |
| Tùy chỉnh | Cỡ chữ, font, sáng/tối, độ mờ, giảm chuyển động | P1 |
| Đọc tiếp | Nhớ chương và đoạn đang dừng | P2 |

### Nghe
| Chức năng | Mô tả | Ưu tiên |
| --- | --- | --- |
| Floating player | Pill kính mờ, waveform hoặc đĩa than | P1 (giao diện), P2 |
| Ba chế độ | Chỉ đọc, Nghe audio, Vừa đọc vừa nghe | P2 |
| Đồng bộ chữ và tiếng | Sáng đoạn đang đọc, tự cuộn; người dùng cuộn thì tạm ngừng bám | P2 |
| Bấm đoạn để nghe | Tua đến đầu đoạn | P2 |
| Điều khiển | Tốc độ, tua, điều khiển từ màn hình khoá | P2 |
| Âm thanh nền | Âm lượng tách biệt với giọng đọc | P2 |

### Điểm nhấn
| Chức năng | Mô tả | Ưu tiên |
| --- | --- | --- |
| Đạo diễn âm thanh | Hiệu ứng âm thanh, hình ảnh theo đoạn văn; tắt được | P2 |
| Đèn dầu hẹn giờ ngủ | Đèn lụi dần, âm thanh nhỏ dần | Sau |
| Thiệp trích dẫn | Xuất ảnh đoạn trích theo theme | Sau |

### Tài khoản và quản trị
| Chức năng | Mô tả | Ưu tiên |
| --- | --- | --- |
| Đăng ký, đăng nhập | Mở khóa đọc, nghe và đồng bộ tiến độ giữa các thiết bị | P3 |
| Quản trị truyện | Soạn, tải audio, xuất bản | P3 |

## Yêu cầu chất lượng

Đây là mục tiêu đề xuất, chưa được đo.

- LCP dưới 2,5 giây trên điện thoại tầm trung với mạng 4G.
- Highlight không lệch quá khoảng 0,3 giây, kể cả sau 20 phút nghe.
- Không re-render toàn trang khi audio chạy.
- Không tự phát âm thanh khi người dùng chưa bấm.
- Tôn trọng `prefers-reduced-motion`, chữ đủ tương phản, dùng được bằng bàn phím.
- Ghi rõ khi giọng đọc là giọng tổng hợp.

## Cấu trúc thư mục

    web/        Next.js
    api/        FastAPI
    pipeline/   script tạo audio và file sync
    content/    văn bản nguồn

## Chạy pipeline

Cần Python 3.11+ và FFmpeg trong PATH.

    pip install -r pipeline/requirements.txt
    python pipeline/split.py content/mau.txt out/mau --chapter-id mau-01
    python pipeline/tts.py out/mau
    python pipeline/encode.py out/mau

Thử không cần mạng: thêm `--engine fake` vào lệnh `tts.py`.

## Định dạng sync.json

    {
      "version": 1,
      "chapterId": "mau-01",
      "voice": "vi-VN-HoaiMyNeural",
      "contentHash": "sha256:...",
      "duration": 8.18,
      "segments": [
        { "id": "p001", "text": "...", "startTime": 0.0, "endTime": 1.68 }
      ]
    }

Thời gian tính bằng giây. `id` giữ nguyên với đoạn không đổi chữ, miễn là còn `chapter.json` của lần chạy trước.
