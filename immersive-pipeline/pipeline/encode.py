"""Ghép WAV, tính timestamp theo số mẫu, nén MP3 một lần."""
import argparse, json, subprocess, wave
from pathlib import Path


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("outdir", type=Path)
    ap.add_argument("--pause", type=float, default=0.45, help="khoảng nghỉ giữa các đoạn (giây)")
    ap.add_argument("--bitrate", default="64k")
    args = ap.parse_args()

    load = lambda name: json.loads((args.outdir / name).read_text(encoding="utf-8"))
    chapter, manifest = load("chapter.json"), load("segments.json")
    if chapter["contentHash"] != manifest["contentHash"]:
        raise SystemExit("Văn bản đã đổi: hãy chạy lại tts.py.")
    texts = {p["id"]: p["text"] for p in chapter["paragraphs"]}

    full = args.outdir / "full.wav"
    segments, frames = [], 0
    with wave.open(str(full), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(24000)
        for i, item in enumerate(manifest["files"]):
            with wave.open(str(args.outdir / "segments" / item["file"]), "rb") as w:
                assert (w.getnchannels(), w.getsampwidth(), w.getframerate()) == (1, 2, 24000)
                if i:
                    gap = round(args.pause * 24000)
                    out.writeframes(b"\x00\x00" * gap)
                    frames += gap
                start = frames
                out.writeframes(w.readframes(w.getnframes()))
                frames += w.getnframes()
            segments.append({"id": item["id"], "text": texts[item["id"]],
                             "startTime": round(start / 24000, 3), "endTime": round(frames / 24000, 3)})

    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(full), "-c:a", "libmp3lame",
                    "-b:a", args.bitrate, str(args.outdir / "audio.mp3")], check=True)
    full.unlink()
    (args.outdir / "sync.json").write_text(json.dumps(
        {"version": 1, "chapterId": chapter["chapterId"], "voice": manifest["voice"],
         "contentHash": chapter["contentHash"], "duration": round(frames / 24000, 3),
         "segments": segments}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"audio.mp3 + sync.json, dài {frames / 24000:.1f} giây")


if __name__ == "__main__":
    main()
