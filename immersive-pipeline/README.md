# Pipeline audio
Cần Python 3.10+ và FFmpeg trong PATH. Chạy trong thư mục gốc (PowerShell hoặc bash):

    pip install -r pipeline/requirements.txt
    python pipeline/split.py content/mau.txt out/mau --chapter-id mau-01
    python pipeline/tts.py out/mau
    python pipeline/encode.py out/mau

Thử không cần mạng: thêm `--engine fake` vào lệnh tts.py.
