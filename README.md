# Immersive Reading

Web đọc truyện kết hợp nghe audio, ưu tiên thẩm mỹ, chuyển động mượt và cảm giác đọc chìm đắm.

## Trạng thái

| Phần | Tình trạng |
| --- | --- |
| `pipeline/` | Đã viết, chạy thử bằng engine giả; engine `edge` chưa thử |
| `web/` | Frontend v1 với dữ liệu mẫu |
| `api/` | Danh mục, Supabase Auth, đọc truyện, liên kết R2, tiến độ, tủ sách, quản trị và bình luận |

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

## Chạy backend bằng Docker Compose

Tạo `.env` từ `.env.example` ở thư mục gốc và đặt `POSTGRES_PASSWORD`.

    docker compose up -d --build --wait
    docker compose ps -a
    docker compose logs migrate api

Compose đợi PostgreSQL sẵn sàng, chạy `alembic upgrade head`, rồi khởi động API.
Dữ liệu PostgreSQL nằm trong volume `postgres-data`. API mặc định lắng nghe ở
`127.0.0.1:8000`. Khi triển khai lên VPS, đặt reverse proxy HTTPS trước API
và cấu hình `CORS_ORIGINS` theo origin frontend (phân cách bằng dấu phẩy).

- Swagger UI tại `http://localhost:8000/docs`
- `GET /health` kiểm tra tiến trình API và `GET /ready` kiểm tra kết nối PostgreSQL.
- `GET /v1/stories`, `GET /v1/stories/{slug}` và
  `GET /v1/stories/{slug}/chapters` trả danh mục đã xuất bản.
  Các danh sách nhận `limit` và `offset`. Danh mục truyện hỗ trợ `mood` và `genre_id`.

### Supabase Auth

- Trong Supabase, bật đăng nhập bằng email và dùng khóa ký JWT bất đối xứng
  ES256 hoặc RS256. Đặt `SUPABASE_URL` trong `.env` ở thư mục gốc và chạy lại Compose.
- Tạo `web/.env.local` từ `web/.env.example`. Điền cùng URL dự án, publishable
  key và URL FastAPI mà trình duyệt truy cập được.
- Trong cấu hình URL của Supabase Auth, đặt Site URL theo origin frontend và
  cho phép redirect về trang chủ và `/dat-lai-mat-khau`. Ví dụ khi chạy local,
  thêm `http://localhost:3000/` và `http://localhost:3000/dat-lai-mat-khau`.
  Luồng xác nhận và đặt lại mật khẩu dùng PKCE. Hãy mở liên kết từ cùng trình
  duyệt đã gửi yêu cầu.

Frontend gửi access token theo header `Authorization: Bearer <token>` khi gọi
`GET /v1/me` và `PATCH /v1/me`. FastAPI tạo hồ sơ từ UUID `sub` lần đầu nhận token
hợp lệ. Quyền quản trị lấy từ `users.role` trong PostgreSQL. Sau khi tài khoản
đã gọi `GET /v1/me`, người vận hành có quyền DB có thể cấp quyền theo UUID
bằng `UPDATE users SET role = 'admin' WHERE id = '<UUID>';`. Có thể kiểm tra
quyền qua `GET /v1/admin/me`.

### PostgreSQL trên Supabase

Đặt `SUPABASE_DATABASE_URL` trong `.env` ở thư mục gốc bằng chuỗi kết nối
**Session pooler** (cổng `5432`) từ mục **Connect** của project Supabase.
Mã hóa URL các ký tự đặc biệt trong mật khẩu nếu có.

    docker compose -f compose.yaml -f compose.supabase.yaml up -d --build --wait

Alembic tạo bảng trong schema `wicktale` và FastAPI kết nối qua TLS. Lệnh này
khởi động `migrate` và `api`. Nếu đã có dữ liệu local, sao chép dữ liệu sang
schema `wicktale` trước khi chuyển lưu lượng sang database mới. Sau khi kiểm tra,
có thể dừng PostgreSQL local bằng `docker compose stop db`.

Thành viên có thể gọi `GET /v1/stories/{slug}/chapters/{chapter_slug}` để lấy
nội dung và mốc thời gian từng đoạn của chương đã xuất bản.

### Cloudflare R2 cho audio và sync

Tạo bucket riêng tư cho audio và `sync.json`. Điền các biến ở [.env.example](.env.example).
`R2_ENDPOINT_URL` là S3 API endpoint của tài khoản, dạng
`https://<account-id>.r2.cloudflarestorage.com`. `R2_BUCKET` là tên bucket.
Tạo thông tin xác thực **Object Read only** giới hạn vào bucket cho
`R2_ACCESS_KEY_ID` và `R2_SECRET_ACCESS_KEY`. Nếu cần cấp link upload trong API
quản trị, tạo thêm cặp **Object Read & Write** cho cùng bucket và điền
`R2_WRITE_ACCESS_KEY_ID`, `R2_WRITE_SECRET_ACCESS_KEY`. Chạy lại
`docker compose up -d` sau khi cập nhật env.

Thêm CORS trong phần Settings của bucket. Thay origin dưới đây bằng origin
frontend thực tế khi triển khai.

~~~json
[
  {
    "AllowedOrigins": ["http://localhost:3000"],
    "AllowedMethods": ["GET", "HEAD", "PUT"],
    "AllowedHeaders": ["Content-Type", "Range"],
    "ExposeHeaders": ["ETag", "Accept-Ranges", "Content-Range"]
  }
]
~~~

Thành viên gọi `GET /v1/stories/{slug}/chapters/{chapter_slug}/media` để lấy
`audio_url`, `sync_url` và thời hạn tính bằng giây. Link có hiệu lực một giờ.
Gọi lại endpoint để lấy link mới khi hết hạn. Chương chưa có file trả về
`null` ở trường tương ứng.

### Ảnh bìa công khai trên R2

Tạo bucket ảnh bìa riêng trong cùng tài khoản R2 và gắn tên miền công khai,
ví dụ `https://covers.example.com`. Cấu hình `R2_COVER_BUCKET` cùng cặp
`R2_COVER_WRITE_ACCESS_KEY_ID` và `R2_COVER_WRITE_SECRET_ACCESS_KEY` trong
`.env`. Cặp khóa cần quyền **Object Read & Write** giới hạn vào bucket ảnh bìa.
Trong `web/.env.local`, đặt `NEXT_PUBLIC_COVER_BASE_URL=https://covers.example.com`
và khởi động lại frontend. Nếu upload trực tiếp từ trình duyệt, cấu hình CORS
trên bucket ảnh để cho phép `PUT` và header `Content-Type` từ origin quản trị.

Quản trị viên gọi `POST /v1/admin/stories/{story_id}/cover/upload` với
`{"sha256":"<SHA-256 của file WebP>"}`. Gửi file bằng HTTP `PUT` đến URL được
cấp trong 15 phút, với `Content-Type: image/webp`. Sau khi R2 trả thành công,
gọi `PUT /v1/admin/stories/{story_id}` với thông tin truyện, `cover_key` bằng
`key` trả về, và ghi nguồn hoặc giấy phép trong `cover_note`.

API danh mục trả `cover_key` của truyện đã xuất bản. Giao diện v1 ghép khóa với
tên miền công khai khi slug trùng dữ liệu backend và dùng ảnh mẫu nếu ảnh R2
chưa có hoặc tải lỗi.

### Tiến độ, tủ sách và bình luận

| API | Hành vi |
| --- | --- |
| `GET /v1/me/library?status=saved` | Lấy tủ sách của tài khoản hiện tại, nhận `saved`, `reading` hoặc `completed` |
| `GET /v1/me/reading-stats` | Số truyện đang đọc, đã hoàn thành và tổng thời gian nghe của tài khoản hiện tại |
| `PUT /v1/me/library/{slug}`, `DELETE /v1/me/library/{slug}` | Lưu hoặc bỏ lưu truyện |
| `GET /v1/me/progress/{slug}`, `PUT /v1/me/progress/{slug}` | Lấy hoặc cập nhật vị trí đọc/nghe bằng `chapter_slug`, `segment_id`, `position_seconds` và `completed` |
| `GET /v1/me/activity/today` | Thời gian đọc, nghe, chuỗi ngày hoạt động và tiến độ mục tiêu hôm nay |
| `PUT /v1/me/reading-sessions/{session_id}`, `PUT /v1/me/listening-sessions/{session_id}` | Ghi thời lượng tích lũy `elapsed_ms` của phiên có ID UUID |
| `GET /v1/stories/{slug}/comments` | Xem bình luận đã phân trang trên truyện đã xuất bản |
| `POST /v1/stories/{slug}/comments` | Thành viên đăng bình luận bằng trường `content` |
| `PATCH /v1/stories/{slug}/comments/{comment_id}` | Tác giả bình luận sửa nội dung |
| `DELETE /v1/stories/{slug}/comments/{comment_id}` | Tác giả hoặc quản trị viên xóa bình luận |
| `GET /v1/admin/comments` | Quản trị viên xem danh sách phân trang và lọc theo `hidden` |
| `PATCH /v1/admin/comments/{comment_id}/visibility` | Ẩn hoặc hiện lại bình luận bằng trường `hidden` |
| `DELETE /v1/admin/comments/{comment_id}` | Quản trị viên xóa vĩnh viễn bình luận, kể cả khi truyện đang ẩn |

Trình phát ghi thời gian nghe thực tế từ khi bật tính năng này. Tiến độ cũ
tiếp tục dùng để đếm số truyện. Các mốc tua và thời gian phát trước đó không
được cộng vào thời gian nghe.

Thống kê hôm nay tính theo UTC+7, với mục tiêu chung là 20 phút đọc và nghe.
Chuỗi hoạt động đếm các ngày liên tiếp có thời lượng ghi nhận, tính đến hôm qua
nếu hôm nay chưa có hoạt động. Khi nhận một bản ghi phiên, API cộng phần thời
gian tăng thêm vào ngày nhận và bỏ qua bản ghi trùng hoặc cũ hơn. Thời lượng
nghe đã lưu trước migration vẫn nằm trong tổng toàn thời gian.

Bình luận đã ẩn chỉ xuất hiện trong khu quản trị `/admin/binh-luan`.

### Đưa truyện lên kho

1. Dùng tài khoản quản trị gọi `POST /v1/admin/stories` để tạo bản nháp. Dùng
   `PUT /v1/admin/stories/{story_id}` để cập nhật thông tin và nguồn tác phẩm.
2. Với mỗi file `audio.mp3` hoặc `sync.json`, tính SHA-256 của file rồi gọi
   `POST /v1/admin/stories/{story_id}/chapters/{number}/upload` với
   `kind` là `audio` hoặc `sync` và `sha256` là chuỗi hex 64 ký tự. Gửi file
   bằng HTTP `PUT` đến `url` trả về, kèm `Content-Type` đúng bằng
   `content_type`. Chỉ lưu khóa file sau khi R2 trả thành công.
3. Gọi `PUT /v1/admin/stories/{story_id}/chapters/{number}` với thông tin
   chương. Dùng `segments` và `duration` từ file sync làm `segments` và
   `duration_seconds`, rồi gán `audio_key` và `sync_key` từ kết quả bước 2.
4. Gọi `PUT /v1/admin/stories/{story_id}/publication` với
   `{"published": true}`. Đặt `published` thành `false` để ẩn truyện.

Các API và schema cụ thể có trong Swagger UI tại `http://localhost:8000/docs`.

Kiểm tra code trong thư mục `api/` với Python 3.12 và uv.

    uv sync --locked
    uv run ruff format --check
    uv run ruff check
    uv run mypy app migrations tests
    uv run pytest

Sau khi Compose chạy xong migration, có thể chạy thêm test tích hợp trên
PostgreSQL. Test tạo dữ liệu trong một giao dịch và rollback khi kết thúc.
Chạy lệnh này từ thư mục gốc trong PowerShell.

    docker compose run --rm --no-deps -T --user 0 -e WICKTALE_TEST_POSTGRES=1 -v "${PWD}/api/tests:/app/tests:ro" api uv run --locked pytest -q -p no:cacheprovider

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
