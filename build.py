# -*- coding: utf-8 -*-
"""Sinh website tĩnh dinhvitoancau.net.
   python3 build.py            -> dist/     (bản chạy thật, link dạng /slug, đưa lên Cloudflare Pages)
   python3 build.py preview    -> preview/  (bản xem trước, link dạng slug.html, mở trực tiếp file)
"""
import json, os, re, shutil, sys, html
from data import SITE, CATS, P, FAQ, POSTS, GIFT, REDIRECTS, clean_html
from art import ic, logo_mark

MODE = sys.argv[1] if len(sys.argv) > 1 else "dist"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, MODE)
S = SITE
CAT = {c["id"]: c for c in CATS}
PROD = {p["id"]: p for p in P}
E = html.escape

def L(slug):
    if MODE == "preview":
        return "trang-chu.html" if slug == "" else f"{slug}.html"
    return "/" if slug == "" else f"/{slug}"

import hashlib, time
VER = os.environ.get("BUILD_VER") or hashlib.md5(str(time.time()).encode()).hexdigest()[:8]
def A(path):
    return ("assets/" if MODE == "preview" else "/assets/") + path + ("?v=" + VER if path.endswith((".css", ".js")) else "")

def vnd(n):
    return f"{n:,}".replace(",", ".") + "đ"

def pct(p):
    return round((p["old"] - p["price"]) * 100 / p["old"]) if p.get("old") else 0

def tel():
    return f"tel:{S['tel']}"

def U(path):
    """Đường dẫn ảnh tải lên từ admin (/uploads/...)."""
    if not path:
        return ""
    if path.startswith("http"):
        return path
    path = "/" + path.lstrip("/")
    return path.lstrip("/") if MODE == "preview" else path

def catl(cid):
    return L(CAT[cid]["slug"]) if cid in CAT else L("san-pham")

def have(ids):
    return [i for i in ids if i in PROD]

def minp(pred, default=0):
    xs = [p["price"] for p in P if pred(p) and p["price"] > 0]
    return min(xs) if xs else default

def md(t):
    """Markdown đơn giản: ## tiêu đề, - danh sách, **đậm**, [chữ](link)."""
    out, lst = [], False
    for block in re.split(r"\n\s*\n", (t or "").strip()):
        lines = block.strip().splitlines()
        if not lines:
            continue
        def inl(x):
            x = E(x)
            x = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", x)
            x = re.sub(r"\[(.+?)\]\((.+?)\)", r'<a href="\2">\1</a>', x)
            return x
        if lines[0].startswith("## "):
            out.append(("h2", lines[0][3:].strip()))
            rest = lines[1:]
            if rest:
                out.append(("p", " ".join(rest)))
        elif lines[0].startswith("### "):
            out.append(("h3", lines[0][4:].strip()))
        elif all(l.lstrip().startswith(("- ", "* ")) for l in lines):
            out.append(("ul", [inl(l.lstrip()[2:]) for l in lines]))
            continue
        else:
            out.append(("p", " ".join(lines)))
    res = []
    for k, v in out:
        if k == "ul":
            res.append((k, v))
        elif k == "p":
            res.append((k, re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", re.sub(r"\[(.+?)\]\((.+?)\)", r'<a href="\2">\1</a>', E(v)))))
        else:
            res.append((k, E(v)))
    return res

# ---------------- cấu hình từ Viettech Admin ----------------
def T(x):
    """Chữ nhập từ admin chèn vào tiêu đề: chặn thẻ HTML, giữ nguyên ký tự &."""
    return str(x or "").replace("<", "&lt;").replace(">", "&gt;")

def lk(url):
    """Link nhập từ admin: /slug, /slug#neo, https://..., tel:, #neo."""
    u = str(url or "").strip()
    if not u or u.startswith(("http://", "https://", "tel:", "mailto:", "#")):
        return u
    path, _, anchor = u.lstrip("/").partition("#")
    return L(path) + ("#" + anchor if anchor else "")

def links(key, default):
    xs = S.get(key)
    if not isinstance(xs, list):
        return [(lk("/" + u), t) for u, t in default]
    return [(lk(x.get("url")), x.get("text", "")) for x in xs if isinstance(x, dict) and x.get("text") and x.get("on", True)]

THEME_DEF = {"navy": "#102343", "blue": "#1765D8", "cta": "#F47721"}
FONTS = {"Be Vietnam Pro": "Be+Vietnam+Pro", "Inter": "Inter", "Roboto": "Roboto", "Montserrat": "Montserrat", "Nunito Sans": "Nunito+Sans", "Mulish": "Mulish"}
def _hex(c):
    return bool(re.fullmatch(r"#[0-9a-fA-F]{6}", str(c or "")))
def _darker(c, k=0.88):
    r, g, b = (int(c[i:i + 2], 16) for i in (1, 3, 5))
    return "#%02X%02X%02X" % (int(r * k), int(g * k), int(b * k))
def theme():
    t = S.get("theme") or {}
    return {k: (t.get(k) if _hex(t.get(k)) else v) for k, v in THEME_DEF.items()}, (t.get("font") if t.get("font") in FONTS else "Be Vietnam Pro")
def font_link():
    _, f = theme()
    return f'<link href="https://fonts.googleapis.com/css2?family={FONTS[f]}:wght@400;500;600;700;800&display=swap" rel="stylesheet">'
def theme_css():
    t, f = theme()
    css = ""
    if t["navy"].upper() != THEME_DEF["navy"]:
        css += f"--navy:{t['navy']};"
    if t["blue"].upper() != THEME_DEF["blue"]:
        css += f"--blue:{t['blue']};--blue-d:{_darker(t['blue'])};"
    if t["cta"].upper() != THEME_DEF["cta"]:
        css += f"--orange:{t['cta']};--orange-d:{_darker(t['cta'])};"
    if f != "Be Vietnam Pro":
        css += f'--f:"{f}",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;'
    return f"<style>:root{{{css}}}</style>" if css else ""
def fav_link():
    fv = S.get("favicon")
    if fv:
        ext = fv.rsplit(".", 1)[-1].lower()
        mime = {"svg": "image/svg+xml", "png": "image/png", "webp": "image/webp", "ico": "image/x-icon", "jpg": "image/jpeg", "jpeg": "image/jpeg"}.get(ext, "image/png")
        return f'<link rel="icon" href="{E(U(fv))}" type="{mime}">'
    return f'<link rel="icon" href="{A("favicon.svg")}" type="image/svg+xml">'

def yt_embed(url):
    m = re.search(r"(?:youtu\.be/|v=|embed/|shorts/)([A-Za-z0-9_-]{6,20})", str(url or ""))
    return f'<div class="video-wrap"><iframe src="https://www.youtube-nocookie.com/embed/{m.group(1)}" title="Video giới thiệu" loading="lazy" allowfullscreen frameborder="0"></iframe></div>' if m else ""

# ---------------- layout ----------------
LOGO = S.get("logo") or ""

def img(src, alt="", cls="", w=None, h=None, eager=False):
    if not src:
        return ""
    a = f' class="{cls}"' if cls else ""
    sz = f' width="{w}" height="{h}"' if w and h else ""
    ld = ' fetchpriority="high"' if eager else ' loading="lazy"'
    return f'<img src="{E(U(src))}" alt="{E(alt)}"{a}{sz}{ld} decoding="async">'

def pimg(p):
    """Ảnh chính của sản phẩm (ảnh thật). Không có ảnh thì để ô trống ghi chú, không vẽ thiết bị."""
    if p and p.get("image"):
        return img(p["image"], p["name"], "pimg", 500, 500)
    return '<span class="noimg">Ảnh đang cập nhật</span>'

def ga4_cfg():
    """Google Analytics 4 (gtag.js): khai báo cấu hình sớm trong <head>; chỉ đo trên tên miền chính."""
    g = (S.get("ga4") or "").strip()
    if not g:
        return ""
    return f"if(/(^|\\.)dinhvitoancau\\.net$/.test(location.hostname)){{gtag('js',new Date());gtag('config','{g}');}}"

def ga4_load():
    """Tải thư viện gtag.js cùng lúc với GTM (sau khi trang tải xong) để không làm chậm trang."""
    g = (S.get("ga4") or "").strip()
    if not g:
        return ""
    return f"if(/(^|\\.)dinhvitoancau\\.net$/.test(location.hostname)){{var ga=document.createElement('script');ga.async=true;ga.src='https://www.googletagmanager.com/gtag/js?id={g}';document.head.appendChild(ga);}}"

def head(title, desc, slug, schema=None, noindex=False, og_img=None):
    can = S["domain"] + ("" if slug == "" else "/" + slug)
    ld = "".join(f'<script type="application/ld+json">{json.dumps(s, ensure_ascii=False)}</script>' for s in (schema or []))
    og = og_img or (S["domain"] + "/assets/og.png")
    return f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{can}">
<meta name="robots" content="{'noindex,follow' if noindex else 'index,follow'}"><meta name="theme-color" content="#102343">
<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN"><meta property="og:site_name" content="{S['brand']}">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{can}"><meta property="og:image" content="{E(og)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{E(og)}">
{fav_link()}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
{font_link()}
<link rel="stylesheet" href="{A('style.css')}">{theme_css()}{ld}
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}{ga4_cfg()}</script></head>'''

# Menu chính theo đúng yêu cầu: các danh mục sản phẩm + Tin tức, Liên hệ
# (Danh mục nào lên menu, kiểu menu, danh mục cha - con: sửa trong Admin > Danh mục, lưu ở content/categories.json)
_LEGACY_MENU = {"oto": "mega", "xemay": "mega", "khongday": "mega", "gsht": "mega", "camera": "mega", "phukien": "mini"}
_LEGACY_PARENT = {"dandg": "phukien", "android": "phukien", "phuhieu": "phukien"}
_LEGACY_HOME = ["oto", "xemay", "khongday", "gsht", "camera", "phukien"]
def cmenu(c):
    return c["menu"] if "menu" in c else _LEGACY_MENU.get(c["id"], "")
def cparent(c):
    return c["parent"] if "parent" in c else _LEGACY_PARENT.get(c["id"], "")
def chome(c):
    return c["home"] if "home" in c else c["id"] in _LEGACY_HOME
MENU_NAMES = {c["id"]: c.get("menu_label") or c["name"] for c in CATS}

def cat_products(cid):
    ps = [p for p in P if cid in p["cats"]]
    return sorted(ps, key=lambda p: (0 if p["cats"][0] == cid else 1, P.index(p)))

def dd_products(cid):
    ps = cat_products(cid)
    rows = "".join(f'<a class="dd-p" href="{L(p["slug"])}"><span class="th">{pimg(p)}</span><span><b>{E(p["name"])}</b><em>{vnd(p["price"])}</em></span></a>' for p in ps[:6])
    c = CAT[cid]
    return f'''<div class="dd"><div class="dd-in"><div class="dd-list">{rows}</div><div class="dd-side"><b>{c["name"]}</b><p>{E(c["desc"])}</p><a class="btn btn-blue btn-sm" href="{L(c["slug"])}">Xem tất cả {len(ps)} sản phẩm</a></div></div></div>'''

def all_cats_dd():
    items = "".join(f'<a class="dd-c" href="{L(c["slug"])}"><span class="th">{img(c.get("image"), c["name"]) or ic(c["icon"])}</span><span><b>{c["name"]}</b><small>{len(cat_products(c["id"])) or "Báo giá"}{" sản phẩm" if cat_products(c["id"]) else " theo xe"}</small></span></a>' for c in CATS)
    links = "".join(f'<a href="{u}">{T(n)}</a>' for u, n in globals()["links"]("mega_links", [("san-pham", "Tất cả sản phẩm"), ("so-sanh", "So sánh thiết bị"), ("chon-thiet-bi", "Tư vấn chọn thiết bị"), ("bang-gia", "Bảng giá")]))
    return f'<div class="dd dd-all"><div class="dd-in"><div class="dd-cats">{items}</div><div class="dd-links">{links}</div></div></div>'

def header(active=""):
    menu = f'<li class="has-dd all"><button type="button" class="all-btn" aria-haspopup="true">{ic("menu")} Danh mục sản phẩm</button>{all_cats_dd()}</li>'
    for c in CATS:
        m, cid = cmenu(c), c["id"]
        if m == "mega":
            menu += f'<li class="has-dd"><a href="{L(c["slug"])}">{T(MENU_NAMES[cid])}</a>{dd_products(cid)}</li>'
        elif m == "mini":
            sub = "".join(f'<a href="{L(x["slug"])}">{T(x["name"])}</a>' for x in [c] + [x for x in CATS if cparent(x) == cid])
            menu += f'<li class="has-dd sm"><a href="{L(c["slug"])}">{T(MENU_NAMES[cid])}</a><div class="dd dd-mini"><div class="dd-in">{sub}</div></div></li>'
        elif m == "link":
            menu += f'<li><a href="{L(c["slug"])}">{T(MENU_NAMES[cid])}</a></li>'
    for u, n in links("menu_links", [("tin-tuc", "Tin tức"), ("lien-he", "Liên hệ")]):
        on = u.lstrip("/") == active and active != ""
        menu += f'<li><a href="{u}"{" class=on" if on else ""}>{T(n)}</a></li>'
    drawer = "".join(f'<a class="dl" href="{L(c["slug"])}"><span class="th">{img(c.get("image"), "") or ic(c["icon"])}</span>{c["name"]}</a>' for c in CATS)
    drawer2 = "".join(f'<a class="dl2" href="{u}">{T(n)}</a>' for u, n in links("drawer_links", [("san-pham", "Tất cả sản phẩm"), ("giai-phap", "Giải pháp theo nhu cầu"), ("bang-gia", "Bảng giá"), ("so-sanh", "So sánh thiết bị"), ("chon-thiet-bi", "Tư vấn chọn thiết bị"), ("tin-tuc", "Tin tức"), ("hoi-dap", "Hỏi đáp"), ("dai-ly", "Đại lý"), ("gioi-thieu-viettech", "Giới thiệu"), ("lien-he", "Liên hệ")]))
    logo = f'<img src="{E(LOGO)}" alt="{S["brand"]}" width="150" height="61">' if LOGO else f'<b>{S["brand"]}</b>'
    tlinks = "".join(f'<a href="{u}">{T(n)}</a>' for u, n in links("quick_links", [("giai-phap", "Giải pháp"), ("bang-gia", "Bảng giá"), ("so-sanh", "So sánh"), ("dai-ly", "Đại lý"), ("hoi-dap", "Hỏi đáp")]))
    return f'''<body><a class="skip" href="#main">Bỏ qua menu</a>
<div class="topbar"><div class="wrap"><ul>{"".join(f"<li>{E(t)}</li>" for t in (S.get("topbar") or []))}</ul><nav aria-label="Liên kết nhanh">{tlinks}</nav></div></div>
<header class="hdr" id="hdr"><div class="hdr-main"><div class="wrap">
<button class="burger" aria-label="Mở menu" data-open-drawer>{ic('menu')}</button>
<a class="logo" href="{L('')}" aria-label="{S['brand']} – Trang chủ">{logo}</a>
<form class="search" action="{L('san-pham')}" role="search" autocomplete="off"><input type="search" name="q" id="hdrQ" placeholder="{E(S.get('search_placeholder') or 'Tìm sản phẩm: VT02S, định vị xe máy, camera…')}" aria-label="Tìm sản phẩm"><button type="submit" aria-label="Tìm">{ic('search')}<span>Tìm kiếm</span></button><div class="sugg" id="sugg" hidden></div></form>
<a class="h-hot" href="{tel()}" data-ev="click_call"><span class="ic">{ic('phone')}</span><span><small>Hotline tư vấn</small><b>{S['hotline']}</b></span></a>
<button class="s-toggle" type="button" aria-label="Tìm kiếm" data-search-toggle>{ic('search')}</button>
<a class="h-cart" href="{L('gio-hang')}" aria-label="Giỏ hàng"><span class="ic">{ic('cart')}<em data-cart-count></em></span><span class="t">Giỏ hàng</span></a>
</div></div>
<nav class="hdr-nav" aria-label="Danh mục sản phẩm"><div class="wrap"><ul class="menu">{menu}</ul></div></nav></header>
<div class="drawer" id="drawer" aria-hidden="true"><div class="panel" role="dialog" aria-label="Menu"><div class="d-top">{logo}<button class="x" data-close-drawer aria-label="Đóng">×</button></div>
<h4>Danh mục sản phẩm</h4><div class="d-cats">{drawer}</div><h4>Thông tin</h4><div class="d-links">{drawer2}</div>
<a class="btn btn-cta" style="width:100%;margin-top:16px" href="{tel()}" data-ev="click_call">{ic('phone')} Gọi {S['hotline']}</a></div></div>
<main id="main">'''

def footer(buybar=None):
    pol = "".join(f'<li><a href="{u}">{T(n)}</a></li>' for u, n in links("support_links", [("chinh-sach#mua-hang", "Hướng dẫn mua hàng"), ("chinh-sach#van-chuyen", "Chính sách vận chuyển"), ("chinh-sach#doi-tra", "Chính sách đổi trả"), ("chinh-sach#bao-hanh", "Chính sách bảo hành"), ("chinh-sach#thanh-toan", "Hình thức thanh toán"), ("chinh-sach#bao-mat", "Chính sách bảo mật"), ("hoi-dap", "Câu hỏi thường gặp"), ("dai-ly", "Chính sách đại lý"), ("gioi-thieu-viettech", "Giới thiệu Viettech")]))
    fcats = [c for c in CATS if c.get("footer", True)]
    logo = f'<span class="f-logo"><img src="{E(LOGO)}" alt="{S["brand"]}" width="150" height="61" loading="lazy"></span>' if LOGO else ""
    if buybar:
        bar = buybar
    else:
        bar = f'<nav class="mbar" aria-label="Liên hệ nhanh"><a href="{tel()}" data-ev="click_call">{ic("phone")}<span>Gọi điện</span></a><a href="{S["zalo"]}" target="_blank" rel="noopener" data-ev="click_zalo"><b class="zl">Zalo</b><span>Chat Zalo</span></a><a href="{L("gio-hang")}">{ic("cart")}<em data-cart-count></em><span>Giỏ hàng</span></a></nav>'
    return f'''</main>
<footer class="ftr"><div class="wrap"><div class="cols">
<div class="f-brand">{logo}<p><b>{S['company']}</b></p><p>MST: {S['mst']}</p><p>{T(S.get("footer_about") or "Thiết bị định vị ô tô, xe máy 4G, định vị không dây, giám sát hành trình hợp chuẩn và camera hành trình. Lắp đặt tận nơi, hỗ trợ trong suốt quá trình sử dụng.")}</p>
{f'<span class="bct">{ic("checkc")} {T(S.get("footer_cert", "Đã đăng ký với Bộ Công Thương"))}</span>' if S.get("footer_cert", "x") else ""}</div>
<div><h4>Danh mục sản phẩm</h4><ul>{"".join(f'<li><a href="{L(c["slug"])}">{T(c["name"])}</a></li>' for c in fcats)}</ul></div>
<div><h4>Hỗ trợ khách hàng</h4><ul>{pol}</ul></div>
<div><h4>Liên hệ</h4><ul class="f-contact"><li><span>Hotline</span><a class="f-hot" href="{tel()}" data-ev="click_call">{S['hotline']}</a></li><li><span>Hà Nội</span>{S['addr_hn']}</li>{f"<li><span>Hà Nội</span>{S['addr_hn2']}</li>" if S.get('addr_hn2') else ""}<li><span>TP.HCM</span>{S['addr_hcm']}</li><li><span>Giờ làm việc</span>{S['hours']}</li></ul>
<div class="social"><a href="{S['facebook']}" target="_blank" rel="noopener" aria-label="Facebook">{ic('fb')}</a><a href="{S['zalo']}" target="_blank" rel="noopener" aria-label="Zalo" data-ev="click_zalo"><b class="zl">Zalo</b></a><a href="{S['messenger']}" target="_blank" rel="noopener" aria-label="Messenger" data-ev="click_messenger">{ic('msg')}</a>{f'<a href="{E(S["youtube"])}" target="_blank" rel="noopener" aria-label="YouTube"><b class="zl">YT</b></a>' if S.get("youtube") else ""}{f'<a href="{E(S["tiktok"])}" target="_blank" rel="noopener" aria-label="TikTok"><b class="zl">TT</b></a>' if S.get("tiktok") else ""}</div></div>
</div><div class="bottom"><span>© 2026 {S['company']}</span><span><a href="{L('chinh-sach')}#bao-mat">Chính sách bảo mật</a> · <a href="{L('lien-he')}">Liên hệ</a></span></div></div></footer>
<a class="zalo-fab" href="{S['zalo']}" target="_blank" rel="noopener" aria-label="Chat Zalo với Viettech" data-ev="click_zalo"><b class="zl">Zalo</b></a>
{bar}
<div class="cmp-bar" id="cmpBar"><span>Đã chọn <b data-cmp-count>0</b>/4 sản phẩm để so sánh</span><button class="clr" data-cmp-clear>Xóa</button><a class="btn btn-cta btn-sm" href="{L('so-sanh')}">So sánh ngay</a></div>
<script src="{A('config.js')}"></script><script src="{A('data.js')}"></script><script src="{A('app.js')}" defer></script>
<script>window.addEventListener('load',function(){{setTimeout(function(){{if(!/^https?:$/.test(location.protocol)||/claude/.test(location.hostname))return;(function(w,d,s,l,i){{w[l].push({{'gtm.start':new Date().getTime(),event:'gtm.js'}});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);}})(window,document,'script','dataLayer','{S['gtm']}');!function(f,b,e,v,n,t,s){{if(f.fbq)return;n=f.fbq=function(){{n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)}};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','{S['pixel']}');fbq('track','PageView');{ga4_load()}}},2500)}});</script>
</body></html>'''

def page(slug, title, desc, body, active="", schema=None, noindex=False, extra_body_class="", buybar=None, og_img=None):
    h = head(title, desc, slug, schema, noindex, og_img) + header(active)
    if extra_body_class:
        h = h.replace("<body>", f'<body class="{extra_body_class}">', 1)
    out = h + body + footer(buybar)
    fn = "index.html" if slug == "" else f"{slug}.html"
    with open(os.path.join(OUT, fn), "w", encoding="utf-8") as f:
        f.write(out)

def crumb(items):
    lis = f'<li><a href="{L("")}">Trang chủ</a></li>' + "".join(f'<li><a href="{L(s)}">{n}</a></li>' if s is not None else f'<li aria-current="page">{n}</li>' for s, n in items)
    return f'<ol class="crumb">{lis}</ol>'

def crumb_ld(items):
    el = [{"@type": "ListItem", "position": 1, "name": "Trang chủ", "item": S["domain"]}]
    for i, (s, n) in enumerate(items, 2):
        d = {"@type": "ListItem", "position": i, "name": n}
        if s is not None:
            d["item"] = S["domain"] + "/" + s
        el.append(d)
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": el}

def phead(items, h1, lead):
    return f'<section class="phead"><div class="wrap"><div class="box">{crumb(items)}<h1>{h1}</h1><p>{lead}</p></div></div></section>'

def sec_head(title, sub="", link=None, link_text="Xem tất cả"):
    a = f'<a class="more" href="{link}">{link_text} {ic("arrow")}</a>' if link else ""
    s = f"<p>{sub}</p>" if sub else ""
    return f'<div class="sec-head"><div><h2>{title}</h2>{s}</div>{a}</div>'

# ---------------- components ----------------
def card(p):
    tag = f'<span class="disc">-{pct(p)}%</span>' if p.get("old") and pct(p) > 0 else ""
    if p.get("stock") == "het-hang":
        tag += '<span class="oos">Hết hàng</span>'
    elif p.get("badge") and not tag:
        tag += f'<span class="badge">{T(p["badge"])}</span>'
    old = f'<s>{vnd(p["old"])}</s>' if p.get("old") else ""
    feats = "".join(f"<li>{E(c)}</li>" for c in (p["chips"] or [])[:3])
    attrs = f'data-cats="{" ".join(p["cats"])}" data-price="{p["price"]}" data-power="{power_of(p)}" data-gsht="{1 if p["gsht"] else 0}" data-brand="{brand_of(p)}" data-kind="{p["kind"]}" data-name="{E(p["name"].lower() + " " + p["model"].lower())}" data-order="{P.index(p)}"'
    return f'''<article class="card" {attrs}><a class="img" href="{L(p["slug"])}" aria-label="{E(p["name"])}">{pimg(p)}{tag}</a>
<div class="body"><h3><a href="{L(p["slug"])}">{E(p["name"])}</a></h3><ul class="feat">{feats}</ul><div class="price"><b>{vnd(p["price"])}</b>{old}</div>
<div class="acts"><button class="btn btn-cta btn-sm" data-add="{p["id"]}" data-go="1">Mua ngay</button><a class="icon-btn zbtn" href="{S['zalo']}" target="_blank" rel="noopener" aria-label="Tư vấn qua Zalo" title="Tư vấn qua Zalo" data-ev="click_zalo">Zalo</a><button class="icon-btn" data-cmp="{p["id"]}" aria-label="Thêm vào so sánh" title="So sánh">{ic('compare')}</button></div></div></article>'''

def grid(ps, cls=""):
    return f'<div class="grid {cls}">{"".join(card(p) for p in ps)}</div>'

def lead_form(title="Nhận tư vấn miễn phí", sub="Để lại số điện thoại, kỹ thuật viên Viettech gọi lại tư vấn đúng nhu cầu.", ftype="tu-van", extra=""):
    car = "".join(f'<label><input type="radio" name="loai_xe" value="{v}"{" required" if i == 0 else ""}><span>{v}</span></label>' for i, v in enumerate(["Xe máy", "Ô tô", "Xe tải", "Xe khách", "Khác"]))
    need = "".join(f'<label><input type="checkbox" name="nhu_cau" value="{v}"><span>{v}</span></label>' for v in ["Chống trộm", "Quản lý xe", "Cho thuê xe", "GSHT hợp chuẩn", "Camera hành trình"])
    return f'''<form class="form" data-lead="{ftype}" novalidate><h3>{title}</h3><p class="sub">{sub}</p>
<div class="frow"><div class="fld"><label for="{ftype}-ten">Họ và tên <i>*</i></label><input id="{ftype}-ten" name="ho_ten" autocomplete="name" required placeholder="Nguyễn Văn A"><span class="er">Vui lòng nhập họ tên</span></div>
<div class="fld"><label for="{ftype}-sdt">Số điện thoại <i>*</i></label><input id="{ftype}-sdt" name="so_dien_thoai" type="tel" inputmode="tel" autocomplete="tel" required placeholder="09xx xxx xxx" data-phone><span class="er">Số điện thoại chưa đúng (10 số, bắt đầu bằng 0)</span></div></div>
{extra}
<div class="fld"><span class="lb">Loại xe <i>*</i></span><div class="pick">{car}</div><span class="er">Vui lòng chọn loại xe</span></div>
<div class="fld"><span class="lb">Nhu cầu</span><div class="pick">{need}</div></div>
<div class="frow"><div class="fld"><label for="{ftype}-tinh">Tỉnh / Thành phố</label><input id="{ftype}-tinh" name="tinh_thanh" placeholder="Hà Nội"></div>
<div class="fld"><label for="{ftype}-sl">Số lượng xe</label><input id="{ftype}-sl" name="so_luong" type="number" min="1" value="1"></div></div>
<div class="fld"><label for="{ftype}-gc">Ghi chú</label><textarea id="{ftype}-gc" name="ghi_chu" placeholder="Ví dụ: xe Vios 2020, cần lắp tại nhà ở Cầu Giấy"></textarea></div>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<label class="agree"><input type="checkbox" name="dong_y" required checked><span>Tôi đồng ý để Viettech liên hệ tư vấn và xử lý thông tin theo <a href="{L('chinh-sach')}#bao-mat">chính sách bảo mật</a>.</span></label>
<button class="btn btn-cta" type="submit">Gửi yêu cầu tư vấn</button><div class="form-msg" hidden></div></form>'''

def lead_band(sec=None):
    sec = sec or {}
    return f'''<section class="band lead-band" id="tu-van"><div class="wrap lead-wrap"><div class="lead-info">
<h2>{T(sec.get("title") or "Đăng ký tư vấn miễn phí")}</h2><p>{T(sec.get("text") or "Kỹ thuật viên hỏi rõ loại xe, mục đích dùng và ngân sách, rồi đề xuất đúng 1–2 thiết bị phù hợp. Không ép mua.")}</p>
<a class="hotline" href="{tel()}" data-ev="click_call">{ic('phone')}<span><small>Gọi ngay hotline</small>{S['hotline']}</span></a>
<ul><li>{ic('check')} Gọi lại trong giờ làm việc</li><li>{ic('check')} Báo giá rõ ràng, gồm cả phí năm sau</li><li>{ic('check')} Lắp tận nơi tại Hà Nội và TP.HCM</li><li>{ic('check')} Hỗ trợ khách tỉnh qua video, Zalo</li></ul></div>
{lead_form()}</div></section>'''

def quick_form():
    car = "".join(f'<option value="{v}">{v}</option>' for v in ["Xe máy", "Ô tô", "Xe tải", "Xe khách", "Khác"])
    need = "".join(f'<option value="{v}">{v}</option>' for v in ["Chống trộm", "Quản lý xe", "Cho thuê xe", "GSHT hợp chuẩn", "Camera hành trình"])
    return f'''<form class="form qform" data-lead="tu-van" novalidate>
<div class="frow"><div class="fld"><label for="qf-ten">Họ và tên <i>*</i></label><input id="qf-ten" name="ho_ten" autocomplete="name" required placeholder="Nguyễn Văn A"><span class="er">Vui lòng nhập họ tên</span></div>
<div class="fld"><label for="qf-sdt">Số điện thoại <i>*</i></label><input id="qf-sdt" name="so_dien_thoai" type="tel" inputmode="tel" autocomplete="tel" required placeholder="09xx xxx xxx" data-phone><span class="er">Số điện thoại chưa đúng (10 số, bắt đầu bằng 0)</span></div></div>
<div class="frow"><div class="fld"><label for="qf-xe">Loại xe <i>*</i></label><select id="qf-xe" name="loai_xe" required><option value="">Chọn loại xe</option>{car}</select><span class="er">Vui lòng chọn loại xe</span></div>
<div class="fld"><label for="qf-nc">Nhu cầu</label><select id="qf-nc" name="nhu_cau"><option value="">Chọn nhu cầu</option>{need}</select></div></div>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<label class="agree"><input type="checkbox" name="dong_y" required checked><span>Tôi đồng ý để Viettech liên hệ tư vấn theo <a href="{L('chinh-sach')}#bao-mat">chính sách bảo mật</a>.</span></label>
<button class="btn btn-cta" type="submit">Gửi yêu cầu tư vấn</button><div class="form-msg" hidden></div></form>'''

def help_sec(sec=None):
    sec = sec or {}
    n = _n(sec.get("count"), 6) if sec.get("count") else 6
    return f'''<section class="band plain"><div class="wrap help-sec">
<div class="box help-faq">{sec_head(T(sec.get("title") or "Câu hỏi thường gặp"), "", L("hoi-dap"), "Xem tất cả câu hỏi")}<div class="faq-list">{faq_html(FAQ[:n])}</div></div>
<div class="help-lead" id="tu-van"><h2>{T(sec.get("form_title") or "Nhận tư vấn miễn phí")}</h2><p>{T(sec.get("form_text") or "Kỹ thuật viên gọi lại, đề xuất đúng 1–2 thiết bị phù hợp. Không ép mua.")}</p>
<a class="hotline" href="{tel()}" data-ev="click_call">{ic('phone')}<span><small>Gọi ngay hotline</small>{S['hotline']}</span></a>
{quick_form()}</div></div></section>'''

def faq_html(items):
    return "".join(f"<details><summary>{E(q)}</summary><p>{E(a)}</p></details>" for q, a in items)

def faq_ld(items):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}

ORG_LD = {"@context": "https://schema.org", "@type": "Organization", "name": S["brand"], "legalName": S["company"], "url": S["domain"], "logo": S["domain"] + "/assets/favicon.svg", "telephone": "+84" + S["tel"][1:], "taxID": S["mst"], "sameAs": [S["facebook"]],
          "department": [{"@type": "LocalBusiness", "name": "Viettech Hà Nội", "telephone": "+84" + S["tel"][1:], "address": {"@type": "PostalAddress", "streetAddress": "KĐT Trung Văn Vinaconex3, Trung Văn", "addressLocality": "Nam Từ Liêm, Hà Nội", "addressCountry": "VN"}},
                         {"@type": "LocalBusiness", "name": "Viettech TP.HCM", "telephone": "+84" + S["tel"][1:], "address": {"@type": "PostalAddress", "streetAddress": "90/18 An Nhơn, Phường 17", "addressLocality": "Gò Vấp, TP. Hồ Chí Minh", "addressCountry": "VN"}}]}

CMP4 = have(["vt02s-pro", "r56l", "a9-mini", "dv4g"]) or [p["id"] for p in P[:4]]

def cmp_table(ids):
    ps = [PROD[i] for i in ids if i in PROD]
    rows = [("Dùng cho", lambda p: p["use"]), ("Kết nối", lambda p: p["conn"]), ("Nguồn điện", lambda p: p["power"]),
            ("Cách lắp", lambda p: "Cắm cổng OBD, tự lắp" if p["kind"] == "obd" else ("Đặt/giấu bất kỳ đâu" if p["kind"] == "puck" else "Kỹ thuật viên lắp")),
            ("Hợp chuẩn GSHT (làm phù hiệu)", lambda p: '<span class="yes">✓</span>' if p["gsht"] else '<span class="no">—</span>'),
            ("Quà tặng SIM 4G 12 tháng", lambda p: '<span class="yes">✓</span>' if p["gift"] else '<span class="no">—</span>'),
            ("Giá", lambda p: f'<span class="pr">{vnd(p["price"])}</span>')]
    th = "".join(f'<th class="{"hl" if i == 0 else ""}"><a class="cmp-h" href="{L(p["slug"])}"><span class="th">{pimg(p)}</span>{p["model"]}</a></th>' for i, p in enumerate(ps))
    body = "".join(f"<tr><th>{n}</th>" + "".join(f'<td class="{"hl" if i == 0 else ""}">{f(p)}</td>' for i, p in enumerate(ps)) + "</tr>" for n, f in rows)
    body += "<tr><th></th>" + "".join(f'<td><button class="btn btn-cta btn-sm" data-add="{p["id"]}" data-go="1">Mua ngay</button></td>' for p in ps) + "</tr>"
    return f'<div class="tbl-wrap"><table class="tb cmp"><thead><tr><th>Tiêu chí</th>{th}</tr></thead><tbody>{body}</tbody></table></div><p class="swipe">← Vuốt ngang để xem thêm →</p>'

# ---------------- pages ----------------
# Bố cục trang chủ: danh sách khối lấy từ content/site.json > home_sections (sửa trong Admin > Giao diện).
DEFAULT_SECTIONS = [
    {"id": "hero", "type": "hero"},
    {"id": "commits", "type": "commits"},
    {"id": "cats", "type": "cats", "title": "Danh mục sản phẩm", "link_text": "Tất cả sản phẩm"},
    {"id": "best", "type": "best", "title": "Sản phẩm bán chạy", "sub": "Được khách hàng Viettech chọn mua nhiều", "count": 5},
    {"id": "cat-oto", "type": "cat", "cat": "oto", "title": "Thiết bị định vị ô tô", "sub": "Có dây, cắm OBD hoặc không dây giấu kín", "count": 5},
    {"id": "cat-xemay", "type": "cat", "cat": "xemay", "title": "Thiết bị định vị xe máy", "sub": "Nhỏ gọn, lắp giấu kín, chống trộm", "count": 5},
    {"id": "cat-khongday", "type": "cat", "cat": "khongday", "title": "Thiết bị định vị không dây", "sub": "Dùng pin, không đấu điện xe", "count": 5},
    {"id": "cat-gsht", "type": "cat", "cat": "gsht", "title": "Giám sát hành trình", "sub": "Thiết bị hợp chuẩn cho xe kinh doanh vận tải và định vị giám sát", "count": 5},
    {"id": "cat-camera", "type": "cat", "cat": "camera", "title": "Camera hành trình", "sub": "Vietmap, 70mai chính hãng", "count": 5},
    {"id": "app", "type": "app", "eyebrow": "Ứng dụng theo dõi GPS", "title": "Xem xe trên điện thoại, mọi lúc mọi nơi",
     "text": "Một tài khoản quản lý từ 1 đến hàng trăm xe. Giao diện tiếng Việt, dễ dùng cho cả người lớn tuổi. Ảnh bên cạnh là màn hình ứng dụng thực tế.",
     "items": [{"title": "Bản đồ trực tuyến", "text": "Vị trí, tốc độ, trạng thái máy"}, {"title": "Xem lại hành trình", "text": "Theo ngày, theo khung giờ"}, {"title": "Quản lý nhiều xe", "text": "Cả đội xe trên một tài khoản"},
               {"title": "Cảnh báo", "text": "Rung, di chuyển bất thường, ra vùng"}, {"title": "Báo cáo", "text": "Quãng đường, thời gian chạy, dừng đỗ"}, {"title": "Điện thoại & máy tính", "text": "Android, iPhone, trình duyệt web"}],
     "btn_text": "Nhận tư vấn cài đặt", "btn_url": "#tu-van"},
    {"id": "biz", "type": "biz", "title": "Giải pháp cho doanh nghiệp", "sub": "Cấu hình theo đúng mô hình vận hành của anh/chị", "heading": "Giám sát hành trình hợp chuẩn cho xe kinh doanh vận tải",
     "items": ["Thiết bị hợp chuẩn, dùng để làm phù hiệu xe", "Truyền dữ liệu hành trình theo quy định về hệ thống của cơ quan quản lý", "Hỗ trợ khai báo, thủ tục phù hiệu cho doanh nghiệp", "Báo giá theo số lượng xe, lắp đặt tại bãi xe"],
     "solutions": [{"key": "cho-thue", "title": "Cho thuê xe tự lái", "text": "Theo dõi từng xe, cảnh báo ra khỏi khu vực, chủ động thu hồi xe."},
                   {"key": "doanh-nghiep", "title": "Doanh nghiệp vận tải", "text": "Thiết bị hợp chuẩn làm phù hiệu, quản lý cả đội xe trên một màn hình."},
                   {"key": "ca-nhan", "title": "Gia đình & xe cá nhân", "text": "Chống trộm, xem lại hành trình khi cần."}]},
    {"id": "photos", "type": "photos", "title": "Hình ảnh lắp đặt thực tế", "sub": "Kỹ thuật viên Viettech lắp đặt tận nơi cho khách hàng", "count": 8},
    {"id": "news", "type": "news", "title": "Tin tức & kiến thức", "count": 3},
    {"id": "help", "type": "help", "title": "Câu hỏi thường gặp", "count": 6, "form_title": "Nhận tư vấn miễn phí", "form_text": "Kỹ thuật viên gọi lại, đề xuất đúng 1–2 thiết bị phù hợp. Không ép mua."},
]
DEFAULT_COMMITS = [{"icon": "shield", "title": "Hàng chính hãng", "text": "Đầy đủ hóa đơn"}, {"icon": "wrench", "title": "Lắp đặt tận nơi", "text": "Miễn phí tại Hà Nội & TP.HCM"},
                   {"icon": "truckfast", "title": "Giao hàng toàn quốc", "text": "Hỗ trợ khách tỉnh qua Zalo, video"}, {"icon": "headset", "title": "Hỗ trợ kỹ thuật", "text": "Qua hotline, Zalo"},
                   {"icon": "checkc", "title": "Đã đăng ký", "text": "Bộ Công Thương"}]
HERO_ALTS = ["Ứng dụng theo dõi định vị trên điện thoại", "Thiết bị định vị lắp cho ô tô", "Bộ thiết bị định vị VT02S Pro và ứng dụng trên điện thoại"]

def home_sections():
    xs = S.get("home_sections")
    return xs if isinstance(xs, list) and xs else DEFAULT_SECTIONS

def banners():
    bs = S.get("banners")
    if isinstance(bs, list):
        return [b for b in bs if isinstance(b, dict) and b.get("on", True)]
    return [{"title": S.get("hero_title") or "Định vị ô tô, xe máy 4G. Biết xe ở đâu, mọi lúc.", "lead": S.get("hero_lead", ""), "images": S.get("hero_images") or []}]

def _n(v, d):
    try:
        return max(1, int(v))
    except (TypeError, ValueError):
        return d

def hero_html(sec):
    bs = banners()
    if not bs:
        return ""
    from_price = minp(lambda p: not p["gsht"] and p["kind"] in ("box", "obd", "puck"), 1190000)
    offer_ic = ["sim", "phone", "wrench"]
    slides = []
    for k, b in enumerate(bs):
        G = b.get("offers") if isinstance(b.get("offers"), list) else (S.get("gifts") or [])
        HI = list(b.get("images") or []) + ["", "", ""]
        alts = list(b.get("alts") or []) + HERO_ALTS
        alts = [a or HERO_ALTS[i] for i, a in enumerate(alts[:3])]
        ea = k == 0
        offers = "".join(f'<li><span class="ic">{ic(offer_ic[i % 3])}</span>{E(g)}</li>' for i, g in enumerate(G[:3])) if b.get("show_offers", True) else ""
        b1 = f'<a class="btn btn-cta btn-lg" href="{E(lk(b.get("btn1_url") or "/san-pham"))}">{T(b.get("btn1_text") or "Xem sản phẩm")}</a>' if b.get("btn1_text", "x") else ""
        b2 = f'<a class="btn btn-ghost btn-lg" href="{E(lk(b.get("btn2_url") or "#tu-van"))}">{T(b.get("btn2_text") or "Nhận tư vấn")}</a>' if b.get("btn2_text", "x") else ""
        price = f'<div class="hero-price"><small>{T(b.get("price_label") or "Định vị 4G chỉ từ")}</small><b>{vnd(from_price)}</b></div>' if b.get("show_price", True) else ""
        mob = b.get("img_mobile")
        mob_html = f'<figure class="hm-mob">{img(mob, alts[0], "", None, None, ea)}</figure>' if mob else ""
        attrs = "" if len(bs) == 1 else (' hero-slide"' + ("" if k == 0 else " hidden") + ' data-slide="' + str(k))
        tag = "h1" if k == 0 else "h2"
        slides.append(f'''<div class="wrap hero-grid{attrs}"><div class="hero-copy">
<p class="eyebrow">{T(b.get("eyebrow") or "Định vị 4G · Giám sát hành trình · Camera hành trình")}</p>
<{tag}>{E(b.get("title") or "")}</{tag}>
<p class="lead">{E(b.get("lead", ""))}</p>
<div class="ctas">{b1}{b2}</div>
<ul class="offers">{offers}</ul></div>
<div class="hero-media{" has-mob" if mob else ""}"><figure class="hm hm-a">{img(HI[0], alts[0], "", 1536, 2048, ea)}</figure>
<figure class="hm hm-b">{img(HI[1], alts[1], "", 500, 500, ea)}</figure>
<figure class="hm hm-c">{img(HI[2], alts[2], "", 500, 500, ea)}</figure>
{price}</div>{mob_html}</div>''')
    if len(bs) == 1:
        return f'<section class="hero">{slides[0]}</section>'
    dots = "".join(f'<button type="button" aria-label="Banner {i + 1}"{" aria-current=true" if i == 0 else ""} data-dot="{i}"></button>' for i in range(len(bs)))
    return f'<section class="hero hero-slides" data-interval="{_n(S.get("banner_interval"), 6)}">{"".join(slides)}<div class="hero-dots">{dots}</div></section>'

def home():
    shown, out, band_i = set(), [], [0]
    ord_ = {p["id"]: i for i, p in enumerate(P)}
    HP = [p for p in P if p.get("home", True)]
    def band(inner, cls=""):
        alt = band_i[0] % 2 == 1
        band_i[0] += 1
        return f'<section class="band{" alt" if alt else ""}{cls}"><div class="wrap">{inner}</div></section>'
    def pick(sec, base, n):
        ids = [i for i in (sec.get("products") or []) if i in PROD]
        if ids:
            return [PROD[i] for i in ids][:n]
        return base[:n]
    for sec in home_sections():
        if not isinstance(sec, dict) or not sec.get("on", True):
            continue
        t, h = sec.get("type"), ""
        title, sub = sec.get("title") or "", sec.get("sub") or ""
        if t == "hero":
            h = hero_html(sec)
        elif t == "commits":
            items = S.get("commits") if isinstance(S.get("commits"), list) else DEFAULT_COMMITS
            lis = "".join('<li><span class="ic">' + ic(x.get("icon") or "checkc") + '</span><span><b>' + T(x.get("title")) + '</b><small>' + T(x.get("text")) + '</small></span></li>' for x in items if x.get("on", True))
            h = f'<section class="commit"><div class="wrap"><ul>{lis}</ul></div></section>'
        elif t == "cats":
            def cat_tile(c):
                ps = cat_products(c["id"])
                sub_ = f'{len(ps)} sản phẩm · từ {vnd(min(p["price"] for p in ps))}' if ps else "Báo giá theo xe"
                return f'<a class="cat" href="{L(c["slug"])}"><span class="cimg">{img(c.get("image"), c["name"], "", 500, 500) or ic(c["icon"])}</span><b>{T(MENU_NAMES.get(c["id"], c["name"]))}</b><small>{sub_}</small></a>'
            ids = [i for i in (sec.get("cats") or []) if i in CAT]
            cs = [CAT[i] for i in ids] if ids else [c for c in CATS if chome(c)]
            h = band(f'{sec_head(T(title), T(sub), L("san-pham"), T(sec.get("link_text") or "Tất cả sản phẩm"))}<div class="cats">{"".join(cat_tile(c) for c in cs)}</div>')
        elif t == "best":
            best = pick(sec, [p for p in HP if p.get("best")] or HP, _n(sec.get("count"), 5))
            shown.update(p["id"] for p in best)
            h = band(f'{sec_head(T(title), T(sub))}{grid(best, "g5 row")}')
        elif t in ("cat", "products"):
            cid = sec.get("cat")
            n = _n(sec.get("count"), 5)
            if t == "cat" and cid not in CAT:
                continue
            allp = [p for p in (cat_products(cid) if cid in CAT else P) if p.get("home", True)]
            if sec.get("products"):
                ps = pick(sec, allp, n)
            else:
                # ưu tiên sản phẩm chưa xuất hiện ở khu vực phía trên để trang chủ không lặp lại
                ps = ([p for p in allp if p["id"] not in shown] + [p for p in allp if p["id"] in shown])[:n]
            if not ps:
                continue
            shown.update(p["id"] for p in ps)
            if cid in CAT:
                cnt = len(cat_products(cid))
                link, lt = L(CAT[cid]["slug"]), sec.get("link_text") or f"Xem tất cả {cnt} sản phẩm"
            else:
                link, lt = (L("san-pham"), sec.get("link_text") or "Xem tất cả sản phẩm")
            h = band(f'{sec_head(T(title), T(sub), link, T(lt))}{grid(ps, "g5 row")}')
        elif t == "app":
            shots = "".join(f'<figure class="shot">{img(u, "Ảnh chụp màn hình ứng dụng theo dõi định vị", "", 591, 1280)}</figure>' for u in (sec.get("images") or S.get("app_screens") or [])[:3])
            ticks = "".join(f'<li>{ic("checkc")}<span><b>{T(x.get("title"))}</b>{T(x.get("text"))}</span></li>' for x in (sec.get("items") or []))
            btn = f'<a class="btn btn-blue" href="{E(lk(sec.get("btn_url") or "#tu-van"))}">{T(sec.get("btn_text") or "Nhận tư vấn cài đặt")}</a>'
            alt = band_i[0] % 2 == 1; band_i[0] += 1
            h = f'''<section class="band{" alt" if alt else ""}"><div class="wrap app"><div class="shots">{shots}</div><div class="app-copy"><p class="eyebrow dark">{T(sec.get("eyebrow"))}</p><h2>{T(title)}</h2>
<p>{T(sec.get("text"))}</p><ul class="ticks">{ticks}</ul>
<div class="row-btn">{btn}<a class="btn btn-line" href="{S['zalo']}" target="_blank" rel="noopener" data-ev="click_zalo">Hỏi qua Zalo</a></div></div></div></section>'''
        elif t == "biz":
            SI = S.get("solution_images") or {}
            sols = "".join(f'<a class="sol" href="{L("giai-phap")}#{E(x.get("key", ""))}"><span class="simg">{img(x.get("image") or SI.get(x.get("key")), x.get("title", ""))}</span><span class="t"><b>{T(x.get("title"))}</b><small>{T(x.get("text"))}</small></span></a>' for x in (sec.get("solutions") or []))
            lis = "".join(f"<li>{ic('check')} {T(x)}</li>" for x in (sec.get("items") or []))
            h = band(f'''{sec_head(T(title), T(sub), L("giai-phap"), "Xem tất cả giải pháp")}
<div class="biz"><div class="biz-main"><h3>{T(sec.get("heading"))}</h3><ul>
{lis}</ul>
<div class="biz-price"><small>Thiết bị GSHT hợp chuẩn chỉ từ</small><b>{vnd(minp(lambda p: p["gsht"], 1450000))}</b></div>
<div class="row-btn"><a class="btn btn-cta" href="{L('bang-gia')}#bao-gia">Nhận báo giá cho đội xe</a><a class="btn btn-ghost" href="{catl('gsht')}">Xem thiết bị GSHT</a></div></div>
<div class="sols">{sols}</div></div>''')
        elif t == "photos":
            src = sec.get("photos") if isinstance(sec.get("photos"), list) and sec.get("photos") else (S.get("install_photos") or [])
            photos = "".join(f'<figure class="ph">{img(x.get("img"), x.get("caption", ""))}<figcaption>{E(x.get("caption", ""))}</figcaption></figure>' for x in src[:_n(sec.get("count"), 8)])
            h = band(f'{sec_head(T(title), T(sub))}<div class="photos">{photos}</div>')
        elif t in ("news", "posts"):
            ps = [x for x in POSTS if not sec.get("post_cat") or x.get("cat") == sec.get("post_cat")]
            posts = "".join(post_card(p) for p in ps[:_n(sec.get("count"), 3)])
            if not posts:
                continue
            h = band(f'{sec_head(T(title), T(sub), L("tin-tuc"), T(sec.get("link_text") or "Xem tất cả bài viết"))}<div class="news">{posts}</div>')
        elif t == "help":
            h = help_sec(sec)
        elif t == "banner":
            pic = img(sec.get("image"), sec.get("alt") or title, "bn-d" if sec.get("image_mobile") else "") + (img(sec.get("image_mobile"), sec.get("alt") or title, "bn-m") if sec.get("image_mobile") else "")
            if not pic:
                continue
            inner = f'<a href="{E(lk(sec.get("url")))}">{pic}</a>' if sec.get("url") else pic
            h = f'<section class="band plain banner-band"><div class="wrap">{inner}</div></section>'
        elif t == "richtext":
            pic = img(sec.get("image"), title)
            btn = f'<div class="row-btn"><a class="btn btn-cta" href="{E(lk(sec.get("btn_url")))}">{T(sec.get("btn_text"))}</a></div>' if sec.get("btn_text") and sec.get("btn_url") else ""
            body_ = f'<div class="rt-copy">{f"<h2>{T(title)}</h2>" if title else ""}<div class="rich">{clean_html(sec.get("html") or "")}</div>{btn}</div>'
            fig = f'<figure class="rt-img">{pic}</figure>' if pic else ""
            h = band(f'<div class="rt-grid{" rt-left" if sec.get("image_side") == "left" else ""}{"" if pic else " rt-full"}">{body_}{fig}</div>')
        elif t == "promo":
            pic = img(sec.get("image"), title)
            btn = f'<a class="btn btn-cta btn-lg" href="{E(lk(sec.get("btn_url")))}">{T(sec.get("btn_text"))}</a>' if sec.get("btn_text") and sec.get("btn_url") else ""
            tone = sec.get("tone") if sec.get("tone") in ("navy", "blue", "orange") else "navy"
            h = f'<section class="band promo-band tone-{tone}"><div class="wrap promo-grid"><div><p class="eyebrow">{T(sec.get("eyebrow"))}</p><h2>{T(title)}</h2><p>{T(sec.get("text"))}</p>{btn}</div>{f"<figure>{pic}</figure>" if pic else ""}</div></section>'
        elif t == "contact":
            h = lead_band(sec)
        if not h:
            continue
        cls = ("hide-d " if sec.get("desktop") is False else "") + ("hide-m " if sec.get("mobile") is False else "")
        if cls:
            h = h.replace('class="', 'class="' + cls, 1)
        out.append(h)
    body = "\n".join(out)
    site_ld = {"@context": "https://schema.org", "@type": "WebSite", "name": S["brand"], "url": S["domain"], "potentialAction": {"@type": "SearchAction", "target": S["domain"] + "/san-pham?q={search_term_string}", "query-input": "required name=search_term_string"}}
    hs = next((x for x in home_sections() if isinstance(x, dict) and x.get("type") == "help" and x.get("on", True)), None)
    page("", S.get("home_title") or "Thiết bị định vị ô tô, xe máy 4G chính hãng | Viettech",
         S.get("home_desc") or "Định vị ô tô, xe máy 4G, không dây, giám sát hành trình hợp chuẩn.", body,
         schema=[ORG_LD, site_ld] + ([faq_ld(FAQ[:_n(hs.get("count"), 6)])] if hs else []))

CAM_KINDS = ("cam", "mirror")

def brand_of(p):
    if p.get("brand") and p["kind"] in CAM_KINDS:
        return p["brand"]
    n = (p["name"] + " " + p["model"]).lower()
    for b in ("Vietmap", "70mai"):
        if b.lower() in n:
            return b
    return ""

def power_of(p):
    return "pin" if "pin" in p["power"].lower() else ("obd" if "OBD" in p["power"] else "day")

PRICE_BUCKETS = [(0, 1500000, "Dưới 1,5 triệu"), (1500000, 2000000, "1,5 – 2 triệu"), (2000000, 3000000, "2 – 3 triệu"), (3000000, 0, "Từ 3 triệu trở lên")]

def side_box(title, inner, cls=""):
    return f'<div class="side-box {cls}"><h4>{title}</h4>{inner}</div>'

def cat_nav(active=None):
    rows = ""
    for c in CATS:
        n = len(cat_products(c["id"]))
        on = ' class="on" aria-current="page"' if c["id"] == active else ""
        rows += f'<li><a href="{L(c["slug"])}"{on}><span>{c["name"]}</span><em>{n if n else ""}</em></a></li>'
    return side_box("Danh mục sản phẩm", f'<ul class="cat-nav">{rows}</ul>')

def filters_html(ps, cat_id=None):
    """Bộ lọc theo đúng nhóm sản phẩm: GPS lọc theo loại/nguồn điện, camera lọc theo thương hiệu, kiểu."""
    boxes = ""
    fc = (CAT.get(cat_id) or {}).get("filters") or {}
    on = lambda k: fc.get(k, True)
    if not cat_id:
        opts = "".join(f'<label class="ck"><input type="checkbox" name="f_cat" value="{c["id"]}"> {c["name"]} <em>{len(cat_products(c["id"]))}</em></label>' for c in CATS if cat_products(c["id"]))
        boxes += side_box("Danh mục", opts)
    gps = [p for p in ps if p["kind"] not in CAM_KINDS]
    cams = [p for p in ps if p["kind"] in CAM_KINDS]
    if gps:
        names = {"day": "Có dây (đấu nguồn xe)", "obd": "Cắm cổng OBD", "pin": "Không dây (dùng pin)"}
        have_p = [k for k in names if any(power_of(p) == k for p in gps)]
        if len(have_p) > 1 and on("power"):
            boxes += side_box("Loại thiết bị định vị", "".join(f'<label class="ck"><input type="checkbox" name="f_power" value="{k}"> {names[k]} <em>{sum(1 for p in gps if power_of(p) == k)}</em></label>' for k in have_p))
        if any(p["gsht"] for p in gps) and not all(p["gsht"] for p in gps) and on("gsht"):
            boxes += side_box("Tiêu chuẩn", f'<label class="ck"><input type="checkbox" name="f_gsht" value="1"> Hợp chuẩn GSHT (làm phù hiệu) <em>{sum(1 for p in gps if p["gsht"])}</em></label>')
    if cams:
        brands = sorted(set(brand_of(p) for p in cams if brand_of(p)))
        if brands and on("brand"):
            boxes += side_box("Thương hiệu", "".join(f'<label class="ck"><input type="checkbox" name="f_brand" value="{b}"> {b} <em>{sum(1 for p in cams if brand_of(p) == b)}</em></label>' for b in brands))
        kinds = [("cam", "Camera hành trình"), ("mirror", "Camera gương")]
        kinds = [k for k in kinds if any(p["kind"] == k[0] for p in cams)]
        if len(kinds) > 1 and on("kind"):
            boxes += side_box("Kiểu camera", "".join(f'<label class="ck"><input type="checkbox" name="f_kind" value="{k}"> {n} <em>{sum(1 for p in cams if p["kind"] == k)}</em></label>' for k, n in kinds))
    buckets = [(lo, hi, n) for lo, hi, n in PRICE_BUCKETS if any(p["price"] >= lo and (not hi or p["price"] < hi) for p in ps)]
    if len(buckets) > 1 and on("price"):
        boxes += side_box("Khoảng giá", '<label class="ck"><input type="radio" name="f_price" value="" checked> Tất cả</label>' + "".join(f'<label class="ck"><input type="radio" name="f_price" value="{lo}-{hi}"> {n}</label>' for lo, hi, n in buckets))
    return f'<div class="filters" id="filters" aria-label="Bộ lọc"><div class="f-top"><b>Bộ lọc</b><button type="button" class="x" data-close-filters aria-label="Đóng">×</button></div>{boxes}<button class="btn btn-blue" style="width:100%" data-close-filters>Xem kết quả</button></div>'

def listing_main(ps, head_html, cat_id=None):
    return f'''<div class="box list-box">{head_html}<div class="list-top"><button class="btn btn-line btn-sm filter-btn" data-open-filters>{ic('filter')} Bộ lọc</button>
<input type="search" id="q" placeholder="Tìm theo tên, mã sản phẩm…" aria-label="Tìm sản phẩm"><span id="count" class="count"></span>
<select id="sort" aria-label="Sắp xếp"><option value="">Nổi bật</option><option value="asc">Giá tăng dần</option><option value="desc">Giá giảm dần</option></select></div>
<div class="grid g4" id="listGrid">{"".join(card(p) for p in ps)}</div><div class="empty" id="empty" hidden>Không có sản phẩm phù hợp bộ lọc. <a href="{tel()}">Gọi {S['hotline']}</a> để được tư vấn.</div></div>'''

def list_head(items, h1, lead, ps):
    stat = f'<span class="stat">{len(ps)} sản phẩm · giá từ <b>{vnd(min(p["price"] for p in ps))}</b></span>' if ps else ""
    return f'<div class="list-head">{crumb(items)}<h1>{h1}</h1><p>{lead}</p>{stat}</div>'

def help_box():
    return side_box("Cần tư vấn chọn thiết bị?", f'<p>Kỹ thuật viên tư vấn miễn phí theo dòng xe và nhu cầu.</p><a class="side-hot" href="{tel()}" data-ev="click_call">{ic("phone")} {S["hotline"]}</a><div class="row-btn"><a class="btn btn-zalo btn-sm" href="{S["zalo"]}" target="_blank" rel="noopener" data-ev="click_zalo">Chat Zalo</a><a class="btn btn-line btn-sm" href="{L("chon-thiet-bi")}">Quiz chọn thiết bị</a></div>', "help")

def posts_box(title, ps):
    if not ps:
        return ""
    rows = "".join(f'<a class="side-post" href="{L(x["slug"])}"><span class="th">{img(x.get("image"), x["title"])}</span><span><b>{E(x["title"])}</b><small>{E(x.get("cat", ""))}</small></span></a>' for x in ps)
    return side_box(title, rows)

def prods_box(title, ps):
    if not ps:
        return ""
    rows = "".join(f'<a class="side-prod" href="{L(q["slug"])}"><span class="th">{pimg(q)}</span><span><b>{E(q["name"])}</b><em>{vnd(q["price"])}</em></span></a>' for q in ps)
    return side_box(title, rows)

def products_all():
    head_html = list_head([(None, "Sản phẩm")], "Tất cả sản phẩm", "Định vị ô tô, xe máy, không dây, giám sát hành trình và camera hành trình. Lọc theo nhu cầu, so sánh và mua online.", P)
    body = f'<section class="band plain"><div class="wrap cat-layout"><aside class="cat-side">{cat_nav()}{filters_html(P)}{help_box()}</aside><div class="cat-main">{listing_main(P, head_html)}</div></div></section>'
    page("san-pham", "Sản phẩm định vị, giám sát hành trình, camera hành trình | Viettech", "Toàn bộ thiết bị định vị ô tô, xe máy 4G, định vị không dây, GSHT hợp chuẩn, camera hành trình. Giá rõ ràng, lắp đặt tận nơi.", body, "san-pham", [crumb_ld([(None, "Sản phẩm")])])

def category(c):
    ps = cat_products(c["id"])
    items = [("san-pham", "Sản phẩm"), (None, c["name"])]
    related_posts = [x for x in POSTS if x.get("prod") and x["prod"] in [p["id"] for p in ps]] or POSTS[:3]
    if ps:
        main = listing_main(ps, list_head(items, c["name"], E(c["desc"]), ps), c["id"])
        side = f'{cat_nav(c["id"])}{filters_html(ps, c["id"])}{help_box()}'
        cmp_ids = [p["id"] for p in ps][:4]
        main += f'<div class="box"><h2>So sánh nhanh {c["name"].lower()}</h2>{cmp_table(cmp_ids)}</div>' if len(cmp_ids) >= 2 else ""
        main += f'<div class="box seo-text"><h2>{c["name"]} tại Viettech</h2><p>{E(c["seo"])}</p><p>Mua tại Viettech, anh/chị được tư vấn đúng nhu cầu, lắp đặt tận nơi tại Hà Nội và TP.HCM, hướng dẫn cài ứng dụng và hỗ trợ kỹ thuật trong suốt quá trình sử dụng. Gọi <a href="{tel()}">{S["hotline"]}</a> hoặc nhắn Zalo để được báo giá nhanh.</p></div>'
        if related_posts:
            main += f'<div class="box">{sec_head("Hướng dẫn lựa chọn", "", L("tin-tuc"), "Tất cả bài viết")}<div class="news n3">{"".join(post_card(x) for x in related_posts[:3])}</div></div>'
    else:
        ticks = "".join(f'<li>{ic("check")}<span>{t}</span></li>' for t in ["Tư vấn mẫu phù hợp dòng xe", "Báo giá trọn gói gồm lắp đặt", "Lắp tận nơi tại Hà Nội và TP.HCM"])
        main = f'''<div class="box list-box">{list_head(items, c["name"], E(c["desc"]), [])}<div class="quote-wrap"><div class="quote-info"><h2>Báo giá theo từng xe</h2><p>{E(c["seo"])}</p><ul class="ticks one">{ticks}</ul><a class="btn btn-cta" href="{tel()}" data-ev="click_call">{ic("phone")} Gọi {S["hotline"]}</a></div>
{lead_form("Nhận báo giá " + c["name"].lower(), "Cho Viettech biết dòng xe, chúng tôi báo giá trong ngày.", "bg-" + c["id"])}</div></div>'''
        side = f'{cat_nav(c["id"])}{help_box()}'
    body = f'<section class="band plain"><div class="wrap cat-layout"><aside class="cat-side">{side}</aside><div class="cat-main">{main}</div></div></section>'
    page(c["slug"], c.get("seo_title") or f'{c["name"]} chính hãng, giá tốt | Viettech', (c.get("seo_desc") or c["desc"])[:155], body, "san-pham", [crumb_ld(items)])

def related_posts_for(p):
    rp = [x for x in POSTS if x.get("prod") == p["id"]]
    rp += [x for x in POSTS if x not in rp and x.get("prod") in PROD and set(PROD[x["prod"]]["cats"]) & set(p["cats"])]
    return (rp + [x for x in POSTS if x not in rp])[:3]

STOCK = {"con-hang": '<b class="ok">Còn hàng</b>', "het-hang": '<b class="out">Hết hàng</b>', "dat-truoc": '<b class="ok">Đặt trước</b>', "lien-he": '<b class="ok">Liên hệ</b>'}

def product(p):
    c0 = CAT[p["cats"][0]]
    items = [(c0["slug"], c0["name"]), (None, p["model"])]
    pics = [x for x in [p.get("image")] + list(p.get("gallery") or []) if x]
    main = img(pics[0], p["name"], "", 500, 500, True) if pics else '<span class="noimg">Ảnh đang cập nhật</span>'
    thumbs = "".join(f'<button type="button" class="{"on" if i == 0 else ""}" data-gal="{E(U(u))}" aria-label="Ảnh {i+1}">{img(u, "", "", 500, 500)}</button>' for i, u in enumerate(pics)) if len(pics) > 1 else ""
    old = f'<s>{vnd(p["old"])}</s><em>-{pct(p)}%</em>' if p.get("old") else ""
    save = f'<p class="save">Tiết kiệm {vnd(p["old"] - p["price"])} so với giá niêm yết</p>' if p.get("old") else ""
    offer_t = "Ưu đãi đi kèm" if p["gift"] else "Dịch vụ đi kèm"
    offer_l = p.get("offers") or (GIFT if p["gift"] else ["Tư vấn, lắp đặt gọn gàng", "Hướng dẫn sử dụng tận nơi", "Hàng chính hãng, đầy đủ hóa đơn"])
    offers = "".join(f"<li>{ic('gift')}<span>{E(g)}</span></li>" for g in offer_l)
    feats = "".join(f'<li>{ic("check")}<span>{E(f)}</span></li>' for f in p["feat"])
    spec_rows = [("Mã sản phẩm", p["model"]), ("Dùng cho", p["use"]), ("Kết nối", p["conn"]), ("Nguồn điện", p["power"]),
                 ("Cách lắp", "Cắm cổng OBD, tự lắp" if p["kind"] == "obd" else ("Đặt/giấu bất kỳ đâu" if p["kind"] == "puck" else ("Lắp lên xe, đi dây gọn gàng" if p["kind"] in CAM_KINDS else "Kỹ thuật viên lắp"))),
                 ("Hợp chuẩn GSHT", "Có" if p["gsht"] else "Không"), ("Quà tặng SIM 4G", "12 tháng" if p["gift"] else "—"), ("Giá bán", vnd(p["price"]))]
    for row in (p.get("specs") or []):
        k, v = str(row.get("k", "")).strip(), str(row.get("v", "")).strip()
        if not k:
            continue
        hit = [i for i, (a, _) in enumerate(spec_rows) if a.lower() == k.lower()]
        if hit:
            spec_rows[hit[0]] = (spec_rows[hit[0]][0], v)
        else:
            spec_rows.insert(len(spec_rows) - 1, (E(k), v))
    specs = "".join(f"<tr><th>{a}</th><td>{E(str(b))}</td></tr>" for a, b in spec_rows if b)
    related = [q for q in P if q["id"] != p["id"] and set(q["cats"]) & set(p["cats"])]
    related.sort(key=lambda q: (0 if q["cats"][0] == p["cats"][0] else 1, P.index(q)))
    if p.get("related"):
        pick_ = [PROD[i] for i in p["related"] if i in PROD and i != p["id"]]
        related = pick_ + [q for q in related if q not in pick_]
    best = [q for q in P if q.get("best") and q["id"] != p["id"] and q not in related[:4]][:3]
    install = "Lắp đặt miễn phí tại Hà Nội và TP.HCM" if p["gift"] else "Tư vấn, lắp đặt gọn gàng"
    policy = f'''<div class="pd-policy"><div>{ic("shield")}<span><b>Bảo hành chính hãng</b>Thời hạn theo phiếu bảo hành của sản phẩm</span></div>
<div>{ic("wrench")}<span><b>Lắp đặt</b>{install}</span></div><div>{ic("truckfast")}<span><b>Giao hàng toàn quốc</b>Thanh toán khi nhận hàng (COD)</span></div>
<div>{ic("doc")}<span><b>Đổi trả</b>Sản phẩm lỗi do nhà sản xuất được đổi theo chính sách</span></div><a href="{L("chinh-sach")}#bao-hanh">Xem chính sách bảo hành, đổi trả →</a></div>'''
    if p["kind"] in CAM_KINDS:
        steps = [("Chọn mẫu phù hợp", "Gọi hotline hoặc nhắn Zalo để được tư vấn theo dòng xe."), ("Lắp đặt", "Kỹ thuật viên lắp camera, đi dây gọn gàng trên xe."), ("Cài đặt", "Hướng dẫn cài đặt cảnh báo, kết nối điện thoại (với mẫu có wifi)."), ("Sử dụng", "Hướng dẫn xem lại, lưu video khi cần.")]
    else:
        how = {"obd": "Cắm thiết bị vào cổng OBD dưới vô lăng, không cần đấu điện.", "puck": "Sạc đầy pin, đặt hoặc giấu thiết bị ở vị trí kín trên xe.", "gsht": "Kỹ thuật viên lắp tại nhà hoặc bãi xe, đấu nguồn đúng kỹ thuật."}.get(p["kind"], "Kỹ thuật viên lắp tại nhà, đấu nguồn và giấu thiết bị kín đáo.")
        steps = [("Chọn thiết bị", "Gọi hotline, nhắn Zalo hoặc làm quiz để chọn đúng loại."), ("Lắp đặt", how), ("Kích hoạt ứng dụng", "Cài app trên điện thoại, đăng nhập tài khoản Viettech bàn giao."), ("Theo dõi", "Xem vị trí, hành trình, nhận cảnh báo mọi lúc.")]
    steps_html = "".join(f'<li><b>{i}. {a}</b><span>{b}</span></li>' for i, (a, b) in enumerate(steps, 1))
    long_html = clean_html(p.get("desc_html") or "")
    descs = "" if long_html else "".join(f'<figure>{img(u, p["name"])}</figure>' for u in (p.get("desc_images") or []))
    pfaq = FAQ[:4] if p["gift"] else [FAQ[i] for i in (5, 6, 7) if i < len(FAQ)]
    if p.get("faq"):
        pfaq = [(x.get("q", ""), x.get("a", "")) for x in p["faq"] if x.get("q")]
    cmp_ids = [p["id"]] + [q["id"] for q in related[:3]]
    warranty = clean_html(p["warranty_html"]) if p.get("warranty_html") else '<ul class="plain-list"><li>Thời hạn bảo hành theo từng sản phẩm, ghi trên phiếu bảo hành.</li><li>Sản phẩm lỗi do nhà sản xuất được đổi theo chính sách của từng sản phẩm. Vui lòng giữ nguyên hộp, phụ kiện và hóa đơn khi đổi trả.</li><li>Hỗ trợ kỹ thuật qua hotline, Zalo trong suốt quá trình sử dụng.</li></ul>'
    secs = [("mo-ta", "Mô tả chi tiết", f'<div class="rich{" long" if len(long_html) > 2500 else ""}" id="richDesc">{long_html or f"<p>{E(p["lead"])}</p>"}</div>' + ('<button type="button" class="btn btn-line more-btn" data-more="richDesc">Xem thêm nội dung</button>' if len(long_html) > 2500 else "")),
            ("video", "Video giới thiệu", yt_embed(p.get("video"))),
            ("tinh-nang", "Tính năng nổi bật", f'<ul class="ticks">{feats}</ul>' if feats else ""),
            ("thong-so", "Thông số kỹ thuật", f'<div class="tbl-wrap"><table class="tb spec"><tbody>{specs}</tbody></table></div><p class="note">Cần thông số chi tiết (kích thước, pin, chuẩn định vị)? Gọi <a href="{tel()}">{S["hotline"]}</a> hoặc nhắn Zalo để nhận catalog đầy đủ.</p>'),
            ("hinh-anh", "Hình ảnh chi tiết", f'<div class="pd-imgs">{descs}</div>' if descs else ""),
            ("huong-dan", "Hướng dẫn sử dụng", f'<div class="rich">{clean_html(p["usage_html"])}</div>' if p.get("usage_html") else f'<ol class="steps">{steps_html}</ol>'),
            ("bao-hanh", "Chính sách bảo hành", warranty + f'<p class="note"><a href="{L("chinh-sach")}#bao-hanh">Xem đầy đủ chính sách bảo hành, đổi trả →</a></p>'),
            ("so-sanh", "So sánh với sản phẩm cùng loại", cmp_table(cmp_ids) if len(cmp_ids) > 1 else ""),
            ("hoi-dap", "Câu hỏi thường gặp", faq_html(pfaq))]
    secs = [s for s in secs if s[2]]
    toc = "".join(f'<a href="#{a}">{n}</a>' for a, n, _ in secs)
    sec_html = "".join(f'<section class="box pd-sec" id="{a}"><h2>{n}</h2>{h}</section>' for a, n, h in secs)
    side = prods_box("Sản phẩm cùng loại", related[:4]) + prods_box("Sản phẩm bán chạy", best) + help_box() + posts_box("Bài viết hướng dẫn", related_posts_for(p))
    body = f'''<section class="band plain pd-top"><div class="wrap">{crumb(items)}<div class="box pd">
<div class="gallery"><div class="g-main" id="gMain">{main}</div>{f'<div class="g-thumbs">{thumbs}</div>' if thumbs else ""}</div>
<div class="pd-info"><h1>{E(p["name"])}</h1><div class="pd-meta"><span>Mã: <b>{p["model"]}</b></span><span>Tình trạng: {STOCK.get(p.get("stock") or "con-hang", STOCK["con-hang"])}</span>{f'<span>{E(p["use"])}</span>' if p["use"] else ""}</div>
<div class="pd-price"><b>{vnd(p["price"])}</b>{old}</div>{save}
{f'<p class="pd-promo">{ic("gift")}<span>{E(p["promo"])}</span></p>' if p.get("promo") else ""}<p class="pd-lead">{E(p["lead"])}</p>
<div class="pd-offer"><b>{offer_t}</b><ul>{offers}</ul></div>
<div class="pd-buy"><div class="qty"><button type="button" data-qty="-1" aria-label="Giảm">−</button><input id="qty" value="1" inputmode="numeric" aria-label="Số lượng"><button type="button" data-qty="1" aria-label="Tăng">+</button></div>
<button class="btn btn-cta btn-lg" data-add="{p["id"]}" data-go="1" data-useqty>Mua ngay</button><button class="btn btn-line btn-lg" data-add="{p["id"]}" data-useqty>{ic("cart")} Thêm vào giỏ</button></div>
<div class="pd-contact"><a class="btn btn-blue" href="{tel()}" data-ev="click_call">{ic("phone")} Gọi {S["hotline"]}</a><a class="btn btn-zalo" href="{S["zalo"]}" target="_blank" rel="noopener" data-ev="click_zalo">Chat Zalo</a><button class="btn btn-line" data-cmp="{p["id"]}">{ic("compare")} So sánh</button></div>
</div>
<aside class="pd-aside">{policy}</aside>
</div></div></section>
<section class="band plain"><div class="wrap two-col"><div class="col-main"><nav class="box toc-bar" aria-label="Nội dung sản phẩm">{toc}</nav>{sec_html}</div><aside class="col-side">{side}</aside></div></section>'''
    buybar = f'<div class="buybar"><a class="bb-ic" href="{tel()}" data-ev="click_call" aria-label="Gọi điện">{ic("phone")}<span>Gọi</span></a><a class="bb-ic" href="{S["zalo"]}" target="_blank" rel="noopener" data-ev="click_zalo" aria-label="Zalo"><b class="zl">Zalo</b><span>Zalo</span></a><a class="bb-ic" href="{L("gio-hang")}" aria-label="Giỏ hàng">{ic("cart")}<em data-cart-count></em><span>Giỏ</span></a><button class="btn btn-cta" data-add="{p["id"]}" data-go="1"><span>Mua ngay</span><small>{vnd(p["price"])}</small></button></div>'
    offer = {"@type": "Offer", "price": p["price"], "priceCurrency": "VND", "availability": "https://schema.org/" + ("OutOfStock" if p.get("stock") == "het-hang" else ("PreOrder" if p.get("stock") == "dat-truoc" else "InStock")), "url": S["domain"] + "/" + p["slug"], "seller": {"@type": "Organization", "name": S["brand"]}}
    ld = {"@context": "https://schema.org", "@type": "Product", "name": p["name"], "sku": p["model"], "description": p["lead"], "image": [S["domain"] + U(x) if not x.startswith("http") else x for x in pics] or [S["domain"] + "/assets/og.png"], "brand": {"@type": "Brand", "name": p.get("brand") or (p["model"].split(" ")[0] if p["kind"] in CAM_KINDS else "Viettech")}, "offers": offer}
    page(p["slug"], p.get("seo_title") or f'{p["name"]} | Giá {vnd(p["price"])} | Viettech', (p.get("seo_desc") or (p["lead"] + " Gọi " + S["hotline"] + "."))[:158], body, "san-pham", [ld, crumb_ld(items)], extra_body_class="has-buybar", buybar=buybar, og_img=(S["domain"] + U(p["og_image"]) if p.get("og_image") else (S["domain"] + U(pics[0]) if pics and not pics[0].startswith("http") else (pics[0] if pics else None))))

def post_card(p):
    art = img(p.get("image"), p["title"]) if p.get("image") else f'<span class="noimg">{E(p.get("cat", ""))}</span>'
    d = str(p.get("date", ""))[:10]
    dd = "/".join(reversed(d.split("-"))) if d else ""
    return f'<a class="post" href="{L(p["slug"])}" data-cat="{E(p.get("cat",""))}" data-q="{E((p["title"] + " " + p.get("ex","")).lower())}"><span class="art">{art}</span><span class="t"><span class="pcat">{E(p.get("cat",""))}</span><b>{E(p["title"])}</b><small>{E(p.get("ex",""))}</small><span class="meta">{dd + " · " if dd else ""}{p["read"]} phút đọc</span></span></a>'

def news_side(active_cat=None, exclude=None):
    cats = {}
    for x in POSTS:
        cats[x.get("cat", "Khác")] = cats.get(x.get("cat", "Khác"), 0) + 1
    rows = f'<li><a href="{L("tin-tuc")}"{" class=on" if active_cat is None and exclude is None else ""}><span>Tất cả bài viết</span><em>{len(POSTS)}</em></a></li>' + "".join(f'<li><a href="{L("tin-tuc")}#{E(k)}" data-post-cat="{E(k)}"><span>{E(k)}</span><em>{n}</em></a></li>' for k, n in cats.items())
    newest = [x for x in POSTS if x is not exclude][:4]
    feat = [q for q in P if q.get("best")][:4]
    return side_box("Danh mục tin tức", f'<ul class="cat-nav">{rows}</ul>') + posts_box("Bài viết mới", newest) + prods_box("Sản phẩm nổi bật", feat) + help_box()

def news():
    search = f'<div class="news-tools"><input type="search" id="postQ" placeholder="Tìm bài viết…" aria-label="Tìm bài viết"><span class="count" id="postCount">{len(POSTS)} bài viết</span></div>'
    main = f'<div class="box">{crumb([(None, "Tin tức")])}<h1>Tin tức &amp; kiến thức</h1><p class="mute">Kiến thức chọn thiết bị, hướng dẫn sử dụng, quy định giám sát hành trình và kinh nghiệm thực tế.</p>{search}<div class="news n2" id="postGrid">{"".join(post_card(p) for p in POSTS)}</div><div class="empty" id="postEmpty" hidden>Không tìm thấy bài viết phù hợp.</div></div>'
    body = f'<section class="band plain"><div class="wrap two-col"><div class="col-main">{main}</div><aside class="col-side">{news_side()}</aside></div></section>'
    page("tin-tuc", "Tin tức, kiến thức định vị xe | Viettech", "Kiến thức chọn định vị ô tô, xe máy, hướng dẫn sử dụng, quy định giám sát hành trình và kinh nghiệm cho thuê xe.", body, "tin-tuc", [crumb_ld([(None, "Tin tức")])])

def article(p):
    items = [("tin-tuc", "Tin tức"), (None, p["title"])]
    blocks = md(p.get("body", "")) if not p.get("body_html") else []
    heads = [v for k, v in blocks if k == "h2"]
    toc = "".join(f'<li><a href="#m{i}">{h}</a></li>' for i, h in enumerate(heads))
    secs, hi, boxed = "", 0, False
    q = PROD.get(p.get("prod") or "")
    box = f'<div class="prod-box"><a class="th" href="{L(q["slug"])}">{pimg(q)}</a><div><b>{E(q["name"])}</b><div class="price"><b>{vnd(q["price"])}</b></div><div class="row-btn"><a class="btn btn-cta btn-sm" href="{L(q["slug"])}">Xem chi tiết</a><button class="btn btn-line btn-sm" data-add="{q["id"]}">Thêm vào giỏ</button></div></div></div>' if q else ""
    for k, v in blocks:
        if k == "h2":
            if hi == 1 and not boxed:
                secs += box; boxed = True
            secs += f'<h2 id="m{hi}">{v}</h2>'; hi += 1
        elif k == "h3":
            secs += f"<h3>{v}</h3>"
        elif k == "ul":
            secs += "<ul>" + "".join(f"<li>{x}</li>" for x in v) + "</ul>"
        else:
            secs += f"<p>{v}</p>"
    if p.get("body_html"):
        hb, hx = clean_html(p["body_html"]), []
        def _h2(m):
            hx.append(E(re.sub(r"<[^>]+>", "", m.group(2)).strip()))
            return f'<h2 id="m{len(hx) - 1}">{m.group(2)}</h2>'
        hb = re.sub(r"<h2(\s[^>]*)?>(.*?)</h2>", _h2, hb, flags=re.S | re.I)
        heads = hx
        toc = "".join(f'<li><a href="#m{i}">{h}</a></li>' for i, h in enumerate(heads))
        if box and '<h2 id="m1">' in hb:
            hb = hb.replace('<h2 id="m1">', box + '<h2 id="m1">', 1); boxed = True
        secs = hb
    if not boxed:
        secs += box
    cover = f'<figure class="cover">{img(p["image"], p["title"], "", None, None, True)}</figure>' if p.get("image") else ""
    tocb = f'<nav class="toc"><b>Nội dung bài viết</b><ol>{toc}</ol></nav>' if len(heads) > 1 else ""
    d = str(p.get("date", ""))[:10]
    dd = "/".join(reversed(d.split("-"))) if d else ""
    rel = [x for x in POSTS if x is not p]
    if p.get("related"):
        _r = [x for s_ in p["related"] for x in POSTS if x["slug"] == s_ and x is not p]
        rel = _r + [x for x in rel if x not in _r]
    rel = rel[:3]
    rel_html = f'<div class="related"><h2>Bài viết liên quan</h2><div class="news n3">{"".join(post_card(x) for x in rel)}</div></div>' if rel else ""
    art = f'''<article class="box article">{crumb(items)}<span class="tag">{E(p.get("cat",""))}</span><h1>{E(p["title"])}</h1><p class="meta">{E(p.get("author") or "Viettech")}{" · Ngày đăng " + dd if dd else ""} · {p["read"]} phút đọc</p><p class="sapo">{E(p.get("ex",""))}</p>{cover}{tocb}<div class="rich">{secs}</div>
<div class="cta-end"><h3>Cần tư vấn thiết bị phù hợp?</h3><p>Gọi {S["hotline"]} hoặc nhắn Zalo, kỹ thuật viên Viettech tư vấn miễn phí.</p><div class="row-btn"><a class="btn btn-cta" href="{tel()}" data-ev="click_call">Gọi {S["hotline"]}</a><a class="btn btn-ghost" href="{S["zalo"]}" target="_blank" rel="noopener" data-ev="click_zalo">Chat Zalo</a></div></div>{rel_html}</article>'''
    body = f'<section class="band plain"><div class="wrap two-col"><div class="col-main">{art}</div><aside class="col-side">{news_side(p.get("cat"), p)}</aside></div></section>'
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": p["title"], "description": p.get("ex", ""), "author": {"@type": "Organization", "name": S["brand"]}, "publisher": {"@type": "Organization", "name": S["brand"]}, "datePublished": str(p.get("date", ""))[:10]}
    page(p["slug"], p.get("seo_title") or f'{p["title"]} | Viettech', (p.get("seo_desc") or p.get("ex", ""))[:158], body, "tin-tuc", [ld, crumb_ld(items)])

def pricing():
    rows = ""
    for c in CATS:
        ps = [p for p in P if p["cats"][0] == c["id"]]
        for p in ps:
            rows += f'<tr><td>{c["name"]}</td><td><a href="{L(p["slug"])}">{p["model"]}</a></td><td>{p["power"]}</td><td>{"✓" if p["gift"] else "—"}</td><td class="pr">{vnd(p["price"])}</td><td><button class="btn btn-hot btn-sm" data-add="{p["id"]}" data-go="1">Mua</button></td></tr>'
    rent = [PROD[i] for i in have(["vt02s-pro", "a9-mini"])]
    rent_total = sum(p["price"] for p in rent)
    rent_names = " + ".join(f'{p["model"]} ({vnd(p["price"])})' for p in rent) or "thiết bị có dây + không dây"
    li = lambda ok, t: f'<li class="{"" if ok else "off"}">{ic("check")}<span>{t}</span></li>'
    plans = f'''<div class="plans">
<div class="plan reveal"><h3>Cá nhân</h3><p style="margin:0;color:var(--mute)">Xe máy, ô tô gia đình</p><div class="p">{vnd(minp(lambda p: p["kind"] in ("box","obd","puck") and not p["gsht"], 1190000))} <small>/ thiết bị</small></div><ul>{li(1,"Thiết bị định vị 4G có dây")}{li(1,"Tặng SIM 4G 12 tháng")}{li(1,"Ứng dụng theo dõi 1 năm")}{li(1,"Lắp đặt miễn phí HN, HCM")}{li(0,"Quản lý nhiều xe, báo cáo")}{li(0,"Hợp chuẩn làm phù hiệu")}</ul><a class="btn btn-line" href="{catl('oto')}">Chọn thiết bị</a></div>
<div class="plan best reveal"><span class="rib">Khuyên dùng</span><h3>Cho thuê xe</h3><p style="margin:0;color:var(--mute)">Bộ đôi có dây + không dây</p><div class="p">{vnd(rent_total) if rent_total else "Liên hệ"} <small>/ xe</small></div><ul>{li(1, rent_names)}{li(1,"Tặng SIM 4G 12 tháng cho cả 2")}{li(1,"Ứng dụng quản lý nhiều xe")}{li(1,"Cảnh báo ra khỏi khu vực")}{li(1,"Lắp giấu kín, tư vấn vị trí")}{li(0,"Hợp chuẩn làm phù hiệu")}</ul><a class="btn btn-hot" href="#bao-gia">Nhận báo giá theo số xe</a></div>
<div class="plan reveal"><h3>Doanh nghiệp vận tải</h3><p style="margin:0;color:var(--mute)">Xe kinh doanh, làm phù hiệu</p><div class="p">{vnd(minp(lambda p: p["gsht"], 1450000))} <small>/ xe</small></div><ul>{li(1,"Thiết bị GSHT hợp chuẩn")}{li(1,"Truyền dữ liệu theo quy định")}{li(1,"Quản lý đội xe, báo cáo")}{li(1,"Hỗ trợ thủ tục phù hiệu")}{li(1,"Lắp tại bãi xe")}{li(1,"Chiết khấu theo số lượng")}</ul><a class="btn btn-line" href="#bao-gia">Nhận báo giá</a></div></div>
<p style="color:var(--mute);font-size:14px;margin-top:14px">Gói "Cho thuê xe" tính bằng tổng giá lẻ {rent_names}. Giá đã gồm quà tặng nêu trên; chưa gồm phí lắp đặt tại tỉnh xa.</p>'''
    renew = f'''<div class="tbl-wrap"><table class="tb" style="min-width:560px"><thead><tr><th>Hạng mục sau năm đầu</th><th>Định vị cá nhân</th><th>Giám sát hành trình hợp chuẩn</th></tr></thead><tbody>
<tr><th>Data SIM 4G</th><td>Gia hạn theo năm</td><td>Gia hạn theo năm</td></tr><tr><th>Phần mềm / máy chủ</th><td>Gia hạn theo năm</td><td>Gia hạn theo năm, gồm truyền dữ liệu</td></tr>
<tr><th>Mức phí</th><td colspan="2">Báo cụ thể theo từng dòng thiết bị khi tư vấn. Gọi {S['hotline']}.</td></tr></tbody></table></div>'''
    vol = "".join(f"<tr><th>{a}</th><td>{b}</td><td>{c}</td></tr>" for a, b, c in [("1 – 5 xe", "Giá lẻ niêm yết", "Lắp tại nhà/bãi xe"), ("6 – 20 xe", "Chiết khấu theo báo giá", "Lắp hàng loạt, bàn giao tài khoản"), ("21 – 50 xe", "Chiết khấu tốt hơn", "Hỗ trợ đào tạo sử dụng"), ("Trên 50 xe", "Giá dự án", "Kỹ thuật phụ trách riêng")])
    body = phead([(None, "Bảng giá")], "Bảng giá &amp; gói dịch vụ", "Giá thiết bị niêm yết rõ ràng, gói theo nhu cầu và phí duy trì minh bạch từ năm thứ hai.") + f'''
<section class="band" style="padding-top:24px"><div class="wrap"><h2>Gói theo nhu cầu</h2>{plans}</div></section>
<section class="band ice"><div class="wrap"><h2>Bảng giá thiết bị</h2><div class="tbl-wrap"><table class="tb"><thead><tr><th>Danh mục</th><th>Sản phẩm</th><th>Nguồn điện</th><th>Tặng SIM 12 tháng</th><th>Giá</th><th></th></tr></thead><tbody>{rows}</tbody></table></div><p class="swipe">← Vuốt ngang để xem thêm →</p></div></section>
<section class="band"><div class="wrap" style="display:grid;gap:40px;grid-template-columns:minmax(0,1fr)"><div><h2>Phí duy trì từ năm thứ hai</h2>{renew}</div><div><h2>Báo giá doanh nghiệp theo số lượng xe</h2><div class="tbl-wrap"><table class="tb" style="min-width:560px"><thead><tr><th>Số lượng</th><th>Giá</th><th>Dịch vụ</th></tr></thead><tbody>{vol}</tbody></table></div></div></div></section>
<section class="band navy" id="bao-gia"><div class="wrap lead-wrap"><div class="lead-info"><h2>Nhận báo giá cho đội xe</h2><p>Gửi số lượng và loại xe, Viettech gửi báo giá chi tiết trong ngày làm việc.</p><a class="hotline" href="{tel()}" data-ev="click_call">{ic("phone")} {S["hotline"]}</a></div>{biz_form()}</div></section>'''
    page("bang-gia", "Bảng giá định vị, giám sát hành trình 2026 | Viettech", "Bảng giá thiết bị định vị ô tô, xe máy, GSHT hợp chuẩn, gói cho thuê xe và doanh nghiệp. Phí duy trì minh bạch.", body, "bang-gia", [crumb_ld([(None, "Bảng giá")])])

def biz_form():
    extra = '''<div class="frow"><div class="fld"><label for="dn-cty">Tên công ty</label><input id="dn-cty" name="cong_ty" autocomplete="organization"></div><div class="fld"><label for="dn-mst">Mã số thuế</label><input id="dn-mst" name="ma_so_thue" inputmode="numeric"></div></div>
<div class="frow"><div class="fld"><label for="dn-email">Email nhận báo giá</label><input id="dn-email" name="email" type="email" autocomplete="email"></div><div class="fld"><label for="dn-tg">Thời gian cần triển khai</label><select id="dn-tg" name="thoi_gian"><option>Trong tuần này</option><option>Trong tháng này</option><option>Đang tìm hiểu</option></select></div></div>'''
    return lead_form("Yêu cầu báo giá doanh nghiệp", "Thông tin có dấu * là bắt buộc.", "doanh-nghiep", extra)

def compare():
    opts = "".join(f'<option value="{p["id"]}">{p["model"]} – {vnd(p["price"])}</option>' for p in P)
    sels = "".join(f'<select data-cmp-sel="{i}" aria-label="Sản phẩm {i+1}"><option value="">+ Chọn sản phẩm {i+1}</option>{opts}</select>' for i in range(4))
    body = phead([(None, "So sánh thiết bị")], "So sánh thiết bị", "Chọn tối đa 4 sản phẩm để so sánh cách lắp, nguồn điện, kết nối và giá.") + f'''
<section class="band" style="padding-top:24px"><div class="wrap"><div class="cmp-pick">{sels}</div><div id="cmpOut">{cmp_table(CMP4)}</div>
<p style="margin-top:20px">Vẫn phân vân? <a href="{L('chon-thiet-bi')}"><b>Làm quiz chọn thiết bị trong 30 giây →</b></a></p></div></section>''' + lead_band()
    page("so-sanh", "So sánh thiết bị định vị, giám sát hành trình | Viettech", "So sánh nhanh các dòng định vị có dây, OBD, không dây và giám sát hành trình hợp chuẩn của Viettech.", body, "so-sanh")

def quiz():
    body = phead([(None, "Tư vấn chọn thiết bị")], "Chọn thiết bị trong 30 giây", "Trả lời 4 câu hỏi, Viettech gợi ý thiết bị phù hợp nhất với xe, nhu cầu và ngân sách của anh/chị.") + f'''
<section class="band" style="padding-top:24px"><div class="wrap"><div class="quiz-box" id="quiz"><div class="progress"><i id="qBar"></i></div><div id="qBody"></div></div></div></section>'''
    page("chon-thiet-bi", "Tư vấn chọn thiết bị định vị phù hợp | Viettech", "Quiz 4 câu hỏi giúp chọn đúng thiết bị định vị cho xe máy, ô tô, xe cho thuê hay xe kinh doanh vận tải.", body)

def solutions():
    secs = [("ca-nhan", "family", "Gia đình & xe cá nhân", ["Lo mất xe máy, ô tô khi đỗ qua đêm", "Muốn biết người thân đang ở đâu khi đi xa", "Cần xem lại hành trình khi có tranh chấp"], ["vt02s-pro", "r56l", "s09a-xm"]),
            ("cho-thue", "rental", "Cho thuê xe tự lái", ["Khách đi quá khu vực thỏa thuận", "Xe bị mang đi cầm cố, mất liên lạc với khách", "Khó kiểm soát quãng đường thực tế"], ["vt02s-pro", "a9-mini", "vt03d"]),
            ("doanh-nghiep", "fleet", "Doanh nghiệp vận tải & đội xe", ["Bắt buộc có thiết bị hợp chuẩn để làm phù hiệu", "Quản lý nhiều xe, nhiều lái xe", "Cần báo cáo tốc độ, thời gian lái"], ["dv4g", "xt35", "nasia-v5"]),
            ("dai-ly", "dealer", "Đại lý, gara, thợ lắp", ["Cần nguồn hàng ổn định, giá sỉ tốt", "Cần hỗ trợ kỹ thuật khi lắp cho khách", "Muốn tăng thêm dịch vụ cho gara"], [])]
    html_ = ""
    for i, (a, k, t, pains, ids) in enumerate(secs):
        cls = "band ice" if i % 2 else "band"
        pp = "".join(f'<li>{ic("bell")}<span>{x}</span></li>' for x in pains)
        prods = f'<div class="grid g4" style="margin-top:24px">{"".join(card(PROD[x]) for x in have(ids))}</div>' if ids else f'<a class="btn btn-hot" href="{L("dai-ly")}" style="margin-top:20px">Xem chính sách đại lý</a>'
        html_ += f'''<section class="{cls}" id="{a}" style="scroll-margin-top:80px"><div class="wrap"><div class="split"><div><h2>{t}</h2><p class="mute">Những vấn đề thường gặp:</p><ul class="ticks one">{pp}</ul></div><figure class="photo">{img((S.get("solution_images") or {}).get(a), t)}</figure></div>{prods}</div></section>'''
    body = phead([(None, "Giải pháp")], "Giải pháp theo nhu cầu", "Mỗi nhóm khách hàng dùng định vị cho một mục đích khác nhau. Chọn nhóm của anh/chị để xem cấu hình phù hợp.") + html_ + lead_band()
    page("giai-phap", "Giải pháp định vị cho cá nhân, cho thuê xe, doanh nghiệp | Viettech", "Giải pháp định vị và giám sát hành trình cho gia đình, dịch vụ cho thuê xe tự lái, doanh nghiệp vận tải và đại lý.", body, "giai-phap")

def faq_page():
    body = phead([(None, "Câu hỏi thường gặp")], "Câu hỏi thường gặp", "Những thắc mắc phổ biến khi mua và sử dụng thiết bị định vị, giám sát hành trình.") + f'<section class="band" style="padding-top:24px"><div class="wrap faq"><div><h2>Vẫn cần hỗ trợ?</h2><p>Gọi <a href="{tel()}"><b>{S["hotline"]}</b></a> hoặc nhắn Zalo, kỹ thuật viên trả lời trong giờ làm việc.</p><a class="btn btn-hot" href="{S["zalo"]}" target="_blank" rel="noopener" data-ev="click_zalo">Chat Zalo</a></div><div>{faq_html(FAQ)}</div></div></section>'
    page("hoi-dap", "Câu hỏi thường gặp về định vị xe | Viettech", "Giải đáp: có cần SIM không, phí năm sau, lắp có ảnh hưởng bảo hành, pin dùng bao lâu, xe kinh doanh có bắt buộc GSHT.", body, schema=[faq_ld(FAQ)])

def about():
    body = phead([(None, "Giới thiệu")], "Về Định Vị Toàn Cầu Viettech", f"{S['company']} (MST {S['mst']}) cung cấp thiết bị định vị, giám sát hành trình và camera hành trình cho cá nhân và doanh nghiệp, với văn phòng tại Hà Nội và TP.HCM.") + f'''
<section class="band" style="padding-top:24px"><div class="wrap split"><div class="prose"><h2>Chúng tôi làm gì</h2><p>Viettech giúp chủ xe luôn biết xe của mình đang ở đâu. Chúng tôi chọn lọc thiết bị định vị 4G, giám sát hành trình hợp chuẩn và camera hành trình, rồi lắp đặt, cài đặt ứng dụng và hỗ trợ trong suốt quá trình sử dụng.</p>
<h2>Cam kết</h2><ul class="ticks" style="grid-template-columns:1fr"><li>{ic("checkc")}<span><b>Tư vấn đúng nhu cầu:</b> không bán thiết bị khách không cần.</span></li><li>{ic("checkc")}<span><b>Giá minh bạch:</b> báo rõ giá thiết bị và phí duy trì năm sau.</span></li><li>{ic("checkc")}<span><b>Lắp đặt cẩn thận:</b> gọn gàng, đúng kỹ thuật, không ảnh hưởng xe.</span></li><li>{ic("checkc")}<span><b>Hỗ trợ lâu dài:</b> qua hotline, Zalo, tận nơi khi cần.</span></li></ul></div>
<figure class="photo">{img((S.get("install_photos") or [{}])[1].get("img") if len(S.get("install_photos") or [])>1 else "", "Kỹ thuật viên Viettech lắp đặt thiết bị định vị")}</figure></div></section>
<section class="band ice"><div class="wrap"><h2>Văn phòng</h2>{offices()}</div></section>''' + lead_band()
    page("gioi-thieu-viettech", "Giới thiệu Định Vị Toàn Cầu Viettech", f"{S['company']}: thiết bị định vị, giám sát hành trình, camera hành trình. Văn phòng Hà Nội và TP.HCM.", body, schema=[ORG_LD])

def offices():
    def m(q):
        return "https://www.google.com/maps/search/?api=1&query=" + q.replace(" ", "+")
    return f'''<div class="contact-grid"><div class="cc"><h3>{ic("pin")} Hà Nội</h3><p>{S["addr_hn"]}</p><p>{S["addr_hn2"]}</p><p>Hotline: <a href="{tel()}"><b>{S["hotline"]}</b></a></p><p>{S["hours"]}</p><a class="btn btn-line btn-sm" href="{m(S["addr_hn"])}" target="_blank" rel="noopener">Chỉ đường</a></div>
<div class="cc"><h3>{ic("pin")} TP. Hồ Chí Minh</h3><p>{S["addr_hcm"]}</p><p>Hotline: <a href="{tel()}"><b>{S["hotline"]}</b></a></p><p>{S["hours"]}</p><a class="btn btn-line btn-sm" href="{m(S["addr_hcm"])}" target="_blank" rel="noopener">Chỉ đường</a></div></div>'''

def contact():
    body = phead([(None, "Liên hệ")], "Liên hệ Viettech", f"Gọi <a href='{tel()}' data-ev='click_call'><b>{S['hotline']}</b></a>, nhắn Zalo hoặc để lại thông tin, Viettech sẽ liên hệ lại.") + f'''
<section class="band" style="padding-top:24px"><div class="wrap" style="display:grid;gap:40px;grid-template-columns:minmax(0,1fr)">{offices()}
<div class="lead-wrap" id="form" style="scroll-margin-top:90px"><div><h2>Gửi yêu cầu tư vấn / báo giá</h2><p>Điền thông tin, kỹ thuật viên gọi lại trong giờ làm việc. Cần gấp, gọi ngay hotline.</p>
<div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-hot" href="{tel()}" data-ev="click_call">{ic("phone")} {S["hotline"]}</a><a class="btn btn-line" href="{S["zalo"]}" target="_blank" rel="noopener" data-ev="click_zalo">Chat Zalo</a><a class="btn btn-line" href="{S["messenger"]}" target="_blank" rel="noopener" data-ev="click_messenger">Messenger</a></div></div>
<div style="border:1px solid var(--line);border-radius:24px">{lead_form("Gửi yêu cầu", "Thông tin có dấu * là bắt buộc.", "lien-he")}</div></div></div></section>'''
    page("lien-he", f"Liên hệ Định Vị Toàn Cầu Viettech | Hotline {S['hotline']}", f"Liên hệ Viettech: hotline {S['hotline']}, Zalo, văn phòng Hà Nội và TP.HCM. Tư vấn, báo giá định vị và giám sát hành trình.", body, "lien-he")

def dealer():
    tiers = "".join(f"<tr><th>{a}</th><td>{b}</td><td>{c}</td><td>{d}</td></tr>" for a, b, c, d in [("Cộng tác viên", "Từ 1 thiết bị", "Hoa hồng theo đơn", "Tài liệu bán hàng"), ("Đại lý", "Từ 10 thiết bị/tháng", "Chiết khấu theo bậc", "Hỗ trợ kỹ thuật, tài khoản quản lý khách"), ("Đại lý cấp 1", "Từ 50 thiết bị/tháng", "Chiết khấu cao nhất", "Đào tạo lắp đặt, ưu tiên hàng mới")])
    extra = '''<div class="frow"><div class="fld"><label for="dl-ch">Tên cửa hàng / gara</label><input id="dl-ch" name="cua_hang"></div><div class="fld"><label for="dl-sl">Sản lượng dự kiến / tháng</label><select id="dl-sl" name="san_luong"><option>Dưới 10</option><option>10 – 50</option><option>Trên 50</option></select></div></div>'''
    body = phead([(None, "Đại lý & hợp tác")], "Trở thành đại lý Viettech", "Dành cho gara, cửa hàng phụ kiện, thợ lắp đặt muốn kinh doanh thiết bị định vị và giám sát hành trình.") + f'''
<section class="band" style="padding-top:24px"><div class="wrap"><h2>Chính sách theo cấp</h2><div class="tbl-wrap"><table class="tb"><thead><tr><th>Cấp</th><th>Điều kiện</th><th>Quyền lợi giá</th><th>Hỗ trợ</th></tr></thead><tbody>{tiers}</tbody></table></div>
<p style="color:var(--mute);font-size:14px;margin-top:10px">Mức chiết khấu cụ thể được gửi sau khi đăng ký.</p></div></section>
<section class="band navy"><div class="wrap lead-wrap"><div class="lead-info"><h2>Đăng ký làm đại lý</h2><p>Viettech liên hệ trong 1 ngày làm việc để gửi bảng giá sỉ và chính sách.</p><a class="hotline" href="{tel()}">{ic("phone")} {S["hotline"]}</a></div>{lead_form("Đăng ký đại lý", "Thông tin có dấu * là bắt buộc.", "dai-ly", extra)}</div></section>'''
    page("dai-ly", "Chính sách đại lý định vị, giám sát hành trình | Viettech", "Đăng ký đại lý, cộng tác viên Viettech: chiết khấu theo cấp, hỗ trợ kỹ thuật, đào tạo lắp đặt.", body)

def policy():
    secs = [("van-chuyen", "Chính sách vận chuyển", ["Giao hàng toàn quốc. Nội thành Hà Nội và TP.HCM có thể giao nhanh trong ngày.", "Phí vận chuyển và thời gian giao được báo khi xác nhận đơn hàng."]),
            ("mua-hang", "Hướng dẫn mua hàng", ["Cách 1: Thêm sản phẩm vào giỏ và gửi đơn trên website.", f"Cách 2: Gọi hotline {S['hotline']} hoặc nhắn Zalo.", "Viettech gọi xác nhận đơn, hẹn lịch lắp đặt hoặc giao hàng."]),
            ("doi-tra", "Chính sách đổi trả", ["Sản phẩm lỗi do nhà sản xuất được đổi theo chính sách của từng sản phẩm.", "Vui lòng giữ nguyên hộp, phụ kiện và hóa đơn khi đổi trả."]),
            ("bao-hanh", "Chính sách bảo hành", ["Thời hạn bảo hành theo từng sản phẩm, ghi trên phiếu bảo hành.", "Hỗ trợ kỹ thuật qua hotline, Zalo trong suốt quá trình sử dụng."]),
            ("bao-mat", "Chính sách bảo mật", ["Thông tin khách hàng (họ tên, số điện thoại, địa chỉ) chỉ dùng để tư vấn, giao hàng, lắp đặt và chăm sóc khách hàng.", "Viettech không bán hoặc chia sẻ thông tin cho bên thứ ba, trừ khi pháp luật yêu cầu.", "Khách hàng có thể yêu cầu xem, sửa hoặc xóa thông tin bằng cách liên hệ hotline."]),
            ("thanh-toan", "Hình thức thanh toán", ["Thanh toán khi nhận hàng (COD).", "Chuyển khoản ngân hàng theo thông tin Viettech gửi khi xác nhận đơn."])]
    html_ = "".join(f'<h2 id="{a}" style="scroll-margin-top:90px">{t}</h2><ul>{"".join(f"<li>{x}</li>" for x in xs)}</ul>' for a, t, xs in secs)
    body = phead([(None, "Chính sách")], "Chính sách &amp; hướng dẫn", "Vận chuyển, mua hàng, đổi trả, bảo hành, bảo mật và thanh toán.") + f'<section class="band" style="padding-top:24px"><div class="wrap prose">{html_}</div></section>'
    page("chinh-sach", "Chính sách mua hàng, bảo hành, bảo mật | Viettech", "Chính sách vận chuyển, đổi trả, bảo hành, bảo mật thông tin và hình thức thanh toán tại Viettech.", body)

def cart_page():
    extra = '<div class="fld"><label for="dh-dc">Địa chỉ nhận hàng / lắp đặt <i>*</i></label><input id="dh-dc" name="dia_chi" required autocomplete="street-address"><span class="er">Vui lòng nhập địa chỉ</span></div>'
    form = f'''<form class="form" data-lead="don-hang" novalidate style="box-shadow:var(--sh);border:1px solid var(--line)"><h3>Thông tin đặt hàng</h3><p class="sub">Viettech gọi xác nhận đơn và hẹn lịch giao, lắp đặt.</p>
<div class="fld"><label for="dh-ten">Họ và tên <i>*</i></label><input id="dh-ten" name="ho_ten" required autocomplete="name"><span class="er">Vui lòng nhập họ tên</span></div>
<div class="fld"><label for="dh-sdt">Số điện thoại <i>*</i></label><input id="dh-sdt" name="so_dien_thoai" type="tel" required data-phone autocomplete="tel"><span class="er">Số điện thoại chưa đúng</span></div>{extra}
<div class="fld"><label for="dh-tt">Thanh toán</label><select id="dh-tt" name="thanh_toan"><option>Thanh toán khi nhận hàng (COD)</option><option>Chuyển khoản</option></select></div>
<div class="fld"><label for="dh-gc">Ghi chú</label><textarea id="dh-gc" name="ghi_chu" placeholder="Loại xe, thời gian thuận tiện lắp đặt…"></textarea></div><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<label class="agree"><input type="checkbox" name="dong_y" required checked><span>Tôi đồng ý với <a href="{L('chinh-sach')}#bao-mat">chính sách bảo mật</a>.</span></label><button class="btn btn-hot" type="submit">Đặt hàng</button><div class="form-msg" hidden></div></form>'''
    body = phead([(None, "Giỏ hàng")], "Giỏ hàng", "Kiểm tra sản phẩm và gửi đơn, Viettech sẽ gọi xác nhận.") + f'''
<section class="band" style="padding-top:24px"><div class="wrap cart"><div><div class="cart-items" id="cartItems"></div><div id="cartSum" style="margin-top:16px"></div></div>{form}</div></section>'''
    page("gio-hang", "Giỏ hàng | Viettech", "Giỏ hàng Viettech.", body, noindex=True)

def nf():
    body = f'''<section class="band"><div class="wrap" style="text-align:center;max-width:640px"><h1 style="margin-top:24px">Không tìm thấy trang</h1><p>Trang anh/chị tìm có thể đã đổi địa chỉ. Xem sản phẩm hoặc gọi hotline để được hỗ trợ.</p>
<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn btn-hot" href="{L('san-pham')}">Xem sản phẩm</a><a class="btn btn-line" href="{tel()}">Gọi {S['hotline']}</a></div></div></section>'''
    page("404", "Không tìm thấy trang | Viettech", "Trang không tồn tại.", body, noindex=True)

def assets():
    ad = os.path.join(OUT, "assets")
    os.makedirs(ad, exist_ok=True)
    for f in ("style.css", "app.js", "config.js"):
        shutil.copy(os.path.join(HERE, "assets", f), ad)
    data = [{"id": p["id"], "name": p["name"], "model": p["model"], "price": p["price"], "url": L(p["slug"]), "cats": p["cats"], "kind": p["kind"], "use": p["use"], "conn": p["conn"], "power": p["power"], "gsht": p["gsht"], "gift": p["gift"], "img": pimg(p)} for p in P]
    links = {"cart": L("gio-hang"), "products": L("san-pham"), "compare": L("so-sanh"), "zalo": S["zalo"], "tel": S["tel"], "hotline": S["hotline"]}
    with open(os.path.join(ad, "data.js"), "w", encoding="utf-8") as f:
        f.write("window.VT_PRODUCTS=" + json.dumps(data, ensure_ascii=False) + ";window.VT_LINKS=" + json.dumps(links, ensure_ascii=False) + ";")
    with open(os.path.join(ad, "favicon.svg"), "w", encoding="utf-8") as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg"' + logo_mark()[4:])
    up = os.path.join(HERE, "content", "uploads")
    if os.path.isdir(up):
        shutil.copytree(up, os.path.join(OUT, "uploads"), dirs_exist_ok=True)
    adm = os.path.join(HERE, "admin")
    if os.path.isdir(adm) and MODE == "dist":
        shutil.copytree(adm, os.path.join(OUT, "admin"), dirs_exist_ok=True)
    qt = os.path.join(HERE, "quan-tri")
    if os.path.isdir(qt) and MODE == "dist":
        shutil.copytree(qt, os.path.join(OUT, "quan-tri"), dirs_exist_ok=True)
    if MODE == "dist":
        os.makedirs(os.path.join(OUT, "_qt"), exist_ok=True)
        info = {"sha": os.environ.get("CF_PAGES_COMMIT_SHA", ""), "branch": os.environ.get("CF_PAGES_BRANCH", ""), "url": os.environ.get("CF_PAGES_URL", ""), "built": int(time.time()), "products": len(P), "posts": len(POSTS)}
        with open(os.path.join(OUT, "_qt", "build.json"), "w", encoding="utf-8") as f:
            json.dump(info, f)
    og = os.path.join(HERE, "assets", "og.png")
    if os.path.exists(og):
        shutil.copy(og, ad)

LASTMOD = {p["slug"]: str(p["updated"])[:10] for p in P if p.get("updated")}

def seo_files():
    urls = [""] + ["san-pham", "giai-phap", "bang-gia", "so-sanh", "chon-thiet-bi", "tin-tuc", "hoi-dap", "gioi-thieu-viettech", "lien-he", "dai-ly", "chinh-sach"] + [c["slug"] for c in CATS] + [p["slug"] for p in P] + [p["slug"] for p in POSTS]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{S['domain']}{'/' + u if u else '/'}</loc><lastmod>{LASTMOD.get(u, '2026-12-04')}</lastmod></url>\n" for u in urls) + "</urlset>\n"
    open(os.path.join(OUT, "sitemap.xml"), "w").write(sm)
    open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nDisallow: /gio-hang\nDisallow: /admin\nDisallow: /quan-tri\nSitemap: {S['domain']}/sitemap.xml\n")
    # Chuyển hướng cụ thể (Admin + bảng đường dẫn web cũ trong content/redirects.json) đặt trước, quy tắc chung đặt sau
    red = ""
    if REDIRECTS:
        red += "# Chuyển hướng từ content/redirects.json (Viettech Admin, đường dẫn web cũ)\n"
        seen = set()
        for x in REDIRECTS:
            f, t = str(x["from"]), str(x["to"])
            if not f.startswith("/") or " " in f + t:
                continue
            for v in ([f] if f == "/" or f.endswith(("/", "*")) or "." in f.rsplit("/", 1)[-1] else [f, f + "/"]):
                if v not in seen:
                    seen.add(v); red += f"{v} {t} {x.get('code', 301)}\n"
    red += """# Chuyển hướng chung cho địa chỉ web cũ (OpenCart/Zozo và WordPress)
/information/contact /lien-he 301
/danh-muc-san-pham /san-pham 301
/account/* /lien-he 301
/index.php / 301
/tin-tuc/* /tin-tuc 301
/san-pham/* /san-pham 301
/danh-muc/* /san-pham 301
/product/* /san-pham 301
/product-tag/* /san-pham 301
/tag/* /tin-tuc 301
/news/* /tin-tuc 301
/category/* /tin-tuc 301
/wp-content/* / 301
/wp-admin/* / 301
"""
    open(os.path.join(OUT, "_redirects"), "w").write(red)
    open(os.path.join(OUT, "_headers"), "w").write("/assets/*\n  Cache-Control: public, max-age=86400\n/uploads/*\n  Cache-Control: public, max-age=604800\n/admin/*\n  Cache-Control: no-cache\n  X-Robots-Tag: noindex\n/quan-tri/*\n  Cache-Control: no-cache\n  X-Robots-Tag: noindex\n  X-Frame-Options: SAMEORIGIN\n/_qt/*\n  Cache-Control: no-store\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n")

if __name__ == "__main__":
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    assets()
    home(); products_all(); solutions(); pricing(); compare(); quiz(); news(); faq_page(); about(); contact(); dealer(); policy(); cart_page(); nf()
    for c in CATS: category(c)
    for p in P: product(p)
    for p in POSTS: article(p)
    if MODE == "dist":
        seo_files()
    else:
        shutil.copy(os.path.join(OUT, "index.html"), os.path.join(OUT, "trang-chu.html"))
    print("OK", MODE, len([f for f in os.listdir(OUT) if f.endswith(".html")]), "trang")
