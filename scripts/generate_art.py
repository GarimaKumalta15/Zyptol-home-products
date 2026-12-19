#!/usr/bin/env python3
"""Generates the illustrative SVG artwork used on the Zyptol Home site.

No product photography was supplied, so the five launch products are shown as
clearly-illustrative vector scenes. Replace the files in public/img with real
photography when available (keep the file names, or update index.html).

Run:  npm run art      (needs rsvg-convert for the PNG icons / OG image)
"""
import math
import pathlib
import random
import subprocess

OUT = pathlib.Path(__file__).resolve().parent.parent / "public" / "img"
OUT.mkdir(parents=True, exist_ok=True)

FOREST = "#1f4d34"
DEEP = "#14362a"
LEAF = "#5f9b3f"
LEAF2 = "#7db356"
CREAM = "#f7f3ea"
BEIGE = "#e8dcc3"
BROWN = "#8a6a47"
TERRA = "#c06a3f"
SERIF = "Georgia, 'Times New Roman', serif"
SANS = "'Helvetica Neue', Arial, sans-serif"

DEFS = f"""<defs>
<linearGradient id="pl" x1="0" x2="1"><stop offset="0" stop-color="#c9d8bc"/><stop offset=".2" stop-color="#f4f8ec"/><stop offset=".55" stop-color="#ffffff"/><stop offset="1" stop-color="#bccdae"/></linearGradient>
<linearGradient id="cap" x1="0" x2="1"><stop offset="0" stop-color="#2d6a49"/><stop offset=".5" stop-color="{FOREST}"/><stop offset="1" stop-color="#112d20"/></linearGradient>
<linearGradient id="metal" x1="0" x2="1"><stop offset="0" stop-color="#aeb6b1"/><stop offset=".5" stop-color="#eef1ee"/><stop offset="1" stop-color="#9aa39d"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient>
</defs>"""


def svg(w, h, body, label):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
        f'role="img" aria-label="{label}">{DEFS}{body}</svg>'
    )


def write(name, content):
    (OUT / name).write_text(content, encoding="utf-8")


# ---------------------------------------------------------------- primitives
def leaf(x, y, rot, s, fill):
    return (
        f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot}) scale({s:.3f})">'
        f'<path d="M0 0C28-34 78-34 110 0C78 34 28 34 0 0Z" fill="{fill}"/>'
        f'<path d="M6 0H98" stroke="#ffffff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/></g>'
    )


def bez(t, p0, p1, p2, p3):
    u = 1 - t
    return (
        u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0],
        u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1],
    )


def branch(x, y, rot=0, s=1.0, n=7, flip=False):
    p = [(0, 0), (18, -90), (-14, -180), (30, -280)]
    out = [f'<g transform="translate({x} {y}) rotate({rot}) scale({-s if flip else s} {s})">']
    out.append(f'<path d="M0 0C18 -90 -14 -180 30 -280" stroke="{DEEP}" stroke-width="4" fill="none" stroke-linecap="round"/>')
    for i in range(n):
        t = (i + 1) / (n + 1)
        px, py = bez(t, *p)
        size = 0.78 - 0.4 * t
        side = 1 if i % 2 == 0 else -1
        ang = -38 if side > 0 else -142
        out.append(leaf(px, py, ang, size, LEAF if i % 3 else LEAF2))
    tx, ty = p[3]
    out.append(leaf(tx, ty, -82, 0.42, LEAF2))
    out.append("</g>")
    return "".join(out)


def sparkle(x, y, s=1.0, op=0.9):
    return (
        f'<path transform="translate({x} {y}) scale({s})" d="M0-10L2.6-2.6L10 0L2.6 2.6L0 10L-2.6 2.6L-10 0L-2.6-2.6Z" '
        f'fill="#ffffff" fill-opacity="{op}"/>'
    )


def bubbles(seed, n, x0, x1, y0, y1, rmin=6, rmax=22):
    r = random.Random(seed)
    out = []
    for _ in range(n):
        rad = r.uniform(rmin, rmax)
        cx, cy = r.uniform(x0, x1), r.uniform(y0, y1)
        out.append(
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rad:.1f}" fill="#ffffff" fill-opacity=".28" '
            f'stroke="#ffffff" stroke-opacity=".8" stroke-width="1.6"/>'
            f'<circle cx="{cx - rad * 0.3:.1f}" cy="{cy - rad * 0.3:.1f}" r="{rad * 0.22:.1f}" fill="#ffffff" fill-opacity=".9"/>'
        )
    return "".join(out)


def body_path(hw, h, neck_hw, neck_h, r=22):
    return (
        f"M{-hw},{-r} Q{-hw},0 {-hw + r},0 H{hw - r} Q{hw},0 {hw},{-r} V{-h + 50} "
        f"Q{hw},{-h + 12} {neck_hw},{-h} V{-h - neck_h} H{-neck_hw} V{-h} "
        f"Q{-hw},{-h + 12} {-hw},{-h + 50} Z"
    )


def label(accent, word, sub, hw, h):
    w = hw * 2 - 18
    x = -w / 2
    top = -(h - 62)
    lh = 104
    return (
        f'<path d="M{x},{top + 9} Q{x},{top} {x + 9},{top} H{x + w - 9} Q{x + w},{top} {x + w},{top + 9} V{top + lh} H{x} Z" fill="{FOREST}"/>'
        f'<rect x="{x}" y="{top + lh - 11}" width="{w}" height="11" fill="{accent}"/>'
        f'<circle cx="0" cy="{top + 20}" r="11" fill="{CREAM}"/>'
        f'<path d="M-5 {top + 24}C-6 {top + 14} 2 {top + 11} 6 {top + 13}C6 {top + 21} 0 {top + 26} -5 {top + 24}Z" fill="{FOREST}"/>'
        f'<text x="0" y="{top + 45}" text-anchor="middle" font-family="{SANS}" font-size="7.5" letter-spacing="2.4" fill="{CREAM}" fill-opacity=".9">ZYPTOL HOME</text>'
        f'<text x="0" y="{top + 69}" text-anchor="middle" font-family="{SERIF}" font-style="italic" font-size="21" fill="{CREAM}">{word}</text>'
        f'<text x="0" y="{top + 81}" text-anchor="middle" font-family="{SANS}" font-size="6.5" letter-spacing="2.2" fill="{CREAM}" fill-opacity=".8">{sub}</text>'
    )


def bottle(kind, accent, word, sub, x, y, s=1.0):
    """Draw a bottle with its base centred on (x, y)."""
    g = [f'<g transform="translate({x} {y}) scale({s})">']
    g.append('<ellipse cx="0" cy="3" rx="82" ry="9" fill="#14362a" fill-opacity=".2"/>')
    stroke = 'stroke="#1f4d34" stroke-opacity=".28" stroke-width="1.5"'
    if kind == "jug":
        hw, h = 75, 215
        g.append(f'<path d="M62 -178C118 -190 120 -104 70 -96" fill="none" stroke="#9fb393" stroke-width="15" stroke-linecap="round"/>')
        g.append(f'<path d="M62 -178C118 -190 120 -104 70 -96" fill="none" stroke="#e9f0e0" stroke-width="9" stroke-linecap="round"/>')
        g.append(f'<path d="{body_path(hw, h, 38, 12)}" fill="url(#pl)" {stroke}/>')
        g.append('<rect x="-36" y="-258" width="72" height="34" rx="9" fill="url(#cap)"/>')
        g.append('<rect x="-36" y="-243" width="72" height="3" fill="#ffffff" fill-opacity=".18"/>')
    elif kind == "angled":
        hw, h = 58, 212
        g.append(f'<path d="M0 -222C0 -268 14 -286 58 -290" fill="none" stroke="#9fb393" stroke-width="34" stroke-linecap="round"/>')
        g.append(f'<path d="M0 -222C0 -268 14 -286 58 -290" fill="none" stroke="#eef4e6" stroke-width="27" stroke-linecap="round"/>')
        g.append(f'<path d="{body_path(hw, h, 26, 10)}" fill="url(#pl)" {stroke}/>')
        g.append('<rect x="-30" y="-238" width="60" height="18" rx="6" fill="url(#cap)"/>')
        g.append('<rect x="50" y="-306" width="32" height="28" rx="9" fill="url(#cap)"/>')
    elif kind == "flip":
        hw, h = 60, 210
        g.append(f'<path d="{body_path(hw, h, 26, 14)}" fill="url(#pl)" {stroke}/>')
        g.append('<rect x="-31" y="-266" width="62" height="32" rx="10" fill="url(#cap)"/>')
        g.append('<rect x="-9" y="-280" width="18" height="16" rx="5" fill="url(#cap)"/>')
    elif kind == "spray":
        hw, h = 54, 206
        g.append(f'<path d="{body_path(hw, h, 24, 14)}" fill="url(#pl)" {stroke}/>')
        g.append('<rect x="-26" y="-246" width="52" height="22" rx="6" fill="url(#cap)"/>')
        g.append('<rect x="-36" y="-298" width="88" height="46" rx="16" fill="url(#cap)"/>')
        g.append('<rect x="-54" y="-286" width="22" height="16" rx="6" fill="url(#cap)"/>')
        g.append('<path d="M18 -254C46 -250 54 -226 48 -200L36 -202C40 -222 32 -238 14 -240Z" fill="url(#cap)"/>')
    elif kind == "pump":
        hw, h = 58, 200
        g.append(f'<path d="{body_path(hw, h, 26, 10)}" fill="url(#pl)" {stroke}/>')
        g.append('<rect x="-28" y="-228" width="56" height="18" rx="6" fill="url(#cap)"/>')
        g.append('<rect x="-7" y="-262" width="14" height="38" fill="#2d6a49"/>')
        g.append('<rect x="-26" y="-286" width="68" height="26" rx="12" fill="url(#cap)"/>')
        g.append('<rect x="34" y="-280" width="30" height="12" rx="6" fill="url(#cap)"/>')
    g.append(label(accent, word, sub, hw, h))
    g.append(f'<rect x="{-hw + 10}" y="{-h + 56}" width="9" height="{h - 96}" rx="4.5" fill="#ffffff" fill-opacity=".55"/>')
    g.append("</g>")
    return "".join(g)


# colour per product so each card has its own accent
ACC = {"floor": LEAF, "toilet": "#2f7f79", "dish": "#d0a63a", "glass": "#4a8fb8", "hand": TERRA}


def lineup(cx_shift=0):
    return (
        bottle("jug", ACC["floor"], "Floor", "CLEANER", 105 + cx_shift, 600, 0.8)
        + bottle("angled", ACC["toilet"], "Toilet", "CLEANER", 222 + cx_shift, 600, 0.8)
        + bottle("spray", ACC["glass"], "Glass", "CLEANER", 458 + cx_shift, 600, 0.8)
        + bottle("pump", ACC["hand"], "Hand", "WASH", 578 + cx_shift, 600, 0.8)
        + bottle("flip", ACC["dish"], "Dish", "WASH LIQUID", 340 + cx_shift, 604, 0.95)
    )


# ---------------------------------------------------------------- scenes
def hero():
    b = [
        '<rect width="680" height="800" fill="#f6efdc"/>',
        '<rect width="680" height="800" fill="url(#sky)"/>',
        '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf4e1"/><stop offset=".7" stop-color="#efe3c6"/><stop offset="1" stop-color="#e3d4b0"/></linearGradient>'
        '<linearGradient id="slab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6dfcf"/><stop offset="1" stop-color="#c9bfa8"/></linearGradient></defs>',
        '<circle cx="470" cy="240" r="190" fill="#f7e2a8" fill-opacity=".55"/>',
        '<circle cx="470" cy="240" r="120" fill="#fbecc3" fill-opacity=".8"/>',
        branch(40, 800, 8, 1.7, 8),
        branch(650, 800, -10, 1.6, 8, flip=True),
        '<rect x="30" y="602" width="620" height="64" rx="30" fill="url(#slab)"/>',
        '<rect x="46" y="606" width="588" height="8" rx="4" fill="#ffffff" fill-opacity=".45"/>',
        '<rect x="110" y="660" width="460" height="38" rx="10" fill="#a98558"/>',
        '<rect x="110" y="660" width="460" height="9" rx="4" fill="#c9a577"/>',
        lineup(),
        sparkle(90, 330, 1.2), sparkle(600, 420, 1.4), sparkle(300, 200, 1.0), sparkle(520, 120, 0.9),
    ]
    return svg(680, 800, "".join(b), "Illustration of the five Zyptol Home launch products on a stone slab")


def floor():
    planks = []
    cols = ["#cdab79", "#c4a06c", "#d3b384", "#c8a674"]
    for i in range(-3, 9):
        xb0, xb1 = i * 110 - 60, i * 110 + 50
        xt0 = 300 + (xb0 - 300) * 0.5
        xt1 = 300 + (xb1 - 300) * 0.5
        planks.append(f'<polygon points="{xt0},500 {xt1},500 {xb1},720 {xb0},720" fill="{cols[i % 4]}" stroke="#a98558" stroke-opacity=".6" stroke-width="1.5"/>')
    b = [
        '<defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6efdd"/><stop offset="1" stop-color="#ece0c4"/></linearGradient>'
        '<linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".25"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>',
        '<rect width="600" height="720" fill="url(#wall)"/>',
        '<rect x="56" y="70" width="216" height="280" rx="8" fill="#dff0f4"/>',
        '<rect x="56" y="70" width="216" height="280" rx="8" fill="none" stroke="#ffffff" stroke-width="12"/>',
        '<rect x="158" y="70" width="12" height="280" fill="#ffffff"/><rect x="56" y="204" width="216" height="12" fill="#ffffff"/>',
        '<polygon points="70,330 270,330 520,720 250,720" fill="url(#beam)" opacity=".7"/>',
        '<rect x="0" y="484" width="600" height="16" fill="#fbf8ef"/>',
        "".join(planks),
        '<rect x="0" y="500" width="600" height="220" fill="url(#fl)"/>',
        '<rect x="468" y="420" width="76" height="82" rx="10" fill="#c27a52"/><rect x="460" y="410" width="92" height="16" rx="6" fill="#d38b62"/>',
        branch(506, 412, 4, 0.85, 7),
        bottle("jug", ACC["floor"], "Floor", "CLEANER", 270, 642, 1.38),
        sparkle(120, 560, 1.3), sparkle(470, 600, 1.0), sparkle(410, 300, 0.9),
    ]
    return svg(600, 720, "".join(b), "Illustration of Natural Floor Cleaner in a bright, tidy room")


def toilet():
    tiles = []
    r = random.Random(7)
    for row in range(0, 11):
        for col in range(0, 11):
            x, y = col * 56, row * 56
            tone = r.choice(["#e4ede3", "#e9f1e8", "#dfe9de", "#eaf2ea"])
            tiles.append(f'<rect x="{x}" y="{y}" width="56" height="56" fill="{tone}" stroke="#c6d6c6" stroke-width="2"/>')
    b = [
        "".join(tiles),
        '<circle cx="360" cy="300" r="320" fill="url(#glow)" opacity=".5"/>',
        '<rect x="0" y="592" width="600" height="128" fill="#b98f60"/><rect x="0" y="584" width="600" height="14" fill="#d3ac7c"/>',
        '<rect x="50" y="130" width="180" height="8" rx="4" fill="#cfd3cf"/>'
        '<path d="M70 138H210V270Q140 292 70 270Z" fill="#fbf8ef" stroke="#e1dccb" stroke-width="2"/>'
        '<path d="M70 166H210" stroke="#d6cfba" stroke-width="3"/><path d="M70 196H210" stroke="#d6cfba" stroke-width="3"/>',
        '<rect x="448" y="520" width="80" height="66" rx="12" fill="#fbf8ef"/>',
        branch(488, 524, 3, 0.8, 7),
        bottle("angled", ACC["toilet"], "Toilet", "CLEANER", 285, 596, 1.34),
        sparkle(130, 470, 1.2), sparkle(420, 250, 1.0), sparkle(470, 420, 0.8),
    ]
    return svg(600, 720, "".join(b), "Illustration of Natural Toilet Cleaner in a fresh bathroom")


def dish():
    tiles = []
    for row in range(0, 9):
        off = 0 if row % 2 == 0 else 45
        for col in range(-1, 8):
            tiles.append(f'<rect x="{col * 90 + off}" y="{row * 52 + 40}" width="90" height="52" rx="2" fill="#f6efdd" stroke="#e0d3b5" stroke-width="2"/>')
    plates = ""
    for i, cy in enumerate([470, 488, 506]):
        plates += f'<ellipse cx="460" cy="{cy}" rx="78" ry="14" fill="#fbf8ef" stroke="#d9cfb6" stroke-width="2"/><ellipse cx="460" cy="{cy}" rx="62" ry="9" fill="none" stroke="{LEAF}" stroke-width="3" stroke-opacity=".75"/>'
    b = [
        '<rect width="600" height="720" fill="#f1e6cf"/>',
        "".join(tiles),
        '<rect x="0" y="40" width="600" height="560" fill="#f1e6cf" opacity=".25"/>',
        '<rect x="0" y="588" width="600" height="132" fill="#ddd3bd"/><rect x="0" y="580" width="600" height="14" fill="#efe7d4"/>',
        plates,
        '<rect x="380" y="544" width="160" height="40" rx="8" fill="#fbf8ef" stroke="#d9cfb6" stroke-width="2"/>',
        branch(90, 584, -4, 0.8, 7),
        bottle("flip", ACC["dish"], "Dish", "WASH LIQUID", 270, 598, 1.4),
        bubbles(3, 8, 60, 560, 110, 290, 7, 24) + bubbles(5, 5, 400, 540, 300, 420, 7, 20),
        sparkle(150, 300, 1.2), sparkle(500, 330, 1.0),
    ]
    return svg(600, 720, "".join(b), "Illustration of Natural Dishwash Liquid in a bright kitchen")


def glass():
    b = [
        '<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0f0"/><stop offset="1" stop-color="#f1faff"/></linearGradient></defs>',
        '<rect width="600" height="720" fill="url(#sk)"/>',
        '<ellipse cx="130" cy="150" rx="90" ry="28" fill="#fff" opacity=".85"/><ellipse cx="180" cy="130" rx="60" ry="26" fill="#fff" opacity=".85"/>',
        '<ellipse cx="470" cy="300" rx="100" ry="30" fill="#fff" opacity=".8"/><ellipse cx="420" cy="282" rx="56" ry="24" fill="#fff" opacity=".8"/>',
        '<polygon points="60,0 170,0 420,600 310,600" fill="#fff" opacity=".28"/><polygon points="250,0 300,0 520,600 470,600" fill="#fff" opacity=".2"/>',
        '<rect x="0" y="0" width="600" height="600" fill="none" stroke="#ffffff" stroke-width="40"/>',
        '<rect x="294" y="0" width="14" height="600" fill="#ffffff"/><rect x="0" y="262" width="600" height="14" fill="#ffffff"/>',
        '<rect x="0" y="596" width="600" height="124" fill="#f4eee0"/><rect x="0" y="590" width="600" height="18" fill="#ffffff"/>',
        '<rect x="0" y="608" width="600" height="8" fill="#14362a" opacity=".08"/>',
        branch(98, 592, -6, 0.75, 7),
        bottle("spray", ACC["glass"], "Glass", "CLEANER", 310, 598, 1.4),
        sparkle(110, 360, 1.6), sparkle(500, 120, 1.4), sparkle(420, 440, 1.1), sparkle(200, 200, 1.0),
    ]
    return svg(600, 720, "".join(b), "Illustration of Natural Glass Cleaner by a bright window")


def hand():
    b = [
        '<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2ebd6"/><stop offset="1" stop-color="#f3f5e8"/></linearGradient></defs>',
        '<rect width="600" height="720" fill="url(#sg)"/>',
        '<path d="M70 560V250Q70 90 200 90Q330 90 330 250V560Z" fill="#fbf8ef" opacity=".65"/>',
        '<circle cx="470" cy="190" r="100" fill="#f8e7bd" opacity=".7"/>',
        '<rect x="0" y="574" width="600" height="146" fill="#fbf8ef"/><rect x="0" y="566" width="600" height="14" fill="#ffffff"/>',
        '<ellipse cx="440" cy="590" rx="150" ry="24" fill="#e6e9df"/><ellipse cx="440" cy="590" rx="124" ry="15" fill="#cfd6c8"/>',
        '<path d="M504 574V430Q504 392 458 392H424" fill="none" stroke="url(#metal)" stroke-width="20" stroke-linecap="round"/>',
        '<rect x="414" y="384" width="22" height="22" rx="6" fill="#aeb6b1"/>',
        '<circle cx="428" cy="440" r="5" fill="#cfe6f2"/><circle cx="426" cy="486" r="4" fill="#cfe6f2"/><circle cx="430" cy="526" r="5" fill="#cfe6f2"/>',
        branch(520, 566, 6, 0.6, 6, flip=True),
        bottle("pump", ACC["hand"], "Hand", "WASH", 215, 574, 1.4),
        bubbles(11, 12, 320, 560, 420, 580, 6, 18),
        sparkle(120, 330, 1.2), sparkle(330, 330, 1.0), sparkle(540, 360, 0.9),
    ]
    return svg(600, 720, "".join(b), "Illustration of Natural Hand Wash beside a washbasin")


def about():
    b = [
        '<defs><linearGradient id="ab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe8d3"/><stop offset="1" stop-color="#f1efe0"/></linearGradient>'
        '<linearGradient id="ask" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ee"/><stop offset="1" stop-color="#f6fbfd"/></linearGradient></defs>',
        '<rect width="600" height="700" fill="url(#ab)"/>',
        '<path d="M150 520V230Q150 80 300 80Q450 80 450 230V520Z" fill="url(#ask)" stroke="#fbf8ef" stroke-width="14"/>',
        '<rect x="294" y="80" width="12" height="440" fill="#fbf8ef"/><rect x="150" y="260" width="300" height="12" fill="#fbf8ef"/>',
        '<circle cx="360" cy="190" r="46" fill="#f8e7bd" opacity=".85"/>',
        '<rect x="0" y="520" width="600" height="180" fill="#f4eee0"/><rect x="100" y="512" width="400" height="18" rx="6" fill="#fff"/>',
        branch(60, 700, 6, 1.3, 8),
        branch(560, 700, -8, 1.2, 8, flip=True),
        bottle("pump", ACC["hand"], "Hand", "WASH", 235, 514, 1.0),
        bottle("spray", ACC["glass"], "Glass", "CLEANER", 360, 514, 0.95),
        bottle("flip", ACC["dish"], "Dish", "WASH LIQUID", 462, 514, 0.82),
        sparkle(110, 300, 1.3), sparkle(500, 260, 1.1),
    ]
    return svg(600, 700, "".join(b), "Illustration of a calm, naturally lit home with Zyptol Home products")


def favicon():
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">'
        f'<rect width="64" height="64" rx="16" fill="{FOREST}"/>'
        f'<path d="M18 46C14 28 28 14 48 14C50 34 38 48 18 46Z" fill="{LEAF2}"/>'
        f'<path d="M20 44C27 34 33 28 42 22" stroke="{FOREST}" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>'
    )


def logo_b64():
    import base64
    return base64.b64encode((OUT / "logo.png").read_bytes()).decode()


def og():
    inner = lineup()
    b = [
        '<defs><linearGradient id="ogbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf4e1"/><stop offset="1" stop-color="#e9dcc0"/></linearGradient></defs>',
        '<rect width="1200" height="630" fill="url(#ogbg)"/>',
        '<circle cx="880" cy="200" r="230" fill="#f7e2a8" fill-opacity=".5"/>',
        f'<g transform="translate(610 20) scale(0.74)">{branch(60, 800, 8, 1.6, 8)}{branch(650, 800, -10, 1.5, 8, True)}'
        '<rect x="30" y="602" width="620" height="64" rx="30" fill="#d9d1bd"/>'
        f'{inner}</g>',
        f'<rect x="48" y="40" width="270" height="150" rx="22" fill="#ffffff" fill-opacity=".7"/>'
        f'<image x="64" y="48" width="238" height="132" href="data:image/png;base64,{logo_b64()}"/>',
        f'<text x="64" y="300" font-family="{SERIF}" font-size="56" font-weight="700" fill="{DEEP}">Everyday cleaning,</text>',
        f'<text x="64" y="378" font-family="{SERIF}" font-size="56" font-style="italic" fill="{FOREST}">a more thoughtful</text>',
        f'<text x="64" y="456" font-family="{SERIF}" font-size="56" font-weight="700" fill="{DEEP}">choice.</text>',
        f'<rect x="64" y="510" width="440" height="52" rx="26" fill="{FOREST}"/>',
        f'<text x="284" y="544" text-anchor="middle" font-family="{SANS}" font-size="21" fill="{CREAM}" letter-spacing="1">Launching 4 January 2027</text>',
    ]
    return svg(1200, 630, "".join(b), "Zyptol Home - Everyday cleaning, a more thoughtful choice")


def main():
    for name, fn in [
        ("hero-lineup.svg", hero), ("product-floor-cleaner.svg", floor), ("product-toilet-cleaner.svg", toilet),
        ("product-dishwash-liquid.svg", dish), ("product-glass-cleaner.svg", glass), ("product-hand-wash.svg", hand),
        ("about-home.svg", about), ("og-image.svg", og),
    ]:
        write(name, fn())
    # OG image as PNG (social platforms do not render SVG previews). Logo/favicons are static files in public/img.
    jobs = [
        ("og-image.svg", "og-image.png", 1200, 630),
    ]
    for src, dst, w, h in jobs:
        try:
            subprocess.run(["rsvg-convert", "-w", str(w), "-h", str(h), str(OUT / src), "-o", str(OUT / dst)], check=True)
        except (FileNotFoundError, subprocess.CalledProcessError):
            print(f"! could not rasterise {dst} (install librsvg / rsvg-convert)")
    (OUT / "og-image.svg").unlink(missing_ok=True)
    print("art generated in", OUT)


if __name__ == "__main__":
    main()
