# -*- coding: utf-8 -*-
"""Chép mọi ảnh đang dùng từ dinhvitoancau.net vào content/uploads/viettech/ (định dạng WebP)
và đổi đường dẫn trong content/*.json sang /uploads/viettech/... Chạy trên GitHub Actions."""
import glob, io, json, os, re, sys, time, urllib.parse, urllib.request
from PIL import Image

SRC = "https://dinhvitoancau.net/image/"
OUT = os.path.join("content", "uploads", "viettech")
UA = {"User-Agent": "Mozilla/5.0 (compatible; viettech-site-build)"}
os.makedirs(OUT, exist_ok=True)
done, failed = {}, []

def local(url):
    if url in done:
        return done[url]
    rel = urllib.parse.unquote(url[len(SRC):])
    rel = re.sub(r"^cache/", "", rel)
    rel = re.sub(r"[^A-Za-z0-9/._-]+", "-", rel).lower()
    rel = re.sub(r"\.(png|jpe?g|gif|webp)$", "", rel) + ".webp"
    dst = os.path.join(OUT, rel)
    data = None
    for i in range(3):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
            break
        except Exception as e:
            print("retry", url, e); time.sleep(3)
    if not data:
        failed.append(url); done[url] = url
        return url
    im = Image.open(io.BytesIO(data))
    im.seek(0)
    im = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") else im.convert("RGB")
    if max(im.size) > 1600:
        im.thumbnail((1600, 1600))
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, "WEBP", quality=82, method=6)
    path = "/" + os.path.relpath(dst, "content").replace(os.sep, "/")
    print(url, "->", path, os.path.getsize(dst)); done[url] = path
    return path

def walk(v):
    if isinstance(v, str) and v.startswith(SRC):
        return local(v)
    if isinstance(v, list):
        return [walk(x) for x in v]
    if isinstance(v, dict):
        return {k: walk(x) for k, x in v.items()}
    return v

for f in glob.glob("content/**/*.json", recursive=True):
    d = json.load(open(f, encoding="utf-8"))
    n = walk(d)
    if n != d:
        with open(f, "w", encoding="utf-8") as fh:
            json.dump(n, fh, ensure_ascii=False, indent=2); fh.write("\n")
print("images:", len(done), "failed:", failed)
sys.exit(1 if failed else 0)
