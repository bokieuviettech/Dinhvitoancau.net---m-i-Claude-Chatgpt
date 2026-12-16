"""Làm sạch bài mô tả lấy từ web gốc (content/products/*.json, trường desc_html).

- Bỏ khối liên hệ cũ cuối bài (hotline miền Nam cũ, địa chỉ cũ): trang đã có khối liên hệ đúng.
- Số điện thoại khác trong bài được thay bằng hotline duy nhất 0983 82 3535.
- Link nội bộ kiểu cũ (/p/slug, /danh-muc/...) được đổi sang đường dẫn hiện có.
Chạy lại nhiều lần không sao.
"""
import glob, json, re, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOT, TEL = "0983 82 3535", "tel:0983823535"
OTHER = r"0989[ .]?15[ .]?8822|0975[ .]?883[ .]?811|0975%20883%20811|0902[ .]?247[ .]?699"
INTRO = re.compile(r"ĐỂ HIỂU HƠN|VUI LÒNG LIÊN HỆ|CỞ SỞ KHO|CƠ SỞ KHO|^Công ty TNHH", re.I)
ADDR = re.compile(r"^(Hotline|Địa Chỉ|- Miền|- Hà Nội|- Hồ Chí Minh|- TP)", re.I)


def text(p):
    return re.sub(r"<[^>]+>", "", p).replace("&amp;", "&").strip()


def strip_contact(h):
    parts = re.split(r"(?=<p[ >])", h)
    i = next((k for k, p in enumerate(parts) if text(p).startswith("Hotline")), None)
    if i is None:
        return h
    s = i
    while s > 0 and INTRO.search(text(parts[s - 1])):
        s -= 1
    e = i
    while e + 1 < len(parts) and ADDR.match(text(parts[e + 1])):
        e += 1
    # parts[e] may contain trailing non-<p> html after the address paragraph: keep it
    tail = re.split(r"(?<=</p>)", parts[e], maxsplit=1)
    rest = tail[1] if len(tail) > 1 else ""
    return "".join(parts[:s]) + rest + "".join(parts[e + 1:])


MAP = {
    "/san-pham/bo-thiet-bi-dinh-vi-o-to-s09a-pro-chip-4g-cong-nghe-moi-nhat/": "/bo-thiet-bi-dinh-vi-o-to-s09a-pro-chip-4g-cong-nghe-moi-nhat",
    "/san-pham/thu-tuc-xin-cap-phu-hieu-xe-tai-doi-voi-ca-nhan-va-cong-ty/": "/phu-hieu-o-to",
    "/thiet-bi-giam-sat-hanh-trinh-oto-hop-chuan-bo-gtvt": "/thiet-bi-giam-sat-hanh-trinh-oto",
}


def fix_links(h, slugs):
    def rep(m):
        u = m.group(1)
        if u.startswith("/p/"):
            u = "/" + u[3:].strip("/")
        if u.startswith("/danh-muc/dinh-vi-o-to"):
            u = "/thiet-bi-dinh-vi-o-to"
        u = MAP.get(u, u)
        return f'href="{u}"'
    return re.sub(r'href="(/[^"]*)"', rep, h)


def main():
    for f in sorted(glob.glob(os.path.join(ROOT, "content/products/*.json"))):
        d = json.load(open(f, encoding="utf-8"))
        h = d.get("desc_html")
        if not h:
            continue
        n = strip_contact(h)
        n = re.sub(r'href="tel:[^"]*"', f'href="{TEL}"', n)
        n = re.sub(OTHER, HOT, n)
        n = fix_links(n, None)
        n = re.sub(r"(<p>\s*</p>\s*)+$", "", n.strip())
        if n != h:
            d["desc_html"] = n
            with open(f, "w", encoding="utf-8") as o:
                json.dump(d, o, ensure_ascii=False, indent=2)
                o.write("\n")
            print(os.path.basename(f), len(h), "->", len(n))


if __name__ == "__main__":
    main()
