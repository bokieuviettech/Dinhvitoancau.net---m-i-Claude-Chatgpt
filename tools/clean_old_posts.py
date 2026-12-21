# -*- coding: utf-8 -*-
"""Làm sạch các bài viết lấy lại từ web cũ (content/posts/*.json có trường "source").

- Bỏ khối liên hệ cũ cuối bài (địa chỉ, hotline cũ) và khối "Tin Liên Quan": trang bài viết đã có sẵn liên hệ và bài liên quan.
- Bỏ nút chia sẻ mạng xã hội, link rỗng, khung chú thích không còn ảnh.
- Link nội bộ cũ được trỏ thẳng tới trang mới theo content/redirects.json.
- Số điện thoại trong bài là hotline duy nhất 0983 82 3535.
Chạy lại nhiều lần không sao.
"""
import glob, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEL = "tel:0983823535"
CUT = re.compile(r"<p>\s*(<strong>)?\s*(Chi tiết xin vui lòng liên hệ|Chi tiết liên hệ|Mọi chi tiết xin liên hệ|[—–-]{8,})|<h[2-4]>\s*(Tin Liên Quan|Bài viết liên quan)", re.I)
SHARE = re.compile(r'<a [^>]*href="(//www\.facebook\.com/sharer|//twitter\.com/share|mailto:|//pinterest\.com/pin|//www\.linkedin\.com/share)[^"]*"[^>]*>.*?</a>', re.S)


def main():
    red = json.load(open(os.path.join(ROOT, "content", "redirects.json"), encoding="utf-8")).get("items", [])
    to = {x["from"].rstrip("/"): x["to"] for x in red}
    known = {"/", "/san-pham", "/giai-phap", "/bang-gia", "/so-sanh", "/chon-thiet-bi", "/tin-tuc", "/hoi-dap", "/gioi-thieu-viettech", "/lien-he", "/dai-ly", "/chinh-sach"}
    for kind in ("posts", "products"):
        for f in glob.glob(os.path.join(ROOT, "content", kind, "*.json")):
            known.add("/" + json.load(open(f, encoding="utf-8"))["slug"])
    cats = json.load(open(os.path.join(ROOT, "content", "categories.json"), encoding="utf-8"))
    known |= {"/" + c["slug"] for c in (cats.get("items", []) if isinstance(cats, dict) else cats)}

    def link(m):
        u = m.group(1)
        if u.startswith("/") and not u.startswith("//"):
            path, _, frag = u.partition("#")
            path = path.split("?")[0].rstrip("/") or "/"
            path = to.get(path, path)
            u = path + ("#" + frag if frag else "")
        return f'href="{u}"'

    for f in sorted(glob.glob(os.path.join(ROOT, "content", "posts", "*.json"))):
        d = json.load(open(f, encoding="utf-8"))
        if not d.get("source") or not d.get("body_html"):
            continue
        h = d["body_html"]
        changed_img = False
        m = CUT.search(h)
        if m and m.start() > len(h) * 0.4:
            h = h[:m.start()]
        h = SHARE.sub("", h)
        h = re.sub(r'href="tel:[^"]*"', f'href="{TEL}"', h)
        h = re.sub(r'href="([^"]*)"', link, h)
        h = re.sub(r"<a [^>]*>\s*(<i>\s*</i>)?\s*</a>", "", h)
        # link nội bộ tới trang không còn: giữ chữ, bỏ link
        h = re.sub(r'<a [^>]*href="(/(?!/)[^"#]*)[^"]*"[^>]*>(.*?)</a>', lambda m: m.group(0) if m.group(1) in known or m.group(1).startswith("/uploads/") else m.group(2), h, flags=re.S)
        h = re.sub(r"<figure>\s*(<figcaption>.*?</figcaption>)?\s*</figure>", "", h, flags=re.S)
        h = re.sub(r"<(p|li|h[2-6]|strong|em)>(\s|&nbsp;|<br/?>)*</\1>", "", h)
        h = re.sub(r"<ul>\s*</ul>", "", h)
        h = re.sub(r"\n{3,}", "\n\n", h).strip()
        # bỏ các dòng giới thiệu công ty / liên hệ còn sót ở cuối bài
        while True:
            blocks = re.split(r"(?=<(?:p|h[2-6]|ul)>)", h)
            last = re.sub(r"<[^>]+>", " ", blocks[-1]).strip() if blocks else ""
            if len(blocks) > 1 and (re.search(r"Công ty TNHH|Chi tiết liên hệ|Website\s*:", last, re.I) or last.endswith(":")) and len(last) < 300:
                h = "".join(blocks[:-1]).strip()
            else:
                break
        # ảnh bìa đã hiện ở đầu bài: bỏ ảnh trùng trong nội dung
        if d.get("image"):
            h = re.sub(r'(<p>\s*)?<img [^>]*src="' + re.escape(d["image"]) + r'"[^>]*/?>(\s*</p>)?', "", h, count=1).strip()
        # bài không có ảnh: dùng ảnh sản phẩm gợi ý làm ảnh bìa
        if not d.get("image") and d.get("prod"):
            pf = os.path.join(ROOT, "content", "products", d["prod"] + ".json")
            if os.path.exists(pf):
                d["image"] = json.load(open(pf, encoding="utf-8")).get("image", "")
                changed_img = True
        if h != d["body_html"] or locals().get("changed_img"):
            changed_img = False
            d["body_html"] = h
            with open(f, "w", encoding="utf-8") as o:
                json.dump(d, o, ensure_ascii=False, indent=2); o.write("\n")
            print(os.path.basename(f), "->", len(h))


if __name__ == "__main__":
    main()
