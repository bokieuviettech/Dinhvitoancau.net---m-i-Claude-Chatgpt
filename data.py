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
