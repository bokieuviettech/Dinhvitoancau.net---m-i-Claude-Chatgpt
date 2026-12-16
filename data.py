# -*- coding: utf-8 -*-
"""Đọc nội dung website từ thư mục content/ (được sửa qua trang /admin)."""
import json, glob, os
HERE = os.path.dirname(os.path.abspath(__file__))
C = os.path.join(HERE, "content")

def _j(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)

SITE = _j(os.path.join(C, "site.json"))
GIFT = SITE.get("gifts") or []
CATS = [c for c in _j(os.path.join(C, "categories.json"))["items"] if not c.get("hidden")]
FAQ = [(x["q"], x["a"]) for x in _j(os.path.join(C, "faq.json"))["items"]]

def _num(v, d=0):
    try:
        return int(float(v or 0))
    except (TypeError, ValueError):
        return d

P = []
for f in glob.glob(os.path.join(C, "products", "*.json")):
    p = _j(f)
    if p.get("hidden"):
        continue
    p.setdefault("id", os.path.splitext(os.path.basename(f))[0])
    p["price"] = _num(p.get("price"))
    p["old"] = _num(p.get("old"))
    for k, v in [("chips", []), ("feat", []), ("cats", []), ("badge", ""), ("kind", "box"), ("conn", "4G"), ("power", ""), ("use", ""), ("lead", ""), ("image", "")]:
        if p.get(k) is None:
            p[k] = v
    if not p.get("slug"):
        p["slug"] = p["id"]
    p["gsht"] = bool(p.get("gsht"))
    p["gift"] = bool(p.get("gift"))
    p["cats"] = [c for c in p["cats"] if any(c == x["id"] for x in CATS)] or ([CATS[0]["id"]] if CATS else [])
    P.append(p)
P.sort(key=lambda p: (_num(p.get("order"), 999), p["name"]))

POSTS = []
for f in glob.glob(os.path.join(C, "posts", "*.json")):
    p = _j(f)
    if p.get("hidden"):
        continue
    p.setdefault("slug", os.path.splitext(os.path.basename(f))[0])
    p["read"] = _num(p.get("read"), 3) or 3
    p.setdefault("art", "compare")
    POSTS.append(p)
POSTS.sort(key=lambda p: str(p.get("date", "")), reverse=True)

# ---- Bài viết: ẩn bản nháp, bài ẩn và bài hẹn giờ đăng (ngày đăng sau hôm nay, giờ Việt Nam) ----
import datetime as _dt
TODAY = (_dt.datetime.utcnow() + _dt.timedelta(hours=7)).strftime("%Y-%m-%d")
POSTS = [p for p in POSTS if p.get("status", "published") == "published" and str(p.get("date", ""))[:10] <= TODAY]

# ---- Chuyển hướng 301 (giữ URL cũ khi đổi đường dẫn trong Admin) ----
_rp = os.path.join(C, "redirects.json")
REDIRECTS = [x for x in (_j(_rp).get("items", []) if os.path.exists(_rp) else []) if x.get("from") and x.get("to")]

# ---- Lọc HTML từ trình soạn thảo: chỉ giữ thẻ an toàn, bỏ script, sự kiện on*, link javascript: ----
from html.parser import HTMLParser as _HP
import re as _re
_OK_TAGS = set("p br b strong i em u s strike del ins sub sup small mark span div h2 h3 h4 h5 h6 ul ol li a img figure figcaption picture source table thead tbody tfoot tr th td caption colgroup col blockquote pre code hr iframe video abbr cite q dl dt dd".split())
_DROP_WITH_CONTENT = {"script", "style", "noscript", "template", "object", "embed", "applet", "form", "textarea", "select", "button", "svg", "math"}
_URL_ATTRS = {"href", "src", "poster", "srcset", "action", "formaction", "xlink:href"}
_OK_ATTRS = set("href src srcset sizes alt title width height loading decoding target rel class id style colspan rowspan scope align allowfullscreen frameborder allow controls poster type media data-caption start reversed".split())
_YT = _re.compile(r"^https://(www\.)?(youtube\.com|youtube-nocookie\.com)/embed/[A-Za-z0-9_-]+")

def _safe_url(v, tag, attr):
    x = _re.sub(r"[\x00-\x20]+", "", (v or "")).lower()
    if x.startswith(("javascript:", "vbscript:")):
        return False
    if x.startswith("data:") and not (tag == "img" and attr == "src" and x.startswith("data:image/") and not x.startswith("data:image/svg")):
        return False
    return True

class _Clean(_HP):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.out, self.skip = [], []
    def _attrs(self, tag, attrs):
        res, changed = [], False
        for k, v in attrs:
            k = k.lower()
            if k.startswith("on") or k not in _OK_ATTRS or (k in _URL_ATTRS and not _safe_url(v, tag, k)) or (k == "style" and v and _re.search(r"expression|url\s*\(|javascript", v, _re.I)):
                changed = True
                continue
            res.append((k, v))
        if tag == "iframe" and not _YT.match(dict(res).get("src") or ""):
            return None, True
        return res, changed
    def _emit(self, tag, attrs, close=False):
        if self.skip:
            if tag in _DROP_WITH_CONTENT and not close:
                self.skip.append(tag)
            return
        if tag in _DROP_WITH_CONTENT:
            if not close:
                self.skip.append(tag)
            return
        if tag not in _OK_TAGS:
            return
        res, changed = self._attrs(tag, attrs)
        if res is None:
            if tag == "iframe":
                self.skip.append("iframe")
            return
        if not changed:
            self.out.append(self.get_starttag_text())
        else:
            a = "".join(f' {k}' if v is None else f' {k}="{_html.escape(v)}"' for k, v in res)
            self.out.append(f"<{tag}{a}{' /' if close else ''}>")
    def handle_starttag(self, tag, attrs):
        self._emit(tag, attrs)
    def handle_startendtag(self, tag, attrs):
        self._emit(tag, attrs, True)
    def handle_endtag(self, tag):
        if self.skip:
            if tag == self.skip[-1]:
                self.skip.pop()
            return
        if tag in _OK_TAGS:
            self.out.append(f"</{tag}>")
    def handle_data(self, d):
        if not self.skip:
            self.out.append(d.replace("<", "&lt;"))
    def handle_entityref(self, n):
        if not self.skip:
            self.out.append(f"&{n};")
    def handle_charref(self, n):
        if not self.skip:
            self.out.append(f"&#{n};")

import html as _html
def clean_html(s):
    if not s:
        return ""
    c = _Clean()
    c.feed(str(s))
    c.close()
    return "".join(c.out)
