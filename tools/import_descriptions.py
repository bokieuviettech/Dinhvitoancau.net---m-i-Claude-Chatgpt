# -*- coding: utf-8 -*-
"""Lấy bài mô tả dài (chữ, bảng, ảnh, video) của từng sản phẩm từ website gốc dinhvitoancau.net,
làm sạch HTML, chép ảnh sang WebP trong content/uploads/viettech/mo-ta/ và lưu vào trường desc_html.
Chạy một lần trên GitHub Actions (máy chủ GitHub truy cập được web gốc)."""
import glob, hashlib, io, json, os, re, sys, time, urllib.parse, urllib.request
from bs4 import BeautifulSoup, Comment
from PIL import Image

BASE = "https://dinhvitoancau.net/"
UA = {"User-Agent": "Mozilla/5.0 (compatible; viettech-site-build)"}
OUT = os.path.join("content", "uploads", "viettech", "mo-ta")
os.makedirs(OUT, exist_ok=True)
KEEP = {"p", "h2", "h3", "h4", "ul", "ol", "li", "strong", "b", "em", "i", "u", "table", "thead", "tbody", "tr", "th", "td", "img", "iframe", "a", "br", "figure", "figcaption", "blockquote"}
report, failed = [], []

def get(url):
    for _ in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception as e:
            err = e; time.sleep(3)
    failed.append(f"{url}: {err}")
    return None

def save_img(src):
    url = urllib.parse.urljoin(BASE, src)
    if url.startswith("//"):
        url = "https:" + url
    data = get(url)
    if not data:
        return None
    name = re.sub(r"[^a-z0-9-]+", "-", os.path.splitext(os.path.basename(urllib.parse.unquote(urllib.parse.urlparse(url).path)))[0].lower()).strip("-")[:60] or "anh"
    dst = os.path.join(OUT, f"{name}-{hashlib.md5(url.encode()).hexdigest()[:6]}.webp")
    try:
        im = Image.open(io.BytesIO(data)); im.seek(0)
        im = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") else im.convert("RGB")
        if im.width > 1200:
            im.thumbnail((1200, 4000))
        im.save(dst, "WEBP", quality=80, method=6)
    except Exception as e:
        failed.append(f"{url}: {e}"); return None
    return "/" + os.path.relpath(dst, "content").replace(os.sep, "/"), im.width, im.height

for f in sorted(glob.glob("content/products/*.json")):
    p = json.load(open(f, encoding="utf-8"))
    raw = get(BASE + p["slug"])
    if not raw:
        continue
    soup = BeautifulSoup(raw, "html.parser")
    box = soup.select_one("#tab-description")
    if not box:
        report.append(f"{p['id']}: không thấy #tab-description"); continue
    for c in box.find_all(string=lambda t: isinstance(t, Comment)):
        c.extract()
    for t in box.find_all(["script", "style", "noscript", "form", "button", "input"]):
        t.decompose()
    for h in box.find_all("h1"):
        h.name = "h2"
    for t in list(box.find_all(True)):
        if t.name not in KEEP:
            t.unwrap(); continue
        attrs = {}
        if t.name == "img":
            src = t.get("data-src") or t.get("src") or ""
            r = save_img(src) if src and not src.startswith("data:") else None
            if not r:
                t.decompose(); continue
            attrs = {"src": r[0], "alt": (t.get("alt") or p["name"])[:120], "width": str(r[1]), "height": str(r[2]), "loading": "lazy", "decoding": "async"}
        elif t.name == "iframe":
            src = t.get("src") or t.get("data-src") or ""
            m = re.search(r"youtube(?:-nocookie)?\.com/embed/([\w-]{6,})", src)
            if not m:
                t.decompose(); continue
            attrs = {"src": f"https://www.youtube-nocookie.com/embed/{m.group(1)}", "title": "Video " + p["model"], "loading": "lazy", "allowfullscreen": "", "frameborder": "0"}
        elif t.name == "a":
            href = t.get("href") or ""
            if href.startswith(BASE) or href.startswith("/"):
                path = urllib.parse.urlparse(href).path
                href = path if path else "/"
            if not href or href.startswith(("javascript", "#")):
                t.unwrap(); continue
            attrs = {"href": href}
            if href.startswith("http"):
                attrs.update({"target": "_blank", "rel": "noopener"})
        elif t.name in ("td", "th"):
            for k in ("colspan", "rowspan"):
                if t.get(k):
                    attrs[k] = t.get(k)
        t.attrs = attrs
    html = box.decode_contents()
    html = re.sub(r"(&nbsp;| )+", " ", html)
    html = re.sub(r"<p>\s*(<br/?>)?\s*</p>", "", html)
    html = re.sub(r"\n{3,}", "\n\n", html).strip()
    text_len = len(BeautifulSoup(html, "html.parser").get_text(" ", strip=True))
    p["desc_html"] = html
    with open(f, "w", encoding="utf-8") as fh:
        json.dump(p, fh, ensure_ascii=False, indent=2); fh.write("\n")
    report.append(f"{p['id']}: {text_len} ký tự, {html.count('<img')} ảnh, {html.count('<iframe')} video, {html.count('<table')} bảng")

open(os.path.join("tools", "import_descriptions_report.txt"), "w", encoding="utf-8").write("\n".join(report + ["", "LỖI:"] + failed) + "\n")
print("\n".join(report)); print("failed:", failed)
