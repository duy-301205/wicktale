"""Tách file .txt (các đoạn cách nhau một dòng trống) thành chapter.json."""
import argparse, hashlib, json, re
from pathlib import Path


def split(text: str) -> list[str]:
    blocks = re.split(r"\n\s*\n", text.replace("\r\n", "\n"))
    return [" ".join(b.split()) for b in blocks if b.strip()]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("input", type=Path)
    ap.add_argument("outdir", type=Path)
    ap.add_argument("--chapter-id", required=True)
    args = ap.parse_args()

    texts = split(args.input.read_text(encoding="utf-8-sig"))
    if not texts:
        raise SystemExit("File đầu vào không có đoạn văn nào.")

    out = args.outdir / "chapter.json"
    old = json.loads(out.read_text(encoding="utf-8")) if out.exists() else {}

    # Giữ id cũ cho đoạn không đổi chữ; đoạn mới hoặc đã sửa nhận id mới.
    pool: dict[str, list[str]] = {}
    for p in old.get("paragraphs", []):
        pool.setdefault(p["text"], []).append(p["id"])
    last = old.get("lastId", 0)

    paragraphs = []
    for t in texts:
        if pool.get(t):
            pid = pool[t].pop(0)
        else:
            last += 1
            pid = f"p{last:03d}"
        paragraphs.append({"id": pid, "text": t})

    digest = hashlib.sha256(json.dumps(paragraphs, ensure_ascii=False).encode()).hexdigest()
    args.outdir.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"chapterId": args.chapter_id, "contentHash": f"sha256:{digest}",
                               "lastId": last, "paragraphs": paragraphs},
                              ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(paragraphs)} đoạn -> {out}")


if __name__ == "__main__":
    main()
