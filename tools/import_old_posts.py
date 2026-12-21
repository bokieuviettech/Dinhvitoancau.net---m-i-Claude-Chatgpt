# -*- coding: utf-8 -*-
"""Lấy lại các bài viết nhiều lượt xem nhất của web cũ (WordPress) từ bản lưu trữ web.archive.org
và tạo content/posts/<slug>.json đúng đường dẫn cũ. Ảnh trong bài được chép về content/uploads/viettech/bai-viet/.
Chạy trên GitHub Actions (máy chạy có mạng ra ngoài). Chạy lại không sao: bài đã có thì bỏ qua."""
import io, json, os, re, sys, time, urllib.parse, urllib.request
from bs4 import BeautifulSoup, Comment
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = {"User-Agent": "Mozilla/5.0 (compatible; viettech-site-import)"}
HOT, TEL = "0983 82 3535", "tel:0983823535"
PHONE = re.compile(r"(?<![\d.,])(?:\+84|0)[ .-]?[1-9](?:[ .-]?\d){8}(?![\d.,]?\d)")
SLUGS = [s.strip().strip("/") for s in open(os.path.join(ROOT, "tools", "old_posts.txt"), encoding="utf-8") if s.strip() and not s.startswith("#")]
REPORT = []


def get(url, tries=3):
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=45).read()
        except Exception as e:
            print("retry", url, e)
            time.sleep(3 * (i + 1))
    return None


def snapshot(slug):
    """Bản lưu trữ 200 gần nhất của https://dinhvitoancau.net/<slug>/"""
    q = urllib.parse.quote(f"dinhvitoancau.net/{slug}/", safe="")
    raw = get(f"https://web.archive.org/cdx/search/cdx?url={q}&output=json&filter=statuscode:200&fl=timestamp,original&limit=-5")
    rows = json.loads(raw)[1:] if raw else []
    for ts, orig in reversed(rows):
        html = get(f"https://web.archive.org/web/{ts}id_/{orig}")
        if html and len(html) > 5000:
            return ts, orig, html.decode("utf-8", "replace")
    return None, None, None


def save_img(src, ts, slug, n):
    if src.startswith("//"):
        src = "https:" + src
    src = re.sub(r"^https?://web\.archive\.org/web/\d+[a-z_]*/", "", src)
    if src.startswith("/"):
        src = "https://dinhvitoancau.net" + src
    data = get(f"https://web.archive.org/web/{ts}im_/{src}", 2)
    if not data:
        return None
    try:
        im = Image.open(io.BytesIO(data)); im.seek(0)
        im = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") else im.convert("RGB")
    except Exception as e:
        print("bad image", src, e); return None
    if im.size[0] < 60 or im.size[1] < 60:
        return None
    if max(im.size) > 1200:
        im.thumbnail((1200, 1200))
    base = re.sub(r"[^a-z0-9-]+", "-", os.path.splitext(os.path.basename(urllib.parse.urlparse(src).path))[0].lower()).strip("-")[:60] or f"anh-{n}"
    rel = f"uploads/viettech/bai-viet/{slug}/{n:02d}-{base}.webp"
    dst = os.path.join(ROOT, "content", rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, "WEBP", quality=80, method=6)
    return "/" + rel, im.size


DROP = ["script", "style", "noscript", "iframe[src*='facebook']", "form", "button", "svg",
        "#ez-toc-container", ".ez-toc-container", ".toc", "#toc_container", ".kk-star-ratings", ".sharedaddy", ".addtoany_share_save_container",
        ".a2a_kit", ".jp-relatedposts", ".related", ".related-posts", ".yarpp-related", ".post-tags", ".tags", ".entry-meta", ".author-box",
        ".rank-math-breadcrumb", ".breadcrumb", ".wp-block-buttons", ".comment", "#comments", ".navigation", ".post-navigation", ".widget"]


def content_node(soup):
    best, size = None, 0
    for sel in [".entry-content", ".single-content", ".post-content", ".td-post-content", ".content-inner", "article .content", "article", "main"]:
        for n in soup.select(sel):
            L = len(n.get_text(" ", strip=True))
            if L > size * 1.15:
                best, size = n, L
        if best is not None and size > 1500:
            break
    return best


def clean(node, ts, slug):
    for sel in DROP:
        for x in node.select(sel):
            x.decompose()
    for c in node.find_all(string=lambda t: isinstance(t, Comment)):
        c.extract()
    imgs, n = [], 0
    for im in node.find_all("img"):
        src = im.get("data-lazy-src") or im.get("data-src") or im.get("src") or ""
        if not src or src.startswith("data:"):
            im.decompose(); continue
        n += 1
        r = save_img(src, ts, slug, n)
        if not r:
            im.decompose(); continue
        path, (w, h) = r
        new = BeautifulSoup("", "html.parser").new_tag("img", src=path, alt=(im.get("alt") or "").strip(), width=str(w), height=str(h), loading="lazy", decoding="async")
        im.replace_with(new); imgs.append(path)
    for a in node.find_all("a"):
        href = a.get("href") or ""
        href = re.sub(r"^https?://web\.archive\.org/web/\d+[a-z_]*/", "", href)
        href = re.sub(r"^https?://(www\.)?dinhvitoancau\.net", "", href)
        if href.startswith("tel:"):
            href = TEL
        if not href or href.startswith("#"):
            a.unwrap(); continue
        if href.startswith("/") and href != "/":
            href = href.rstrip("/")
        a["href"] = href
        for k in list(a.attrs):
            if k not in ("href", "target", "rel"):
                del a[k]
    for t in node.find_all(True):
        for k in list(t.attrs):
            if t.name == "img" or (t.name == "a" and k in ("href", "target", "rel")):
                continue
            if k not in ("colspan", "rowspan"):
                del t[k]
        if t.name in ("div", "span", "section", "figure", "font", "center") and t.name != "figure":
            t.unwrap()
    for h in node.find_all("h1"):
        h.name = "h2"
    html = str(node)
    html = re.sub(r"^<[^>]+>|</[^>]+>$", "", html.strip())
    html = PHONE.sub(HOT, html)
    html = re.sub(r"<p>(\s|&nbsp;|<br/?>)*</p>", "", html)
    return html.strip(), imgs


def one(slug):
    try:
        return _one(slug)
    except Exception as e:
        return f"ERR\t{slug}\t{e}"


def main():
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(one, SLUGS):
            REPORT.append(r); print(r, flush=True)
    with open(os.path.join(ROOT, "tools", "import_old_posts_report.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(REPORT) + "\n")


def _one(slug):
    if True:
        out = os.path.join(ROOT, "content", "posts", slug + ".json")
        if os.path.exists(out):
            return f"SKIP\t{slug}\tđã có"
        ts, orig, html = snapshot(slug)
        if not html:
            return f"MISS\t{slug}\tkhông có bản lưu trữ"
        soup = BeautifulSoup(html, "html.parser")
        og = soup.find("meta", property="og:title")
        title = (soup.find("h1").get_text(" ", strip=True) if soup.find("h1") else (og["content"] if og else slug))
        title = re.sub(r"\s*[-|–]\s*(Viettech|Định vị|Dinhvitoancau).*$", "", title, flags=re.I).strip()
        desc = soup.find("meta", attrs={"name": "description"}) or soup.find("meta", property="og:description")
        pub = soup.find("meta", property="article:published_time") or soup.find("meta", property="article:modified_time")
        node = content_node(soup)
        if node is None:
            return f"MISS\t{slug}\tkhông tìm thấy nội dung ({ts})"
        body, imgs = clean(node, ts, slug)
        words = len(re.sub(r"<[^>]+>", " ", body).split())
        ex = (desc.get("content") if desc else "") or re.sub(r"<[^>]+>", " ", body)[:200]
        ex = re.sub(r"\s+", " ", PHONE.sub(HOT, ex)).strip()
        post = {"slug": slug, "cat": "Kiến thức", "title": title, "ex": ex[:220], "read": max(2, round(words / 220)),
                "date": (pub.get("content", "")[:10] if pub else "") or f"{ts[:4]}-{ts[4:6]}-{ts[6:8]}",
                "image": imgs[0] if imgs else "", "body_html": body, "status": "published", "author": "Viettech",
                "source": f"web cũ, bản lưu trữ {ts}"}
        with open(out, "w", encoding="utf-8") as f:
            json.dump(post, f, ensure_ascii=False, indent=2); f.write("\n")
        return f"OK\t{slug}\t{ts}\t{words} chữ\t{len(imgs)} ảnh\t{title}"

if __name__ == "__main__":
    main()
