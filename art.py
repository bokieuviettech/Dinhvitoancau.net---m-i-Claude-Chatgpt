# -*- coding: utf-8 -*-
"""Icon nét và hình minh họa SVG tự vẽ (không dùng ảnh của bên khác)."""
import itertools
_uid = itertools.count(1)

_IC = {
 "car": '<path d="M5 17h14M3 17v-4l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v4"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M5 12h14"/>',
 "bike": '<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 9h5l4.5 8M9 9 7.5 6H5M14 9l1.5-3H18"/>',
 "battery": '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4"/>',
 "truck": '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
 "camera": '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/><circle cx="9" cy="12" r="2.5"/>',
 "nav": '<path d="M3 11 22 2l-9 19-2-8-8-2z"/>',
 "screen": '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
 "doc": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
 "tool": '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
 "pin": '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
 "phone": '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
 "check": '<path d="M20 6 9 17l-5-5"/>',
 "checkc": '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
 "shield": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
 "bolt": '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
 "bell": '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
 "lock": '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 "history": '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
 "wrench": '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
 "cart": '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
 "menu": '<path d="M3 6h18M3 12h18M3 18h18"/>',
 "compare": '<path d="M16 3h5v5M8 21H3v-5M21 3l-7 7M3 21l7-7"/>',
 "truckfast": '<path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
 "gift": '<rect x="3" y="8" width="18" height="4"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
 "headset": '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/>',
 "map": '<path d="m1 6 7-4 8 4 7-4v16l-7 4-8-4-7 4z"/><path d="M8 2v16M16 6v16"/>',
 "key": '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
 "users": '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
 "home": '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
 "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
 "mail": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
 "fb": '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
 "msg": '<path d="M12 2C6.5 2 2 6.1 2 11.2c0 2.9 1.5 5.5 3.8 7.2V22l3.5-1.9c.9.3 1.8.4 2.7.4 5.5 0 10-4.1 10-9.2S17.5 2 12 2z"/><path d="m6 14 4-4 3 3 5-5"/>',
 "search": '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
 "filter": '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
 "star": '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
 "arrow": '<path d="M5 12h14M12 5l7 7-7 7"/>',
 "sim": '<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><rect x="8" y="11" width="8" height="7" rx="1"/>',
 "signal": '<path d="M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 4v16"/>',
 "chart": '<path d="M3 3v18h18"/><path d="m7 14 4-4 4 4 5-6"/>',
 "flag": '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
}

def ic(name, cls=""):
    c = f' class="{cls}"' if cls else ""
    return f'<svg{c} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{_IC[name]}</svg>'

def logo_mark():
    u = next(_uid)
    return f'''<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="lg{u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A6CFF"/><stop offset="1" stop-color="#14C8A8"/></linearGradient></defs><rect width="48" height="48" rx="14" fill="url(#lg{u})"/><circle cx="24" cy="24" r="13" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path d="M11 24h26M24 11c-5 6-5 20 0 26M24 11c5 6 5 20 0 26" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.6"/><path d="M24 36s8-7 8-13a8 8 0 0 0-16 0c0 6 8 13 8 13z" fill="#fff"/><circle cx="24" cy="23" r="3.2" fill="#FF7A1A"/></svg>'''

# ---------- thiết bị ----------
def device(kind, label=""):
    u = next(_uid)
    lab = (label or "")[:10]
    shadow = '<ellipse cx="100" cy="176" rx="62" ry="8" fill="#0B1F44" opacity=".12"/>'
    if kind == "box":
        body = f'''<defs><linearGradient id="b{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B3A55"/><stop offset="1" stop-color="#0F1B33"/></linearGradient></defs>{shadow}
<path d="M150 120c20 10 28 26 30 44" stroke="#C2410C" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M150 112c26 6 34 20 40 40" stroke="#0B1F44" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M150 128c14 14 16 28 14 40" stroke="#DC2626" stroke-width="4" fill="none" stroke-linecap="round"/>
<rect x="40" y="60" width="116" height="86" rx="16" fill="url(#b{u})"/><rect x="40" y="60" width="116" height="20" rx="10" fill="#fff" opacity=".08"/>
<rect x="56" y="88" width="84" height="8" rx="4" fill="#14C8A8"/><circle cx="62" cy="110" r="3.5" fill="#22C55E"/><circle cx="74" cy="110" r="3.5" fill="#0A6CFF"/><circle cx="86" cy="110" r="3.5" fill="#FF7A1A"/>
<text x="98" y="134" text-anchor="middle" font-family="Inter,sans-serif" font-size="13" font-weight="700" fill="#9FB4D6">{lab}</text>'''
    elif kind == "obd":
        body = f'''<defs><linearGradient id="b{u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#334155"/><stop offset="1" stop-color="#0F172A"/></linearGradient></defs>{shadow}
<path d="M48 70h104l-10 70H58z" fill="url(#b{u})"/><path d="M56 70h88l-2 14H58z" fill="#fff" opacity=".08"/>
<rect x="66" y="140" width="68" height="26" rx="4" fill="#94A3B8"/>{''.join(f'<rect x="{72+i*8}" y="146" width="4" height="14" fill="#475569"/>' for i in range(7))}
<circle cx="100" cy="104" r="12" fill="none" stroke="#14C8A8" stroke-width="3"/><circle cx="100" cy="104" r="4" fill="#14C8A8"/>
<text x="100" y="130" text-anchor="middle" font-family="Inter,sans-serif" font-size="12" font-weight="700" fill="#9FB4D6">OBD</text>'''
    elif kind == "puck":
        body = f'''<defs><linearGradient id="b{u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1E293B"/><stop offset="1" stop-color="#020617"/></linearGradient></defs>{shadow}
<rect x="46" y="44" width="108" height="124" rx="26" fill="url(#b{u})"/><rect x="54" y="52" width="92" height="40" rx="18" fill="#fff" opacity=".07"/>
<circle cx="100" cy="98" r="22" fill="none" stroke="#14C8A8" stroke-width="3" opacity=".9"/><path d="M100 88s8 7 8 12a8 8 0 0 1-16 0c0-5 8-12 8-12z" fill="#14C8A8"/>
<rect x="74" y="136" width="44" height="18" rx="4" fill="none" stroke="#64748B" stroke-width="2.5"/><rect x="77" y="139" width="30" height="12" rx="2" fill="#22C55E"/><rect x="118" y="141" width="4" height="8" rx="1" fill="#64748B"/>
<text x="100" y="128" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="700" fill="#94A3B8">{lab}</text>'''
    elif kind == "gsht":
        body = f'''<defs><linearGradient id="b{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2E8F0"/><stop offset="1" stop-color="#94A3B8"/></linearGradient></defs>{shadow}
<rect x="30" y="52" width="140" height="104" rx="12" fill="url(#b{u})"/><rect x="30" y="52" width="140" height="104" rx="12" fill="none" stroke="#64748B" stroke-width="2"/>
<rect x="44" y="66" width="70" height="42" rx="6" fill="#0B1F44"/><text x="79" y="86" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="700" fill="#14C8A8">GPS OK</text><text x="79" y="100" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" fill="#9FB4D6">42 km/h</text>
<rect x="124" y="66" width="32" height="10" rx="3" fill="#475569"/><rect x="124" y="82" width="32" height="10" rx="3" fill="#475569"/>
<circle cx="52" cy="132" r="6" fill="#16A34A"/><circle cx="70" cy="132" r="6" fill="#0A6CFF"/><rect x="92" y="126" width="64" height="12" rx="6" fill="#FF7A1A"/>
<text x="100" y="152" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="700" fill="#334155">{lab}</text>'''
    elif kind == "cam":
        body = f'''<defs><radialGradient id="b{u}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#60A5FA"/><stop offset=".5" stop-color="#1E3A8A"/><stop offset="1" stop-color="#020617"/></radialGradient></defs>{shadow}
<rect x="88" y="30" width="24" height="26" rx="6" fill="#334155"/><rect x="44" y="54" width="112" height="96" rx="24" fill="#1E293B"/><rect x="44" y="54" width="112" height="30" rx="15" fill="#fff" opacity=".06"/>
<circle cx="100" cy="104" r="34" fill="#0F172A"/><circle cx="100" cy="104" r="26" fill="url(#b{u})"/><circle cx="91" cy="95" r="6" fill="#fff" opacity=".5"/><circle cx="142" cy="70" r="4" fill="#EF4444"/>
<text x="100" y="164" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="700" fill="#64748B">{lab}</text>'''
    else:  # mirror
        body = f'''<defs><linearGradient id="b{u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0EA5E9"/><stop offset="1" stop-color="#0B1F44"/></linearGradient></defs>{shadow}
<rect x="94" y="30" width="12" height="36" rx="4" fill="#475569"/><rect x="14" y="62" width="172" height="78" rx="18" fill="#111827"/><rect x="22" y="70" width="156" height="62" rx="12" fill="url(#b{u})"/>
<path d="M30 122c30-20 50 4 76-16s40-14 64-26" stroke="#14C8A8" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="170" cy="80" r="5" fill="#FF7A1A"/>
<rect x="30" y="78" width="54" height="16" rx="8" fill="#fff" opacity=".9"/><text x="57" y="90" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="700" fill="#0B1F44">↱ 300m</text>
<text x="100" y="164" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="700" fill="#64748B">{lab}</text>'''
    return f'<svg viewBox="0 0 200 190" role="img" aria-label="Minh họa {lab}">{body}</svg>'

# ---------- cảnh hero: điện thoại chạy app trên bản đồ ----------
def hero_scene():
    roads = "".join(f'<path d="{d}" stroke="#fff" stroke-width="{w}" fill="none" stroke-linecap="round"/>' for d, w in [
        ("M-20 140 C80 120 160 170 260 150 S420 110 520 140", 14), ("M60 -20 C70 120 40 260 90 420 S120 600 110 700", 12),
        ("M300 -20 C290 140 340 300 300 460 S280 620 320 700", 12), ("M-20 380 C100 360 220 420 340 390 S460 360 520 380", 10),
        ("M-20 560 C120 540 240 590 380 560 S480 540 520 560", 10)])
    blocks = "".join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{c}"/>' for x, y, w, h, c in [
        (110, 190, 150, 120, "#D6F5EE"), (340, 170, 120, 170, "#E3EEFF"), (130, 440, 130, 90, "#E3EEFF"), (340, 420, 110, 110, "#FFF1D6"), (-10, 190, 50, 150, "#E3EEFF"), (-10, 440, 50, 90, "#D6F5EE")])
    route = "M90 610 C90 520 70 460 120 400 S270 400 300 330 S300 200 360 150 S440 120 470 80"
    return f'''<svg viewBox="0 0 560 620" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Ứng dụng theo dõi xe trên bản đồ">
<defs><clipPath id="scr"><rect x="150" y="30" width="260" height="560" rx="34"/></clipPath>
<linearGradient id="rt" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0A6CFF"/><stop offset="1" stop-color="#14C8A8"/></linearGradient>
<filter id="sh" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="24" stdDeviation="24" flood-color="#0B1F44" flood-opacity=".22"/></filter></defs>
<circle cx="280" cy="310" r="250" fill="#EAF3FF"/><circle cx="280" cy="310" r="190" fill="none" stroke="#C9DEFF" stroke-dasharray="4 10"/>
<g filter="url(#sh)"><rect x="138" y="18" width="284" height="584" rx="46" fill="#0B1F44"/></g>
<g clip-path="url(#scr)"><g transform="translate(150 30) scale(.52)"><rect width="520" height="1080" fill="#F1F5F9"/>{blocks}{roads}
<path d="{route}" stroke="#0A6CFF" stroke-opacity=".15" stroke-width="22" fill="none" stroke-linecap="round"/>
<path id="rp" class="route-draw" d="{route}" stroke="url(#rt)" stroke-width="10" fill="none" stroke-linecap="round"/>
<circle cx="90" cy="610" r="12" fill="#fff" stroke="#0A6CFF" stroke-width="6"/>
<g><circle r="30" fill="#14C8A8" opacity=".25"><animate attributeName="r" values="14;40;14" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".45;0;.45" dur="2.4s" repeatCount="indefinite"/></circle>
<circle r="16" fill="#FF7A1A" stroke="#fff" stroke-width="5"/><animateMotion dur="9s" repeatCount="indefinite" rotate="0" keyPoints="0;1" keyTimes="0;1" calcMode="linear"><mpath href="#rp"/></animateMotion></g>
<path d="M470 80s30-26 30-48a30 30 0 0 0-60 0c0 22 30 48 30 48z" fill="#0B1F44"/><circle cx="470" cy="32" r="11" fill="#fff"/></g>
<rect x="150" y="30" width="260" height="62" fill="#fff" opacity=".96"/><text x="170" y="56" font-family="Be Vietnam Pro,Inter,sans-serif" font-size="13" font-weight="800" fill="#0B1F44">Xe của tôi</text><text x="170" y="76" font-family="Inter,sans-serif" font-size="11" fill="#64748B">Cập nhật vài giây trước</text>
<rect x="352" y="46" width="44" height="22" rx="11" fill="#E8FAF5"/><circle cx="364" cy="57" r="4" fill="#14C8A8"/><text x="372" y="61" font-family="Inter,sans-serif" font-size="10" font-weight="700" fill="#0F766E">4G</text>
<rect x="164" y="470" width="232" height="104" rx="18" fill="#fff"/><text x="182" y="498" font-family="Inter,sans-serif" font-size="11" fill="#64748B">Hôm nay</text>
<text x="182" y="526" font-family="Be Vietnam Pro,Inter,sans-serif" font-size="22" font-weight="800" fill="#0B1F44">38,6 km</text><text x="300" y="526" font-family="Be Vietnam Pro,Inter,sans-serif" font-size="22" font-weight="800" fill="#0A6CFF">1g 12p</text>
<rect x="182" y="542" width="96" height="20" rx="10" fill="#FF7A1A"/><text x="230" y="556" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="700" fill="#fff">Xem hành trình</text>
<rect x="286" y="542" width="92" height="20" rx="10" fill="#EEF4FF"/><text x="332" y="556" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="700" fill="#0A6CFF">Cảnh báo</text></g>
<rect x="240" y="40" width="80" height="18" rx="9" fill="#0B1F44"/></svg>'''

def mini_map():
    return '''<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#fff" stroke-opacity=".25" stroke-width="8" fill="none" stroke-linecap="round"><path d="M-10 60C80 40 160 90 260 70S380 40 420 60"/><path d="M-10 150C100 130 200 170 300 150S400 130 420 140"/><path d="M120-10C130 60 100 140 140 210"/><path d="M300-10C290 70 330 140 300 210"/></g><path d="M30 170C80 160 100 120 140 110S220 120 250 80 330 40 370 30" stroke="#FFD43B" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="2 10"/><circle cx="370" cy="30" r="9" fill="#FF7A1A" stroke="#fff" stroke-width="3"/><circle cx="30" cy="170" r="7" fill="#fff"/></svg>'''

def app_phone():
    rows = ""
    data = [("Xe 30A · Toyota Vios", "Đang chạy · 42 km/h", "#14C8A8"), ("Xe máy SH · 29B1", "Đỗ · Cầu Giấy", "#0A6CFF"), ("Xe tải 29H · Isuzu", "Đang chạy · 55 km/h", "#14C8A8"), ("Xe 51G · Mazda 3", "Tắt máy · 2 giờ trước", "#94A3B8")]
    for i, (a, b, c) in enumerate(data):
        y = 300 + i * 62
        rows += f'<rect x="164" y="{y}" width="232" height="52" rx="14" fill="#fff"/><circle cx="188" cy="{y+26}" r="10" fill="{c}"/><text x="208" y="{y+22}" font-family="Be Vietnam Pro,Inter,sans-serif" font-size="12.5" font-weight="700" fill="#0B1F44">{a}</text><text x="208" y="{y+40}" font-family="Inter,sans-serif" font-size="11" fill="#64748B">{b}</text>'
    return f'''<svg viewBox="0 0 560 600" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Màn hình danh sách xe trong ứng dụng">
<defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A6CFF"/><stop offset="1" stop-color="#14C8A8"/></linearGradient></defs>
<circle cx="280" cy="300" r="240" fill="url(#ag)" opacity=".12"/>
<rect x="138" y="10" width="284" height="580" rx="46" fill="#0B1F44"/><rect x="150" y="22" width="260" height="556" rx="34" fill="#F1F5F9"/>
<rect x="150" y="22" width="260" height="250" rx="34" fill="url(#ag)"/><rect x="150" y="200" width="260" height="72" fill="url(#ag)"/>
<text x="172" y="74" font-family="Be Vietnam Pro,Inter,sans-serif" font-size="15" font-weight="800" fill="#fff">Đội xe của tôi</text><text x="172" y="96" font-family="Inter,sans-serif" font-size="11.5" fill="#E6FFFA">4 xe · 2 đang di chuyển</text>
<g font-family="Be Vietnam Pro,Inter,sans-serif" fill="#fff"><text x="172" y="160" font-size="30" font-weight="800">128</text><text x="172" y="180" font-size="11" font-family="Inter,sans-serif">km hôm nay</text><text x="290" y="160" font-size="30" font-weight="800">0</text><text x="290" y="180" font-size="11" font-family="Inter,sans-serif">cảnh báo mới</text></g>
<rect x="172" y="212" width="216" height="40" rx="12" fill="#fff" opacity=".18"/><text x="190" y="237" font-family="Inter,sans-serif" font-size="12" fill="#fff">⌕  Tìm biển số xe</text>
{rows}<rect x="240" y="30" width="80" height="18" rx="9" fill="#0B1F44"/></svg>'''

def scene(kind):
    """Minh họa cho thẻ giải pháp / bài viết."""
    u = next(_uid)
    sky = {"family": ("#E0F2FE", "#BAE6FD"), "rental": ("#FEF3C7", "#FDE68A"), "fleet": ("#DCFCE7", "#A7F3D0"),
           "compare": ("#E0E7FF", "#C7D2FE"), "bike": ("#FFE4E6", "#FECDD3"), "dealer": ("#EDE9FE", "#DDD6FE")}[kind]
    g = f'<defs><linearGradient id="s{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sky[0]}"/><stop offset="1" stop-color="{sky[1]}"/></linearGradient></defs><rect width="400" height="200" fill="url(#s{u})"/>'
    g += '<path d="M0 160C80 150 160 170 240 158S360 150 400 156V200H0z" fill="#fff" opacity=".7"/><path d="M0 176h400" stroke="#94A3B8" stroke-width="2" stroke-dasharray="14 12"/>'
    def car(x, c, s=1):
        return f'<g transform="translate({x} 120) scale({s})"><path d="M0 40V26l14-4 18-16h40l20 16 16 4v14z" fill="{c}"/><path d="M38 10h30l14 12H28z" fill="#E0F2FE"/><circle cx="24" cy="40" r="11" fill="#1E293B"/><circle cx="24" cy="40" r="4" fill="#CBD5E1"/><circle cx="88" cy="40" r="11" fill="#1E293B"/><circle cx="88" cy="40" r="4" fill="#CBD5E1"/></g>'
    def pinm(x, y, c="#FF7A1A"):
        return f'<g transform="translate({x} {y})"><path d="M0 26S-16 12-16 0a16 16 0 0 1 32 0c0 12-16 26-16 26z" fill="{c}"/><circle r="6" fill="#fff"/></g>'
    if kind == "family":
        g += car(130, "#0A6CFF", 1.3) + pinm(205, 70) + '<circle cx="330" cy="50" r="22" fill="#FFD43B"/>'
    elif kind == "rental":
        g += car(60, "#14C8A8", 1.1) + car(230, "#FF7A1A", 1.1) + '<g transform="translate(180 40)"><circle cx="0" cy="0" r="18" fill="none" stroke="#0B1F44" stroke-width="7"/><path d="M14 10l40 30M40 30l8-8M48 36l8-8" stroke="#0B1F44" stroke-width="7" stroke-linecap="round"/></g>'
    elif kind == "fleet":
        for i, x in enumerate([30, 160, 290]):
            g += f'<g transform="translate({x} 102)"><rect width="70" height="50" rx="4" fill="#fff" stroke="#0B1F44" stroke-width="3"/><path d="M70 18h22l14 16v16H70z" fill="#0A6CFF"/><circle cx="18" cy="56" r="9" fill="#1E293B"/><circle cx="86" cy="56" r="9" fill="#1E293B"/></g>' + pinm(x + 50, 60 - i * 6, "#14C8A8")
    elif kind == "compare":
        g += f'<g transform="translate(70 40)">{device_small("#0B1F44")}</g><g transform="translate(170 40)"><rect width="60" height="70" rx="6" fill="#334155"/><rect x="12" y="70" width="36" height="14" fill="#94A3B8"/></g><g transform="translate(270 40)"><rect width="60" height="80" rx="18" fill="#0B1F44"/><circle cx="30" cy="36" r="12" fill="none" stroke="#14C8A8" stroke-width="3"/></g>'
    elif kind == "bike":
        g += '<g transform="translate(140 80)" fill="none" stroke="#0B1F44" stroke-width="7" stroke-linecap="round"><circle cx="20" cy="70" r="24"/><circle cx="120" cy="70" r="24"/><path d="M20 70 50 24h44l26 46M50 24 40 6H22M94 24l8-18h18"/></g>' + pinm(250, 50, "#E11D48")
    else:
        g += '<g transform="translate(120 50)"><rect width="160" height="100" rx="10" fill="#fff" stroke="#0B1F44" stroke-width="3"/><path d="M0 30h160" stroke="#0B1F44" stroke-width="3"/><rect x="20" y="50" width="50" height="50" fill="#0A6CFF"/><rect x="90" y="50" width="50" height="30" fill="#14C8A8"/></g>'
    return f'<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{g}</svg>'

def device_small(c):
    return f'<rect width="60" height="50" rx="10" fill="{c}"/><rect x="10" y="22" width="40" height="5" rx="2" fill="#14C8A8"/>'
