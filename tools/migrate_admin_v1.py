# -*- coding: utf-8 -*-
"""Chạy 1 lần: đưa các phần đang viết cứng trong build.py ra content/*.json để Viettech Admin quản lý.
Giá trị ghi ra đúng bằng giao diện hiện tại, nên website sau khi dựng lại không thay đổi."""
import json, os, glob, sys
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
C = os.path.join(HERE, "content")
def rd(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)
def wr(p, d):
    with open(p, "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
        f.write("\n")
import build  # noqa: E402  (lấy các giá trị mặc định đang dùng)

site = rd(os.path.join(C, "site.json"))
L = lambda xs: [{"text": t, "url": "/" + u} for u, t in xs]
site.setdefault("theme", {"navy": "#102343", "blue": "#1765D8", "cta": "#F47721", "font": "Be Vietnam Pro"})
site.setdefault("favicon", "")
site.setdefault("search_placeholder", "Tìm sản phẩm: VT02S, định vị xe máy, camera…")
site.setdefault("quick_links", L([("giai-phap", "Giải pháp"), ("bang-gia", "Bảng giá"), ("so-sanh", "So sánh"), ("dai-ly", "Đại lý"), ("hoi-dap", "Hỏi đáp")]))
site.setdefault("menu_links", L([("tin-tuc", "Tin tức"), ("lien-he", "Liên hệ")]))
site.setdefault("mega_links", L([("san-pham", "Tất cả sản phẩm"), ("so-sanh", "So sánh thiết bị"), ("chon-thiet-bi", "Tư vấn chọn thiết bị"), ("bang-gia", "Bảng giá")]))
site.setdefault("drawer_links", L([("san-pham", "Tất cả sản phẩm"), ("giai-phap", "Giải pháp theo nhu cầu"), ("bang-gia", "Bảng giá"), ("so-sanh", "So sánh thiết bị"), ("chon-thiet-bi", "Tư vấn chọn thiết bị"), ("tin-tuc", "Tin tức"), ("hoi-dap", "Hỏi đáp"), ("dai-ly", "Đại lý"), ("gioi-thieu-viettech", "Giới thiệu"), ("lien-he", "Liên hệ")]))
site.setdefault("support_links", L([("chinh-sach#mua-hang", "Hướng dẫn mua hàng"), ("chinh-sach#van-chuyen", "Chính sách vận chuyển"), ("chinh-sach#doi-tra", "Chính sách đổi trả"), ("chinh-sach#bao-hanh", "Chính sách bảo hành"), ("chinh-sach#thanh-toan", "Hình thức thanh toán"), ("chinh-sach#bao-mat", "Chính sách bảo mật"), ("hoi-dap", "Câu hỏi thường gặp"), ("dai-ly", "Chính sách đại lý"), ("gioi-thieu-viettech", "Giới thiệu Viettech")]))
site.setdefault("footer_about", "Thiết bị định vị ô tô, xe máy 4G, định vị không dây, giám sát hành trình hợp chuẩn và camera hành trình. Lắp đặt tận nơi, hỗ trợ trong suốt quá trình sử dụng.")
site.setdefault("footer_cert", "Đã đăng ký với Bộ Công Thương")
site.setdefault("youtube", "")
site.setdefault("tiktok", "")
site.setdefault("commits", build.DEFAULT_COMMITS)
if "banners" not in site:
    site["banners"] = [{"on": True, "eyebrow": "Định vị 4G · Giám sát hành trình · Camera hành trình", "title": site.get("hero_title", ""), "lead": site.get("hero_lead", ""),
                        "btn1_text": "Xem sản phẩm", "btn1_url": "/san-pham", "btn2_text": "Nhận tư vấn", "btn2_url": "#tu-van",
                        "images": site.get("hero_images", []), "alts": build.HERO_ALTS, "img_mobile": "", "show_offers": True, "show_price": True, "price_label": "Định vị 4G chỉ từ"}]
    for k in ("hero_title", "hero_lead", "hero_images"):
        site.pop(k, None)
site.setdefault("banner_interval", 6)
site.setdefault("home_sections", [dict(x, on=True, desktop=True, mobile=True) for x in build.DEFAULT_SECTIONS])
wr(os.path.join(C, "site.json"), site)

cp = os.path.join(C, "categories.json")
cats = rd(cp)
for i, c in enumerate(cats["items"]):
    c.setdefault("parent", build._LEGACY_PARENT.get(c["id"], ""))
    c.setdefault("menu", build._LEGACY_MENU.get(c["id"], ""))
    c.setdefault("menu_label", build.MENU_NAMES.get(c["id"], c["name"]) if c["id"] in build.MENU_NAMES else c["name"])
    c.setdefault("home", c["id"] in build._LEGACY_HOME)
    c.setdefault("footer", True)
    c.setdefault("seo_desc", "")
    c.setdefault("filters", {"power": True, "gsht": True, "brand": True, "kind": True, "price": True})
wr(cp, cats)

for f in glob.glob(os.path.join(C, "products", "*.json")):
    p = rd(f)
    p.setdefault("sku", p.get("model", ""))
    if "brand" not in p:
        b = build.brand_of(dict(p, kind=p.get("kind", "box")))
        p["brand"] = b or "Viettech"
    p.setdefault("stock", "con-hang")
    p.setdefault("home", True)
    p.setdefault("updated", "")
    wr(f, p)
for f in glob.glob(os.path.join(C, "posts", "*.json")):
    p = rd(f)
    p.setdefault("status", "published")
    p.setdefault("author", "Viettech")
    wr(f, p)
rp = os.path.join(C, "redirects.json")
if not os.path.exists(rp):
    wr(rp, {"items": []})
print("Đã chuyển xong.")
