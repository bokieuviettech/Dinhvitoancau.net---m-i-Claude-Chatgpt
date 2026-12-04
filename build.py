# -*- coding: utf-8 -*-
"""Sinh website tĩnh dinhvitoancau.net.
   python3 build.py            -> dist/     (bản chạy thật, link dạng /slug, đưa lên Cloudflare Pages)
   python3 build.py preview    -> preview/  (bản xem trước, link dạng slug.html, mở trực tiếp file)
"""
import json, os, re, shutil, sys, html
from data import SITE, CATS, P, FAQ, POSTS, GIFT
from art import ic, logo_mark, device, hero_scene, mini_map, app_phone, scene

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
VER = hashlib.md5(str(time.time()).encode()).hexdigest()[:8]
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

def pic(p, label=True):
    if p.get("image"):
        return f'<img src="{E(U(p["image"]))}" alt="{E(p["name"])}" loading="lazy" style="width:100%;height:100%;object-fit:contain">'
    return device(p["kind"], p["model"].split(" (")[0] if label else "")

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

# ---------------- layout ----------------
def head(title, desc, slug, schema=None, noindex=False):
    can = S["domain"] + ("" if slug == "" else "/" + slug)
    ld = "".join(f'<script type="application/ld+json">{json.dumps(s, ensure_ascii=False)}</script>' for s in (schema or []))
    return f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="claude:viewport-fit-sides" content="cover">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{can}">
<meta name="robots" content="{'noindex,follow' if noindex else 'index,follow'}"><meta name="theme-color" content="#0A6CFF">
<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN"><meta property="og:site_name" content="{S['brand']}">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{can}"><meta property="og:image" content="{S['domain']}/assets/og.png">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{S['domain']}/assets/og.png">
<link rel="icon" href="{A('favicon.svg')}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{A('style.css')}">{ld}
<script>window.dataLayer=window.dataLayer||[];</script></head>'''

def mega():
    items = "".join(f'<a class="mi" href="{L(c["slug"])}"><span class="ic">{ic(c["icon"])}</span><span><b>{c["name"]}</b><small>{E(c["desc"][:62])}…</small></span></a>' for c in CATS[:8])
    return f'''<div class="mega">{items}<div class="quiz" style="grid-column:3;grid-row:1/span 4"><div><b>Chưa biết chọn loại nào?</b><p style="margin:.5em 0 0;font-size:14px">Trả lời 4 câu hỏi, Viettech gợi ý thiết bị hợp nhu cầu và ngân sách.</p></div><a href="{L('chon-thiet-bi')}">Làm quiz 30 giây →</a></div></div>'''

NAV = [("san-pham", "Sản phẩm"), ("giai-phap", "Giải pháp"), ("bang-gia", "Bảng giá"), ("so-sanh", "So sánh"), ("tin-tuc", "Tin tức"), ("lien-he", "Liên hệ")]

def header(active=""):
    nav = ""
    for slug, name in NAV:
        on = ' class="on"' if slug == active else ""
        if slug == "san-pham":
            nav += f'<li><a href="{L(slug)}"{on}>{name} <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg></a>{mega()}</li>'
        else:
            nav += f'<li><a href="{L(slug)}"{on}>{name}</a></li>'
    drawer = "".join(f'<a class="dl" href="{L(c["slug"])}"><span class="ic">{ic(c["icon"])}</span>{c["name"]}</a>' for c in CATS)
    drawer2 = "".join(f'<a class="dl" href="{L(s)}">{n}</a>' for s, n in [("giai-phap", "Giải pháp theo ngành"), ("bang-gia", "Bảng giá & gói dịch vụ"), ("so-sanh", "So sánh thiết bị"), ("chon-thiet-bi", "Tư vấn chọn thiết bị (quiz)"), ("hoi-dap", "Câu hỏi thường gặp"), ("tin-tuc", "Tin tức"), ("dai-ly", "Đại lý & hợp tác"), ("gioi-thieu-viettech", "Giới thiệu"), ("lien-he", "Liên hệ")])
    return f'''<body><a href="#main" style="position:absolute;left:-9999px">Bỏ qua menu</a>
<div class="topbar"><div class="wrap"><div class="tb-left">{"".join(f"<span>{E(t)}</span>" for t in (S.get("topbar") or []))}</div><div>Hotline: <a href="{tel()}" data-ev="click_call"><b>{S['hotline']}</b></a></div></div></div>
<header class="hdr" id="hdr"><div class="wrap"><a class="logo" href="{L('')}" aria-label="{S['brand']} – Trang chủ">{logo_mark()}<span><b>ĐỊNH VỊ TOÀN CẦU</b><small>VIETTECH · GPS 4G</small></span></a>
<nav aria-label="Menu chính"><ul class="nav">{nav}</ul></nav>
<div class="hdr-cta"><a class="cart-btn" href="{L('gio-hang')}" aria-label="Giỏ hàng">{ic('cart')}<em data-cart-count></em></a><a class="btn btn-hot btn-sm" href="{tel()}" data-ev="click_call">{ic('phone')} {S['hotline']}</a><button class="burger" aria-label="Mở menu" data-open-drawer>{ic('menu')}</button></div></div></header>
<div class="drawer" id="drawer" aria-hidden="true"><div class="panel" role="dialog" aria-label="Menu"><button class="x" data-close-drawer aria-label="Đóng">×</button>
<a class="dl" href="{L('')}"><span class="ic">{ic('home')}</span>Trang chủ</a><h4>Sản phẩm</h4>{drawer}<h4>Thông tin</h4>{drawer2}
<div class="hot"><a class="btn btn-hot" style="width:100%" href="{tel()}" data-ev="click_call">{ic('phone')} Gọi {S['hotline']}</a></div></div></div>
<main id="main">'''

def footer():
    cats = "".join(f'<li><a href="{L(c["slug"])}">{c["name"]}</a></li>' for c in CATS)
    pol = "".join(f'<li><a href="{L("chinh-sach")}#{a}">{n}</a></li>' for a, n in [("van-chuyen", "Chính sách vận chuyển"), ("mua-hang", "Hướng dẫn mua hàng"), ("doi-tra", "Chính sách đổi trả"), ("bao-hanh", "Chính sách bảo hành"), ("bao-mat", "Chính sách bảo mật"), ("thanh-toan", "Hình thức thanh toán")])
    return f'''</main>
<footer class="ftr"><div class="wrap"><div class="cols">
<div><a class="logo" href="{L('')}">{logo_mark()}<span><b>ĐỊNH VỊ TOÀN CẦU</b><small>VIETTECH · GPS 4G</small></span></a>
<p style="margin-top:14px">Thiết bị định vị ô tô, xe máy 4G, định vị không dây, giám sát hành trình hợp chuẩn và camera hành trình. Lắp đặt tận nơi, hỗ trợ suốt quá trình sử dụng.</p>
<div class="social"><a href="{S['facebook']}" target="_blank" rel="noopener" aria-label="Facebook">{ic('fb')}</a><a href="{S['zalo']}" target="_blank" rel="noopener" aria-label="Zalo" data-ev="click_zalo" style="font:800 12px Inter">Zalo</a><a href="{S['messenger']}" target="_blank" rel="noopener" aria-label="Messenger" data-ev="click_messenger">{ic('msg')}</a></div>
<span class="bct">{ic('checkc')} Đã đăng ký với Bộ Công Thương</span></div>
<div><h4>Sản phẩm</h4><ul>{cats}</ul></div>
<div><h4>Hỗ trợ khách hàng</h4><ul>{pol}<li><a href="{L('hoi-dap')}">Câu hỏi thường gặp</a></li><li><a href="{L('dai-ly')}">Chính sách đại lý</a></li></ul></div>
<div><h4>Liên hệ</h4><ul><li>Hotline: <a href="{tel()}" data-ev="click_call"><b style="color:#fff">{S['hotline']}</b></a></li><li><b style="color:#fff">Hà Nội:</b> {S['addr_hn']}</li><li><b style="color:#fff">TP.HCM:</b> {S['addr_hcm']}</li><li>Giờ làm việc: {S['hours']}</li></ul></div>
</div><div class="bottom"><span>© 2026 {S['company']} · MST {S['mst']}</span><span><a href="{L('chinh-sach')}#bao-mat">Bảo mật</a> · <a href="{L('lien-he')}">Liên hệ</a></span></div></div></footer>
<div class="fab"><a class="z" href="{S['zalo']}" target="_blank" rel="noopener" aria-label="Chat Zalo" data-ev="click_zalo">Zalo</a><a class="m" href="{S['messenger']}" target="_blank" rel="noopener" aria-label="Messenger" data-ev="click_messenger">{ic('msg')}</a><a class="c" href="{tel()}" aria-label="Gọi hotline" data-ev="click_call">{ic('phone')}</a></div>
<nav class="mbar" aria-label="Liên hệ nhanh"><a class="c" href="{tel()}" data-ev="click_call">{ic('phone')} Gọi ngay</a><a class="z" href="{S['zalo']}" target="_blank" rel="noopener" data-ev="click_zalo">{ic('msg')} Zalo</a><a class="q" href="{L('lien-he')}#form">{ic('doc')} Báo giá</a></nav>
<div class="cmp-bar" id="cmpBar"><span>Đã chọn <b data-cmp-count>0</b>/4 để so sánh</span><button class="clr" data-cmp-clear>Xóa</button><a class="btn btn-hot btn-sm" href="{L('so-sanh')}">So sánh ngay</a></div>
<script src="{A('config.js')}"></script><script src="{A('data.js')}"></script><script src="{A('app.js')}" defer></script>
<script>window.addEventListener('load',function(){{setTimeout(function(){{if(!/^https?:$/.test(location.protocol)||/claude/.test(location.hostname))return;(function(w,d,s,l,i){{w[l].push({{'gtm.start':new Date().getTime(),event:'gtm.js'}});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);}})(window,document,'script','dataLayer','{S['gtm']}');!function(f,b,e,v,n,t,s){{if(f.fbq)return;n=f.fbq=function(){{n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)}};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','{S['pixel']}');fbq('track','PageView');}},2500)}});</script>
</body></html>'''

def page(slug, title, desc, body, active="", schema=None, noindex=False, extra_body_class=""):
    h = head(title, desc, slug, schema, noindex) + header(active)
    if extra_body_class:
        h = h.replace("<body>", f'<body class="{extra_body_class}">', 1)
    out = h + body + footer()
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
    return f'<section class="phead"><div class="wrap">{crumb(items)}<h1>{h1}</h1><p>{lead}</p></div></section>'

# ---------------- components ----------------
def card(p):
    b = ""
    if p["badge"]:
        cls = "new" if p["badge"] == "Mới" else ""
        b = f'<span class="badge {cls}">{p["badge"]}</span>'
    elif pct(p) >= 10:
        b = f'<span class="badge sale">-{pct(p)}%</span>'
    old = f'<s>{vnd(p["old"])}</s>' if p.get("old") else ""
    chips = "".join(f"<li>{c}</li>" for c in p["chips"])
    attrs = f'data-cats="{" ".join(p["cats"])}" data-price="{p["price"]}" data-power="{"pin" if "Pin" in p["power"] or "pin" in p["power"] else ("obd" if "OBD" in p["power"] else "day")}" data-gsht="{1 if p["gsht"] else 0}" data-name="{E(p["name"].lower() + " " + p["model"].lower())}" data-order="{P.index(p)}"'
    return f'''<article class="card reveal" {attrs}>{b}<a class="img" href="{L(p["slug"])}" aria-label="{E(p["name"])}">{pic(p)}</a>
<div class="body"><h3><a href="{L(p["slug"])}">{E(p["name"])}</a></h3><ul class="specs">{chips}</ul><div class="price"><b class="num">{vnd(p["price"])}</b>{old}</div>
<div class="acts"><button class="btn btn-hot btn-sm" data-add="{p["id"]}" data-go="1">Mua ngay</button><button class="icon-btn" data-cmp="{p["id"]}" aria-label="Thêm vào so sánh" title="So sánh">{ic('compare')}</button><a class="icon-btn" href="{S['zalo']}" target="_blank" rel="noopener" aria-label="Hỏi qua Zalo" data-ev="click_zalo" style="font:800 11px Inter;color:#0068FF">Zalo</a></div></div></article>'''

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
<button class="btn btn-hot" type="submit">Gửi yêu cầu – Viettech gọi lại ngay</button><div class="form-msg" hidden></div></form>'''

def lead_band():
    return f'''<section class="band navy" id="tu-van"><div class="wrap lead-wrap"><div class="lead-info"><span class="tag" style="background:rgba(255,255,255,.1);color:#fff"><i></i> Tư vấn miễn phí</span>
<h2>Chưa chắc chọn thiết bị nào? Để Viettech tư vấn</h2><p>Kỹ thuật viên hỏi rõ loại xe, mục đích dùng và ngân sách, rồi đề xuất đúng 1–2 thiết bị phù hợp. Không ép mua.</p>
<a class="hotline" href="{tel()}" data-ev="click_call">{ic('phone')} {S['hotline']}</a>
<ul><li>{ic('checkc')} Gọi lại trong giờ làm việc</li><li>{ic('checkc')} Báo giá rõ ràng, gồm cả phí năm sau</li><li>{ic('checkc')} Lắp tận nơi tại Hà Nội và TP.HCM</li><li>{ic('checkc')} Hỗ trợ khách tỉnh qua video, Zalo</li></ul></div>
{lead_form()}</div></section>'''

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
    th = "".join(f'<th class="{"hl" if i == 0 else ""}"><a href="{L(p["slug"])}" style="color:#fff">{p["model"]}</a></th>' for i, p in enumerate(ps))
    body = "".join(f"<tr><th>{n}</th>" + "".join(f'<td class="{"hl" if i == 0 else ""}">{f(p)}</td>' for i, p in enumerate(ps)) + "</tr>" for n, f in rows)
    body += "<tr><th></th>" + "".join(f'<td><button class="btn btn-hot btn-sm" data-add="{p["id"]}" data-go="1">Mua ngay</button></td>' for p in ps) + "</tr>"
    return f'<div class="tbl-wrap"><table class="tb"><thead><tr><th>Tiêu chí</th>{th}</tr></thead><tbody>{body}</tbody></table></div><p class="swipe">← Vuốt ngang để xem thêm →</p>'

# ---------------- pages ----------------
def home():
    needs = [("xemay", "Xe máy", "Chống trộm, nhỏ gọn, lắp giấu kín"), ("oto", "Ô tô cá nhân", "Định vị, lịch sử hành trình, cảnh báo"),
             ("khongday", "Không dây, giấu kín", "Dùng pin, không đấu điện xe"), ("gsht", "Xe kinh doanh vận tải", "Hợp chuẩn, làm phù hiệu"),
             ("camera", "Camera hành trình", "Ghi hình, cảnh báo giao thông"), ("phukien", "Phụ kiện ô tô", "Màn hình, cảm biến, đồ chơi xe")]
    def cat_from(cid):
        ps = [p["price"] for p in P if cid in p["cats"] and (cid != "gsht" or p["gsht"])]
        return f'Từ {vnd(min(ps))}' if ps else "Liên hệ báo giá"
    needs = [n for n in needs if n[0] in CAT]
    need_html = "".join(f'<a class="need reveal" href="{L(CAT[c]["slug"])}"><span class="ic">{ic(CAT[c]["icon"])}</span><span><h3>{t}</h3><p>{d}</p><span class="from">{cat_from(c)}</span></span></a>' for c, t, d in needs)
    tabs = [("best", "Bán chạy"), ("oto", "Ô tô"), ("xemay", "Xe máy"), ("khongday", "Không dây"), ("gsht", "Giám sát hành trình"), ("camera", "Camera")]
    tab_btn = "".join(f'<button role="tab" aria-selected="{"true" if i == 0 else "false"}" data-tab="{k}">{n}</button>' for i, (k, n) in enumerate(tabs))
    best = [p["id"] for p in P if p.get("best")][:8] or [p["id"] for p in P[:8]]
    cards = "".join(card(p).replace('class="card reveal"', f'class="card reveal" data-best="{1 if p["id"] in best else 0}"', 1) for p in P)
    why = f'''<div class="bento">
<div class="bx big reveal"><div><span class="ic">{ic('pin')}</span></div><div><h3>Biết xe ở đâu, mọi lúc</h3><p>Vị trí cập nhật liên tục qua mạng 4G, xem trên điện thoại hoặc máy tính. Mở app là thấy xe trên bản đồ.</p></div><div class="mini-map">{mini_map()}</div></div>
<div class="bx reveal"><span class="ic">{ic('history')}</span><div><h3>Lịch sử hành trình</h3><p>Xem lại xe đã đi đường nào, dừng ở đâu, bao lâu.</p></div></div>
<div class="bx reveal"><span class="ic">{ic('bell')}</span><div><h3>Cảnh báo tức thì</h3><p>Báo về điện thoại khi xe có dấu hiệu bất thường.</p></div></div>
<div class="bx dark reveal"><span class="ic">{ic('battery')}</span><div><h3>Có dây hoặc dùng pin</h3><p>Chọn đấu nguồn xe, cắm OBD hoặc không dây giấu kín.</p></div></div>
<div class="bx reveal"><span class="ic">{ic('wrench')}</span><div><h3>Lắp tận nơi</h3><p>Kỹ thuật viên đến nhà tại Hà Nội và TP.HCM.</p></div></div></div>'''
    steps = "".join(f'<div class="step reveal"><div class="dot">{ic(i)}</div><h3>{t}</h3><p>{d}</p></div>' for i, t, d in [
        ("search", "1. Chọn thiết bị", "Gọi hotline, nhắn Zalo hoặc làm quiz để chọn đúng loại."),
        ("wrench", "2. Lắp đặt nhanh", "Kỹ thuật viên lắp tại nhà, hoặc tự cắm với dòng OBD, không dây."),
        ("phone", "3. Kích hoạt ứng dụng", "Cài app trên điện thoại, đăng nhập và xem xe ngay."),
        ("shield", "4. An tâm 24/7", "Theo dõi vị trí, hành trình, nhận cảnh báo mọi lúc.")])
    ticks = "".join(f'<li>{ic("checkc")}<span><b>{a}</b><br>{b}</span></li>' for a, b in [
        ("Bản đồ trực tuyến", "Vị trí, tốc độ, trạng thái máy"), ("Xem lại hành trình", "Theo ngày, theo khung giờ"), ("Quản lý nhiều xe", "Cả đội xe trên một tài khoản"),
        ("Cảnh báo", "Rung, di chuyển bất thường, ra vùng"), ("Báo cáo", "Quãng đường, thời gian chạy, dừng đỗ"), ("Điện thoại & máy tính", "Android, iPhone, trình duyệt web")])
    sols = "".join(f'<a class="sol reveal" href="{L("giai-phap")}#{a}"><div class="art">{scene(k)}</div><div class="t"><h3>{t}</h3><p>{d}</p><span class="more">Xem giải pháp →</span></div></a>' for a, k, t, d in [
        ("ca-nhan", "family", "Gia đình & xe cá nhân", "Chống trộm, biết người thân đang đi đâu, xem lại hành trình khi cần."),
        ("cho-thue", "rental", "Cho thuê xe tự lái", "Theo dõi từng xe, cảnh báo ra khỏi khu vực, chủ động thu hồi xe."),
        ("doanh-nghiep", "fleet", "Doanh nghiệp vận tải", "Thiết bị hợp chuẩn làm phù hiệu, quản lý cả đội xe trên một màn hình.")])
    posts = "".join(post_card(p) for p in POSTS)
    body = f'''
<section class="hero"><div class="wrap"><div><span class="tag"><i></i> Định vị 4G thế hệ mới</span>
<h1>{E(S.get("hero_title","Định vị ô tô, xe máy 4G. Biết xe ở đâu, mọi lúc."))}</h1>
<p class="lead">{E(S.get("hero_lead","").rstrip(". "))}, chỉ từ <b class="num" style="color:var(--orange)">{vnd(minp(lambda p: not p["gsht"] and p["kind"] in ("box","obd","puck"), 1190000))}</b>.</p>
<div class="ctas"><a class="btn btn-hot" href="#tu-van">Nhận tư vấn miễn phí</a><a class="btn btn-line" href="{L('san-pham')}">Xem sản phẩm</a></div>
<ul class="chips"><li>{ic('sim')} Tặng SIM 4G 12 tháng</li><li>{ic('wrench')} Lắp đặt miễn phí HN &amp; HCM</li><li>{ic('headset')} Hỗ trợ kỹ thuật tận tình</li></ul></div>
<div class="scene">{hero_scene()}<div class="float-card fc1"><span class="d" style="background:#E8FAF5;color:#0F766E">{ic('car')}</span><span><b>Xe 30A · Đang di chuyển</b>42 km/h · Nam Từ Liêm</span></div>
<div class="float-card fc2"><span class="d" style="background:#FFEDE0;color:#E8650A">{ic('bell')}</span><span><b>Cảnh báo rung xe</b>02:14 · Đã gửi về điện thoại</span></div></div></div></section>
<section class="trust"><div class="wrap">
<div><span class="ic">{ic('signal')}</span><span><b>Thiết bị 4G</b><small>Sẵn sàng khi tắt sóng 2G</small></span></div>
<div><span class="ic">{ic('map')}</span><span><b>Văn phòng Hà Nội &amp; TP.HCM</b><small>Giao hàng toàn quốc</small></span></div>
<div><span class="ic">{ic('truck')}</span><span><b>Thiết bị GSHT hợp chuẩn</b><small>Cho xe kinh doanh vận tải</small></span></div>
<div><span class="ic">{ic('checkc')}</span><span><b>Đã đăng ký Bộ Công Thương</b><small>Mua sắm minh bạch</small></span></div></div></section>
<section class="band"><div class="wrap"><div class="sec-head"><div><h2>Anh/chị cần định vị cho xe nào?</h2></div><p>Chọn nhanh theo nhu cầu, xem đúng dòng sản phẩm phù hợp.</p></div><div class="needs">{need_html}</div></div></section>
<section class="band ice"><div class="wrap"><div class="sec-head"><div><h2>Sản phẩm nổi bật</h2></div><a class="btn btn-line btn-sm" href="{L('san-pham')}">Xem tất cả sản phẩm →</a></div>
<div class="tabs" role="tablist">{tab_btn}</div><div class="grid" id="homeGrid">{cards}</div></div></section>
<section class="band"><div class="wrap"><div class="sec-head"><div><h2>Vì sao chọn định vị Viettech</h2></div><p>Đủ tính năng cần thiết, dễ dùng, có người hỗ trợ khi cần.</p></div>{why}</div></section>
<section class="band ice"><div class="wrap"><div class="sec-head"><div><h2>Bắt đầu chỉ với 4 bước</h2></div></div><div class="steps">{steps}</div></div></section>
<section class="band"><div class="wrap app-demo"><div class="phone-box">{app_phone()}</div><div><span class="tag"><i></i> Ứng dụng theo dõi</span><h2>Cả đội xe trong lòng bàn tay</h2>
<p>Một tài khoản quản lý từ 1 đến hàng trăm xe. Giao diện tiếng Việt, dễ dùng cho cả người lớn tuổi.</p><ul class="ticks">{ticks}</ul>
<div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-blue" href="#tu-van">Nhận tài khoản dùng thử</a><a class="btn btn-line" href="{S['zalo']}" target="_blank" rel="noopener" data-ev="click_zalo">Hỏi qua Zalo</a></div></div></div></section>
<section class="band ice"><div class="wrap"><div class="sec-head"><div><h2>So sánh nhanh 4 dòng phổ biến</h2></div><a class="btn btn-line btn-sm" href="{L('so-sanh')}">So sánh chi tiết →</a></div>{cmp_table(CMP4)}</div></section>
<section class="band"><div class="wrap"><div class="sec-head"><div><h2>Giải pháp theo nhu cầu</h2></div><p>Mỗi nhóm khách có cách dùng định vị khác nhau. Viettech cấu hình theo đúng nhu cầu.</p></div><div class="sols">{sols}</div></div></section>
<section class="band" style="padding-top:0"><div class="wrap"><div class="legal reveal"><div><h2>Giám sát hành trình hợp chuẩn cho xe kinh doanh vận tải</h2>
<ul><li>{ic('checkc')} Thiết bị hợp chuẩn, dùng để làm phù hiệu xe</li><li>{ic('checkc')} Truyền dữ liệu hành trình theo quy định về hệ thống của cơ quan quản lý</li><li>{ic('checkc')} Hỗ trợ khai báo, thủ tục phù hiệu cho doanh nghiệp</li><li>{ic('checkc')} Báo giá theo số lượng xe, lắp đặt tại bãi xe</li></ul>
<div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-hot" href="{L('lien-he')}#form">Nhận báo giá cho đội xe</a><a class="btn btn-ghost" href="{catl('gsht')}">Xem thiết bị GSHT</a></div></div>
<div class="box"><span>Thiết bị GSHT hợp chuẩn chỉ từ</span><b class="num">{vnd(minp(lambda p: p["gsht"], 1450000))}</b><span>Có giá riêng khi lắp cho nhiều xe.</span></div></div></div></section>
{lead_band()}
<section class="band"><div class="wrap faq"><div><h2>Câu hỏi thường gặp</h2><p>Chưa thấy câu trả lời? Gọi <a href="{tel()}" data-ev="click_call"><b>{S['hotline']}</b></a> hoặc nhắn Zalo.</p><a class="btn btn-line btn-sm" href="{L('hoi-dap')}">Xem tất cả câu hỏi</a></div><div>{faq_html(FAQ[:6])}</div></div></section>
<section class="band ice"><div class="wrap"><div class="sec-head"><div><h2>Kiến thức &amp; kinh nghiệm</h2></div><a class="btn btn-line btn-sm" href="{L('tin-tuc')}">Xem tất cả bài viết →</a></div><div class="news">{posts}</div></div></section>'''
    site_ld = {"@context": "https://schema.org", "@type": "WebSite", "name": S["brand"], "url": S["domain"], "potentialAction": {"@type": "SearchAction", "target": S["domain"] + "/san-pham?q={search_term_string}", "query-input": "required name=search_term_string"}}
    page("", S.get("home_title") or "Thiết bị định vị ô tô, xe máy 4G chính hãng | Viettech",
         S.get("home_desc") or "Định vị ô tô, xe máy 4G, không dây, giám sát hành trình hợp chuẩn.", body,
         schema=[ORG_LD, site_ld, faq_ld(FAQ[:6])])

def filters_html(cat_id=None):
    cat_opts = "" if cat_id else "<h4>Danh mục</h4>" + "".join(f'<label class="ck"><input type="checkbox" name="f_cat" value="{c["id"]}"> {c["name"]}</label>' for c in CATS if any(c["id"] in p["cats"] for p in P))
    return f'''<aside class="filters" id="filters" aria-label="Bộ lọc">{cat_opts}<h4>Nguồn điện</h4>
<label class="ck"><input type="checkbox" name="f_power" value="day"> Có dây (đấu nguồn xe)</label><label class="ck"><input type="checkbox" name="f_power" value="obd"> Cắm cổng OBD</label><label class="ck"><input type="checkbox" name="f_power" value="pin"> Không dây (pin)</label>
<h4>Khoảng giá</h4><label class="ck"><input type="radio" name="f_price" value="0" checked> Tất cả</label><label class="ck"><input type="radio" name="f_price" value="1500000"> Dưới 1,5 triệu</label><label class="ck"><input type="radio" name="f_price" value="2000000"> Dưới 2 triệu</label><label class="ck"><input type="radio" name="f_price" value="-2000000"> Từ 2 triệu trở lên</label>
<h4>Khác</h4><label class="ck"><input type="checkbox" name="f_gsht" value="1"> Hợp chuẩn GSHT</label>
<button class="btn btn-blue btn-sm" style="width:100%;margin-top:16px" data-close-filters>Xem kết quả</button></aside>'''

def listing(ps, cat_id=None):
    cards = "".join(card(p) for p in ps)
    return f'''<div class="listing">{filters_html(cat_id)}<div><div class="list-top"><button class="btn btn-line btn-sm filter-btn" data-open-filters>{ic('filter')} Bộ lọc</button>
<input type="search" id="q" placeholder="Tìm theo tên, mã sản phẩm…" aria-label="Tìm sản phẩm"><span id="count" style="color:var(--mute);font-size:14px"></span>
<select id="sort" aria-label="Sắp xếp"><option value="">Nổi bật</option><option value="asc">Giá tăng dần</option><option value="desc">Giá giảm dần</option></select></div>
<div class="grid" id="listGrid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">{cards}</div><div class="empty" id="empty" hidden>Không có sản phẩm phù hợp bộ lọc. <a href="{tel()}">Gọi {S['hotline']}</a> để được tư vấn.</div></div></div>'''

def products_all():
    body = phead([(None, "Sản phẩm")], "Tất cả sản phẩm", "Định vị ô tô, xe máy, không dây, giám sát hành trình hợp chuẩn và camera hành trình. Lọc theo nhu cầu, so sánh và mua online.") + \
        f'<section class="band" style="padding-top:24px"><div class="wrap">{listing(P)}</div></section>' + lead_band()
    page("san-pham", "Sản phẩm định vị, giám sát hành trình, camera hành trình | Viettech", "Toàn bộ thiết bị định vị ô tô, xe máy 4G, định vị không dây, GSHT hợp chuẩn, camera hành trình. Giá rõ ràng, lắp đặt tận nơi.", body, "san-pham", [crumb_ld([(None, "Sản phẩm")])])

def category(c):
    ps = [p for p in P if c["id"] in p["cats"]]
    items = [("san-pham", "Sản phẩm"), (None, c["name"])]
    if ps:
        main = listing(ps, c["id"])
        cmp_ids = [p["id"] for p in ps][:4]
        cmp = f'<section class="band ice"><div class="wrap"><h2>Bảng so sánh {c["name"].lower()}</h2>{cmp_table(cmp_ids)}</div></section>' if len(cmp_ids) >= 2 else ""
    else:
        main = f'<div class="lead-wrap" style="align-items:center"><div><h2>Báo giá theo từng xe</h2><p>{c["seo"]}</p><ul class="ticks" style="grid-template-columns:1fr">{"".join(f"<li>{ic(chr(99)+chr(104)+chr(101)+chr(99)+chr(107)+chr(99))}<span>{t}</span></li>" for t in ["Tư vấn mẫu phù hợp dòng xe", "Báo giá trọn gói gồm lắp đặt", "Lắp tận nơi tại Hà Nội và TP.HCM"])}</ul><a class="btn btn-hot" href="{tel()}" data-ev="click_call">{ic("phone")} Gọi {S["hotline"]}</a></div>{lead_form("Nhận báo giá " + c["name"].lower(), "Cho Viettech biết dòng xe, chúng tôi báo giá trong ngày.", "bg-" + c["id"])}</div>'
        cmp = ""
    seo = f'<section class="band"><div class="wrap seo-text"><h2>{c["name"]} tại Viettech</h2><p>{c["seo"]}</p><p>Mua tại Viettech, anh/chị được tư vấn đúng nhu cầu, lắp đặt tận nơi tại Hà Nội và TP.HCM, hướng dẫn cài ứng dụng và hỗ trợ kỹ thuật trong suốt quá trình sử dụng. Gọi <a href="{tel()}">{S["hotline"]}</a> hoặc nhắn Zalo để được báo giá nhanh.</p></div></section>' if ps else ""
    body = phead(items, c["name"], c["desc"]) + f'<section class="band" style="padding-top:24px"><div class="wrap">{main}</div></section>' + cmp + seo + (lead_band() if ps else "")
    page(c["slug"], c.get("seo_title") or f'{c["name"]} chính hãng, giá tốt | Viettech', (c.get("seo_desc") or c["desc"])[:155], body, "san-pham", [crumb_ld(items)])

def product(p):
    c0 = CAT[p["cats"][0]]
    items = [(c0["slug"], c0["name"]), (None, p["model"])]
    old = f'<s>{vnd(p["old"])}</s><em>Tiết kiệm {vnd(p["old"] - p["price"])}</em>' if p.get("old") else ""
    gift = f'<div class="gift"><b>Quà tặng và dịch vụ đi kèm</b><ul>{"".join(f"<li>{g}</li>" for g in GIFT)}</ul></div>' if p["gift"] else '<div class="gift"><b>Dịch vụ đi kèm</b><ul><li>Tư vấn, lắp đặt gọn gàng</li><li>Hướng dẫn sử dụng tận nơi</li><li>Hàng chính hãng, đầy đủ hóa đơn</li></ul></div>'
    feats = "".join(f'<li>{ic("checkc")}<span>{f}</span></li>' for f in p["feat"])
    spec_rows = [("Mã sản phẩm", p["model"]), ("Dùng cho", p["use"]), ("Kết nối", p["conn"]), ("Nguồn điện", p["power"]),
                 ("Hợp chuẩn GSHT", "Có" if p["gsht"] else "Không"), ("Quà tặng SIM 4G", "12 tháng" if p["gift"] else "—"), ("Giá bán", vnd(p["price"]))]
    specs = "".join(f"<tr><th>{a}</th><td>{b}</td></tr>" for a, b in spec_rows)
    related = [q for q in P if q["id"] != p["id"] and set(q["cats"]) & set(p["cats"])][:4]
    fit = {"box": [("Chủ xe cá nhân", "Chống trộm, theo dõi xe gia đình"), ("Xe dịch vụ", "Theo dõi lộ trình, quãng đường")],
           "obd": [("Ô tô còn bảo hành", "Không can thiệp điện xe"), ("Người muốn tự lắp", "Cắm vào là dùng")],
           "puck": [("Cho thuê xe tự lái", "Giấu kín, khó phát hiện"), ("Tài sản, hàng hóa", "Không cần nguồn điện")],
           "gsht": [("Doanh nghiệp vận tải", "Làm phù hiệu, đúng quy định"), ("Taxi, xe hợp đồng, xe tải", "Quản lý đội xe")],
           "cam": [("Lái xe hằng ngày", "Bằng chứng khi va chạm"), ("Đi đường dài", "Cảnh báo giao thông")],
           "mirror": [("Muốn cabin gọn", "Thay gương, không thêm thiết bị"), ("Hay đi đường lạ", "Có dẫn đường")]}[p["kind"]]
    fit_html = "".join(f"<div><b>{a}</b>{b}</div>" for a, b in fit)
    pfaq = FAQ[:4] if p["gift"] else [FAQ[5], FAQ[6], FAQ[7]]
    body = f'''<section class="phead" style="padding-bottom:0"><div class="wrap">{crumb(items)}</div></section>
<section style="padding-block:12px 0"><div class="wrap pd"><div class="gallery"><div class="main">{pic(p)}</div>
<div class="thumbs"><div>{pic(p, False)}</div><div>{ic("wrench")}<br>Lắp đặt</div><div>{ic("phone")}<br>Ứng dụng</div><div>{ic("gift")}<br>Quà tặng</div></div>
{"" if p.get("image") else '<p style="font-size:13px;color:var(--mute);margin-top:8px">Hình minh họa. Ảnh thật sản phẩm sẽ được cập nhật.</p>'}</div>
<div class="pd-info"><h1>{E(p["name"])}</h1><div class="pd-meta"><span>Mã: <b>{p["model"]}</b></span><span>Tình trạng: <b style="color:var(--ok)">Còn hàng</b></span></div>
<p>{p["lead"]}</p><div class="pd-price"><b class="num">{vnd(p["price"])}</b>{old}</div>{gift}
<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><span style="font-weight:600;color:var(--navy)">Số lượng</span><div class="qty"><button type="button" data-qty="-1" aria-label="Giảm">−</button><input id="qty" value="1" inputmode="numeric" aria-label="Số lượng"><button type="button" data-qty="1" aria-label="Tăng">+</button></div></div>
<div class="buy"><button class="btn btn-hot" data-add="{p["id"]}" data-go="1" data-useqty>Mua ngay</button><button class="btn btn-line" data-add="{p["id"]}" data-useqty>{ic("cart")} Thêm vào giỏ</button></div>
<div class="sub-acts"><a class="btn btn-blue btn-sm" href="{tel()}" data-ev="click_call">{ic("phone")} Gọi tư vấn {S["hotline"]}</a><a class="btn btn-line btn-sm" href="{S["zalo"]}" target="_blank" rel="noopener" data-ev="click_zalo">Chat Zalo</a><button class="btn btn-line btn-sm" data-cmp="{p["id"]}">{ic("compare")} So sánh</button></div>
<div class="promise"><div>{ic("shield")} Hàng chính hãng</div><div>{ic("wrench")} Lắp tận nơi HN, HCM</div><div>{ic("truckfast")} Giao toàn quốc</div></div></div></div></section>
<nav class="anchors"><div class="wrap"><a href="#tong-quan">Tổng quan</a><a href="#thong-so">Thông số</a><a href="#phu-hop">Phù hợp với ai</a><a href="#hoi-dap">Hỏi đáp</a><a href="#lien-quan">Sản phẩm liên quan</a></div></nav>
<div class="wrap"><section class="pd-sec" id="tong-quan"><h2>Tổng quan {p["model"]}</h2><p>{p["lead"]}</p><ul class="ticks">{feats}</ul></section>
<section class="pd-sec" id="thong-so"><h2>Thông số kỹ thuật</h2><div class="tbl-wrap" style="max-width:760px"><table class="tb" style="min-width:0"><tbody>{specs}</tbody></table></div>
<p style="color:var(--mute);font-size:14px;margin-top:10px">Cần thông số chi tiết (kích thước, pin, chuẩn định vị)? Gọi <a href="{tel()}">{S["hotline"]}</a> hoặc nhắn Zalo để nhận catalog đầy đủ.</p></section>
<section class="pd-sec" id="phu-hop"><h2>Phù hợp với ai?</h2><div class="fit">{fit_html}</div></section>
<section class="pd-sec faq" id="hoi-dap" style="display:block"><h2>Hỏi đáp</h2>{faq_html(pfaq)}</section>
<section class="pd-sec" id="lien-quan"><h2>Sản phẩm liên quan</h2><div class="grid">{"".join(card(q) for q in related)}</div></section></div>
{lead_band()}
<div class="buybar"><div><small style="color:var(--mute)">{p["model"]}</small><br><b class="num">{vnd(p["price"])}</b></div><button class="btn btn-hot" data-add="{p["id"]}" data-go="1">Mua ngay</button></div>'''
    offer = {"@type": "Offer", "price": p["price"], "priceCurrency": "VND", "availability": "https://schema.org/InStock", "url": S["domain"] + "/" + p["slug"], "seller": {"@type": "Organization", "name": S["brand"]}}
    ld = {"@context": "https://schema.org", "@type": "Product", "name": p["name"], "sku": p["model"], "description": p["lead"], "image": S["domain"] + "/assets/og.png", "brand": {"@type": "Brand", "name": p["model"].split(" ")[0] if p["kind"] in ("cam", "mirror") else "Viettech"}, "offers": offer}
    page(p["slug"], p.get("seo_title") or f'{p["name"]} | Giá {vnd(p["price"])} | Viettech', (p.get("seo_desc") or (p["lead"] + " Gọi " + S["hotline"] + "."))[:158], body, "san-pham", [ld, crumb_ld(items)], extra_body_class="has-buybar")

def post_card(p):
    if p.get("image"):
        art = f'<img src="{E(U(p["image"]))}" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">'
    else:
        art = scene(p.get("art", "compare"))
    return f'<a class="post reveal" href="{L(p["slug"])}"><div class="art">{art}</div><div class="t"><span class="cat">{E(p.get("cat",""))}</span><h3>{E(p["title"])}</h3><p>{E(p.get("ex",""))}</p><span class="meta">{p["read"]} phút đọc</span></div></a>'

def news():
    body = phead([(None, "Tin tức")], "Tin tức &amp; kiến thức", "Kiến thức chọn thiết bị, hướng dẫn sử dụng, quy định giám sát hành trình và kinh nghiệm thực tế.") + \
        f'<section class="band" style="padding-top:24px"><div class="wrap"><div class="news">{"".join(post_card(p) for p in POSTS)}</div></div></section>' + lead_band()
    page("tin-tuc", "Tin tức, kiến thức định vị xe | Viettech", "Kiến thức chọn định vị ô tô, xe máy, hướng dẫn sử dụng, quy định giám sát hành trình và kinh nghiệm cho thuê xe.", body, "tin-tuc", [crumb_ld([(None, "Tin tức")])])

def article(p):
    items = [("tin-tuc", "Tin tức"), (None, p["title"])]
    blocks = md(p.get("body", ""))
    heads = [v for k, v in blocks if k == "h2"]
    toc = "".join(f'<li><a href="#m{i}">{h}</a></li>' for i, h in enumerate(heads))
    secs, hi, boxed = "", 0, False
    q = PROD.get(p.get("prod") or "")
    box = f'<div class="prod-box">{pic(q)}<div><b style="color:var(--navy)">{E(q["name"])}</b><div class="price"><b class="num">{vnd(q["price"])}</b></div><a href="{L(q["slug"])}">Xem chi tiết →</a></div></div>' if q else ""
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
    if not boxed:
        secs += box
    cover = f'<img src="{E(U(p["image"]))}" alt="{E(p["title"])}" style="width:100%;border-radius:20px;margin-bottom:20px">' if p.get("image") else ""
    tocb = f'<nav class="toc"><b>Nội dung bài viết</b><ol>{toc}</ol></nav>' if len(heads) > 1 else ""
    body = f'''<section class="phead"><div class="wrap article">{crumb(items)}<span class="tag">{E(p.get("cat",""))}</span><h1>{E(p["title"])}</h1><p>{E(p.get("ex",""))}</p><p style="font-size:14px;color:var(--mute);margin-top:12px">Viettech · {p["read"]} phút đọc</p></div></section>
<section class="band" style="padding-top:16px"><div class="wrap"><article class="article">{cover}{tocb}{secs}
<div class="cta-end"><h3>Cần tư vấn thiết bị phù hợp?</h3><p>Gọi {S["hotline"]} hoặc nhắn Zalo, kỹ thuật viên Viettech tư vấn miễn phí.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-hot" href="{tel()}" data-ev="click_call">Gọi {S["hotline"]}</a><a class="btn btn-ghost" href="{S["zalo"]}" target="_blank" rel="noopener" data-ev="click_zalo">Chat Zalo</a></div></div></article>
<h2 style="margin-top:56px">Bài viết liên quan</h2><div class="news">{"".join(post_card(x) for x in POSTS if x is not p)}</div></div></section>'''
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
    renew = '''<div class="tbl-wrap"><table class="tb" style="min-width:560px"><thead><tr><th>Hạng mục sau năm đầu</th><th>Định vị cá nhân</th><th>Giám sát hành trình hợp chuẩn</th></tr></thead><tbody>
<tr><th>Data SIM 4G</th><td>Gia hạn theo năm</td><td>Gia hạn theo năm</td></tr><tr><th>Phần mềm / máy chủ</th><td>Gia hạn theo năm</td><td>Gia hạn theo năm, gồm truyền dữ liệu</td></tr>
<tr><th>Mức phí</th><td colspan="2">Báo cụ thể theo từng dòng thiết bị khi tư vấn. Gọi 0983 82 3535.</td></tr></tbody></table></div>'''
    vol = "".join(f"<tr><th>{a}</th><td>{b}</td><td>{c}</td></tr>" for a, b, c in [("1 – 5 xe", "Giá lẻ niêm yết", "Lắp tại nhà/bãi xe"), ("6 – 20 xe", "Chiết khấu theo báo giá", "Lắp hàng loạt, bàn giao tài khoản"), ("21 – 50 xe", "Chiết khấu tốt hơn", "Hỗ trợ đào tạo sử dụng"), ("Trên 50 xe", "Giá dự án", "Kỹ thuật phụ trách riêng")])
    body = phead([(None, "Bảng giá")], "Bảng giá &amp; gói dịch vụ", "Giá thiết bị niêm yết rõ ràng, gói theo nhu cầu và phí duy trì minh bạch từ năm thứ hai.") + f'''
<section class="band" style="padding-top:24px"><div class="wrap"><h2>Gói theo nhu cầu</h2>{plans}</div></section>
<section class="band ice"><div class="wrap"><h2>Bảng giá thiết bị</h2><div class="tbl-wrap"><table class="tb"><thead><tr><th>Danh mục</th><th>Sản phẩm</th><th>Nguồn điện</th><th>Tặng SIM 12 tháng</th><th>Giá</th><th></th></tr></thead><tbody>{rows}</tbody></table></div><p class="swipe">← Vuốt ngang để xem thêm →</p></div></section>
<section class="band"><div class="wrap" style="display:grid;gap:40px"><div><h2>Phí duy trì từ năm thứ hai</h2>{renew}</div><div><h2>Báo giá doanh nghiệp theo số lượng xe</h2><div class="tbl-wrap"><table class="tb" style="min-width:560px"><thead><tr><th>Số lượng</th><th>Giá</th><th>Dịch vụ</th></tr></thead><tbody>{vol}</tbody></table></div></div></div></section>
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
        prods = f'<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr));margin-top:24px">{"".join(card(PROD[x]) for x in have(ids))}</div>' if ids else f'<a class="btn btn-hot" href="{L("dai-ly")}" style="margin-top:20px">Xem chính sách đại lý</a>'
        html_ += f'''<section class="{cls}" id="{a}" style="scroll-margin-top:80px"><div class="wrap"><div class="app-demo" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div><h2>{t}</h2><p style="color:var(--mute)">Những vấn đề thường gặp:</p><ul class="ticks" style="grid-template-columns:1fr">{pp}</ul></div><div style="border-radius:24px;overflow:hidden;aspect-ratio:2/1">{scene(k)}</div></div>{prods}</div></section>'''
    body = phead([(None, "Giải pháp")], "Giải pháp theo nhu cầu", "Mỗi nhóm khách hàng dùng định vị cho một mục đích khác nhau. Chọn nhóm của anh/chị để xem cấu hình phù hợp.") + html_ + lead_band()
    page("giai-phap", "Giải pháp định vị cho cá nhân, cho thuê xe, doanh nghiệp | Viettech", "Giải pháp định vị và giám sát hành trình cho gia đình, dịch vụ cho thuê xe tự lái, doanh nghiệp vận tải và đại lý.", body, "giai-phap")

def faq_page():
    body = phead([(None, "Câu hỏi thường gặp")], "Câu hỏi thường gặp", "Những thắc mắc phổ biến khi mua và sử dụng thiết bị định vị, giám sát hành trình.") + f'<section class="band" style="padding-top:24px"><div class="wrap faq"><div><h2>Vẫn cần hỗ trợ?</h2><p>Gọi <a href="{tel()}"><b>{S["hotline"]}</b></a> hoặc nhắn Zalo, kỹ thuật viên trả lời trong giờ làm việc.</p><a class="btn btn-hot" href="{S["zalo"]}" target="_blank" rel="noopener" data-ev="click_zalo">Chat Zalo</a></div><div>{faq_html(FAQ)}</div></div></section>'
    page("hoi-dap", "Câu hỏi thường gặp về định vị xe | Viettech", "Giải đáp: có cần SIM không, phí năm sau, lắp có ảnh hưởng bảo hành, pin dùng bao lâu, xe kinh doanh có bắt buộc GSHT.", body, schema=[faq_ld(FAQ)])

def about():
    body = phead([(None, "Giới thiệu")], "Về Định Vị Toàn Cầu Viettech", f"{S['company']} (MST {S['mst']}) cung cấp thiết bị định vị, giám sát hành trình và camera hành trình cho cá nhân và doanh nghiệp, với văn phòng tại Hà Nội và TP.HCM.") + f'''
<section class="band" style="padding-top:24px"><div class="wrap app-demo" style="grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr)"><div class="prose"><h2>Chúng tôi làm gì</h2><p>Viettech giúp chủ xe luôn biết xe của mình đang ở đâu. Chúng tôi chọn lọc thiết bị định vị 4G, giám sát hành trình hợp chuẩn và camera hành trình, rồi lắp đặt, cài đặt ứng dụng và hỗ trợ trong suốt quá trình sử dụng.</p>
<h2>Cam kết</h2><ul class="ticks" style="grid-template-columns:1fr"><li>{ic("checkc")}<span><b>Tư vấn đúng nhu cầu:</b> không bán thiết bị khách không cần.</span></li><li>{ic("checkc")}<span><b>Giá minh bạch:</b> báo rõ giá thiết bị và phí duy trì năm sau.</span></li><li>{ic("checkc")}<span><b>Lắp đặt cẩn thận:</b> gọn gàng, đúng kỹ thuật, không ảnh hưởng xe.</span></li><li>{ic("checkc")}<span><b>Hỗ trợ lâu dài:</b> qua hotline, Zalo, tận nơi khi cần.</span></li></ul></div>
<div style="border-radius:24px;overflow:hidden;aspect-ratio:1/1;background:var(--ice)">{hero_scene()}</div></div></section>
<section class="band ice"><div class="wrap"><h2>Văn phòng</h2>{offices()}</div></section>''' + lead_band()
    page("gioi-thieu-viettech", "Giới thiệu Định Vị Toàn Cầu Viettech", f"{S['company']}: thiết bị định vị, giám sát hành trình, camera hành trình. Văn phòng Hà Nội và TP.HCM.", body, schema=[ORG_LD])

def offices():
    def m(q):
        return "https://www.google.com/maps/search/?api=1&query=" + q.replace(" ", "+")
    return f'''<div class="contact-grid"><div class="cc"><h3>{ic("pin")} Hà Nội</h3><p>{S["addr_hn"]}</p><p>{S["addr_hn2"]}</p><p>Hotline: <a href="{tel()}"><b>{S["hotline"]}</b></a></p><p>{S["hours"]}</p><a class="btn btn-line btn-sm" href="{m(S["addr_hn"])}" target="_blank" rel="noopener">Chỉ đường</a></div>
<div class="cc"><h3>{ic("pin")} TP. Hồ Chí Minh</h3><p>{S["addr_hcm"]}</p><p>Hotline: <a href="{tel()}"><b>{S["hotline"]}</b></a></p><p>{S["hours"]}</p><a class="btn btn-line btn-sm" href="{m(S["addr_hcm"])}" target="_blank" rel="noopener">Chỉ đường</a></div></div>'''

def contact():
    body = phead([(None, "Liên hệ")], "Liên hệ Viettech", f"Gọi <a href='{tel()}' data-ev='click_call'><b>{S['hotline']}</b></a>, nhắn Zalo hoặc để lại thông tin, Viettech sẽ liên hệ lại.") + f'''
<section class="band" style="padding-top:24px"><div class="wrap" style="display:grid;gap:40px">{offices()}
<div class="lead-wrap" id="form" style="scroll-margin-top:90px"><div><h2>Gửi yêu cầu tư vấn / báo giá</h2><p>Điền thông tin, kỹ thuật viên gọi lại trong giờ làm việc. Cần gấp, gọi ngay hotline.</p>
<div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-hot" href="{tel()}" data-ev="click_call">{ic("phone")} {S["hotline"]}</a><a class="btn btn-line" href="{S["zalo"]}" target="_blank" rel="noopener" data-ev="click_zalo">Chat Zalo</a><a class="btn btn-line" href="{S["messenger"]}" target="_blank" rel="noopener" data-ev="click_messenger">Messenger</a></div></div>
<div style="border:1px solid var(--line);border-radius:24px">{lead_form("Gửi yêu cầu", "Thông tin có dấu * là bắt buộc.", "lien-he")}</div></div></div></section>'''
    page("lien-he", "Liên hệ Định Vị Toàn Cầu Viettech | Hotline 0983 82 3535", "Liên hệ Viettech: hotline 0983 82 3535, Zalo, văn phòng Hà Nội và TP.HCM. Tư vấn, báo giá định vị và giám sát hành trình.", body, "lien-he")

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
    body = f'''<section class="band"><div class="wrap" style="text-align:center;max-width:640px"><div style="max-width:280px;margin:0 auto">{scene("family")}</div><h1 style="margin-top:24px">Không tìm thấy trang</h1><p>Trang anh/chị tìm có thể đã đổi địa chỉ. Xem sản phẩm hoặc gọi hotline để được hỗ trợ.</p>
<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn btn-hot" href="{L('san-pham')}">Xem sản phẩm</a><a class="btn btn-line" href="{tel()}">Gọi {S['hotline']}</a></div></div></section>'''
    page("404", "Không tìm thấy trang | Viettech", "Trang không tồn tại.", body, noindex=True)

def assets():
    ad = os.path.join(OUT, "assets")
    os.makedirs(ad, exist_ok=True)
    for f in ("style.css", "app.js", "config.js"):
        shutil.copy(os.path.join(HERE, "assets", f), ad)
    data = [{"id": p["id"], "name": p["name"], "model": p["model"], "price": p["price"], "url": L(p["slug"]), "cats": p["cats"], "kind": p["kind"], "use": p["use"], "conn": p["conn"], "power": p["power"], "gsht": p["gsht"], "gift": p["gift"], "img": pic(p)} for p in P]
    links = {"cart": L("gio-hang"), "compare": L("so-sanh"), "zalo": S["zalo"], "tel": S["tel"], "hotline": S["hotline"]}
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
    og = os.path.join(HERE, "assets", "og.png")
    if os.path.exists(og):
        shutil.copy(og, ad)

def seo_files():
    urls = [""] + ["san-pham", "giai-phap", "bang-gia", "so-sanh", "chon-thiet-bi", "tin-tuc", "hoi-dap", "gioi-thieu-viettech", "lien-he", "dai-ly", "chinh-sach"] + [c["slug"] for c in CATS] + [p["slug"] for p in P] + [p["slug"] for p in POSTS]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{S['domain']}{'/' + u if u else '/'}</loc><lastmod>2026-12-04</lastmod></url>\n" for u in urls) + "</urlset>\n"
    open(os.path.join(OUT, "sitemap.xml"), "w").write(sm)
    open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nDisallow: /gio-hang\nDisallow: /admin\nSitemap: {S['domain']}/sitemap.xml\n")
    red = """# Chuyển hướng 301 từ địa chỉ cũ (OpenCart/Zozo) sang trang mới
/information/contact /lien-he 301
/danh-muc-san-pham /san-pham 301
/account/* /lien-he 301
/index.php / 301
/tin-tuc/* /tin-tuc 301
"""
    open(os.path.join(OUT, "_redirects"), "w").write(red)
    open(os.path.join(OUT, "_headers"), "w").write("/assets/*\n  Cache-Control: public, max-age=86400\n/admin/*\n  Cache-Control: no-cache\n  X-Robots-Tag: noindex\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n")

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
