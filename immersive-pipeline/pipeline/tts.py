"""Sinh một file WAV cho mỗi đoạn. Đổi nhà cung cấp TTS bằng cách thêm hàm vào ENGINES."""
import argparse, asyncio, hashlib, json, subprocess, tempfile
from pathlib import Path

RATE = 24000


def ffmpeg(*args: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def edge(text: str, voice: str, out: Path) -> None:
    import edge_tts  # chỉ cần khi dùng engine này
    with tempfile.TemporaryDirectory() as tmp:
        mp3 = Path(tmp) / "seg.mp3"
        asyncio.run(edge_tts.Communicate(text, voice).save(str(mp3)))
        ffmpeg("-i", str(mp3), "-ac", "1", "-ar", str(RATE), "-c:a", "pcm_s16le", str(out))


def fake(text: str, voice: str, out: Path) -> None:
    """Tiếng bíp dài theo số chữ, để thử pipeline khi không có mạng."""
    seconds = max(0.5, len(text.split()) * 0.28)
    ffmpeg("-f", "lavfi", "-i", f"sine=frequency=330:sample_rate={RATE}:duration={seconds}",
           "-ac", "1", "-c:a", "pcm_s16le", str(out))


ENGINES = {"edge": edge, "fake": fake}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("outdir", type=Path)
    ap.add_argument("--engine", choices=ENGINES, default="edge")
    ap.add_argument("--voice", default="vi-VN-HoaiMyNeural")
    args = ap.parse_args()

    chapter = json.loads((args.outdir / "chapter.json").read_text(encoding="utf-8"))
    seg_dir = args.outdir / "segments"
    seg_dir.mkdir(exist_ok=True)
    voice = args.voice if args.engine != "fake" else "fake"

    files = []
    for p in chapter["paragraphs"]:
        key = hashlib.sha256(f"{args.engine}|{voice}|{p['text']}".encode()).hexdigest()[:16]
        wav = seg_dir / f"{key}.wav"
        if not wav.exists():  # cache: chỉ đọc lại đoạn đã thay đổi
            part = seg_dir / f"{key}.part.wav"
            ENGINES[args.engine](p["text"], voice, part)
            part.replace(wav)
            print("đã tạo", p["id"])
        files.append({"id": p["id"], "file": wav.name})

    (args.outdir / "segments.json").write_text(json.dumps(
        {"voice": voice, "contentHash": chapter["contentHash"], "files": files}, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
