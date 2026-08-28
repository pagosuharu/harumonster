#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ハルモン: 仮ドット絵ジェネレーター

正式なドット絵ができるまでの「プレースホルダー画像」を作ります。
出力はすべて 4 階調のグレースケール + 透明 です。
    0 = 一番明るい (255)
    1 = 明るい灰   (170)
    2 = 暗い灰     (85)
    3 = 一番暗い   (0)
ゲーム側 (src/game/palette.ts) が、この 4 階調を
CSS のカラーテーマに置き換えて表示します。

使い方:
    python3 tools/gen_placeholder_assets.py

正式画像に差し替えるときは、このスクリプトを実行せずに
public/assets/ の中の PNG を直接置き換えてください。
サイズ (16x16 / 128x16 など) だけ合わせれば動きます。
"""

import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "public", "assets")

TONE = {0: 255, 1: 170, 2: 85, 3: 0}
T = 16  # タイルサイズ


def new_img(w, h):
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def px(img, x, y, tone):
    if tone is None:
        return
    v = TONE[tone]
    img.putpixel((x, y), (v, v, v, 255))


def fill(img, x0, y0, x1, y1, tone):
    w, h = img.size
    for y in range(max(0, y0), min(h - 1, y1) + 1):
        for x in range(max(0, x0), min(w - 1, x1) + 1):
            px(img, x, y, tone)


def draw_pattern(img, ox, oy, rows, mapping):
    """rows: 文字列のリスト。mapping: 文字 -> 階調(0-3) または None(透明)"""
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            tone = mapping.get(ch, None)
            if tone is not None:
                px(img, ox + x, oy + y, tone)


# ---------------------------------------------------------------- タイル

def tile_ground():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 1)
    for (x, y) in [(2, 3), (3, 3), (10, 6), (11, 6), (5, 11), (6, 11), (13, 13)]:
        px(im, x, y, 0)
    return im


def tile_flower():
    im = tile_ground()
    for (x, y) in [(6, 6), (8, 6), (7, 5), (7, 7)]:
        px(im, x, y, 0)
    px(im, 7, 6, 3)
    return im


def tile_path():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 0)
    for (x, y) in [(4, 2), (12, 5), (2, 9), (9, 12), (14, 14)]:
        px(im, x, y, 1)
    return im


def tile_tallgrass():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 1)
    for bx in (1, 5, 9, 13):
        for k in range(5):
            px(im, bx, 11 - k, 2)
            px(im, bx + 1, 12 - k, 2)
        px(im, bx, 6, 3)
    for bx in (3, 7, 11):
        for k in range(4):
            px(im, bx, 14 - k, 3)
    return im


def tile_tree():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 1)
    fill(im, 2, 1, 13, 11, 2)
    fill(im, 1, 3, 14, 9, 2)
    for y in range(1, 12):
        for x in range(2, 14):
            if (x + y) % 3 == 0 and 2 < x < 13 and 1 < y < 11:
                px(im, x, y, 3)
    fill(im, 6, 12, 9, 15, 3)
    return im


def tile_water():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 2)
    for y in (2, 6, 10, 14):
        for x in range(0, T, 4):
            px(im, x, y, 1)
            px(im, x + 1, y, 1)
        for x in range(2, T, 4):
            px(im, x, y + 1 if y + 1 < T else y, 3)
    return im


def tile_rock():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 2)
    fill(im, 0, 0, T - 1, 1, 1)
    for y in range(3, T, 5):
        fill(im, 0, y, T - 1, y, 3)
    for x in range(3, T, 6):
        fill(im, x, 3, x, T - 1, 3)
    return im


def tile_roof():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 2)
    for y in range(0, T, 3):
        fill(im, 0, y, T - 1, y, 3)
    for y in range(1, T, 3):
        for x in range(0, T, 2):
            px(im, x, y, 1)
    return im


def tile_wall():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 0)
    fill(im, 0, 0, 0, T - 1, 3)
    fill(im, T - 1, 0, T - 1, T - 1, 3)
    fill(im, 3, 3, 12, 10, 3)
    fill(im, 4, 4, 11, 9, 2)
    fill(im, 7, 3, 8, 10, 3)
    fill(im, 3, 6, 12, 7, 3)
    return im


def tile_door():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 0)
    fill(im, 3, 2, 12, 15, 3)
    fill(im, 4, 3, 11, 15, 1)
    fill(im, 7, 3, 8, 15, 2)
    px(im, 5, 9, 3)
    px(im, 10, 9, 3)
    return im


def tile_sign():
    im = tile_ground()
    fill(im, 2, 3, 13, 10, 3)
    fill(im, 3, 4, 12, 9, 0)
    for y in (5, 7):
        fill(im, 4, y, 11, y, 2)
    fill(im, 7, 11, 8, 15, 3)
    return im


def tile_fence():
    im = tile_ground()
    fill(im, 0, 6, T - 1, 7, 3)
    for x in (2, 8, 14):
        fill(im, x, 3, x, 13, 3)
    return im


def tile_floor():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 0)
    fill(im, 0, T - 1, T - 1, T - 1, 1)
    fill(im, T - 1, 0, T - 1, T - 1, 1)
    return im


def tile_indoorwall():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 1)
    fill(im, 0, T - 2, T - 1, T - 1, 3)
    for x in range(0, T, 4):
        fill(im, x, 0, x, T - 3, 2)
    return im


def tile_table():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 0)
    fill(im, 0, 2, T - 1, 13, 2)
    fill(im, 0, 2, T - 1, 3, 1)
    fill(im, 0, 12, T - 1, 13, 3)
    return im


def tile_sand():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 0)
    for (x, y) in [(3, 4), (11, 2), (6, 9), (13, 12), (1, 13)]:
        px(im, x, y, 1)
        px(im, x + 1, y, 1)
    return im


def tile_shelf():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 3)
    fill(im, 1, 1, 14, 6, 0)
    fill(im, 1, 8, 14, 13, 0)
    for x in range(2, 14, 2):
        fill(im, x, 1, x, 6, 2)
        fill(im, x + 1, 8, x + 1, 13, 2)
    return im


def tile_machine():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 1)
    fill(im, 1, 1, 14, 14, 3)
    fill(im, 3, 3, 12, 8, 0)
    fill(im, 4, 4, 11, 7, 2)
    for x in (4, 7, 10):
        fill(im, x, 11, x + 1, 12, 0)
    return im


def tile_carpet():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 1)
    fill(im, 0, 0, T - 1, 0, 2)
    fill(im, 0, T - 1, T - 1, T - 1, 2)
    for x in range(1, T, 3):
        px(im, x, 4, 0)
        px(im, x + 1, 11, 0)
    return im


def tile_stairs():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 0)
    for i, y in enumerate(range(1, 15, 4)):
        fill(im, 1 + i * 2, y, 14, y + 3, 2)
        fill(im, 1 + i * 2, y, 14, y, 3)
    return im


def tile_boulder():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 1)
    fill(im, 2, 3, 13, 14, 2)
    fill(im, 3, 2, 12, 3, 2)
    fill(im, 1, 5, 14, 12, 2)
    for (x, y) in [(4, 5), (5, 6), (10, 7), (11, 8), (6, 11), (7, 12)]:
        px(im, x, y, 3)
    fill(im, 2, 14, 13, 15, 3)
    fill(im, 4, 4, 6, 5, 0)
    return im


def tile_lever():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 0)
    fill(im, 3, 11, 12, 14, 3)
    fill(im, 4, 12, 11, 13, 2)
    fill(im, 7, 3, 8, 12, 3)
    fill(im, 5, 1, 10, 4, 3)
    fill(im, 6, 2, 9, 3, 1)
    return im


def tile_gymfloor():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 2)
    fill(im, 0, 0, T - 1, 0, 3)
    fill(im, 0, 0, 0, T - 1, 3)
    for y in range(2, T, 4):
        for x in range(2, T, 4):
            px(im, x, y, 1)
            px(im, x + 1, y + 1, 1)
    return im


def tile_ice():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 0)
    fill(im, 0, 0, T - 1, 0, 1)
    fill(im, 0, T - 1, T - 1, T - 1, 1)
    for i in range(0, T, 5):
        for k in range(4):
            px(im, (i + k) % T, (3 + k) % T, 1)
            px(im, (i + k + 8) % T, (10 + k) % T, 1)
    return im


def tile_warppad():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 3)
    fill(im, 2, 2, 13, 13, 2)
    fill(im, 4, 4, 11, 11, 0)
    fill(im, 6, 6, 9, 9, 3)
    px(im, 2, 2, 3)
    px(im, 13, 13, 3)
    return im


def tile_snow():
    im = new_img(T, T)
    fill(im, 0, 0, T - 1, T - 1, 0)
    for (x, y) in [(3, 4), (11, 2), (6, 9), (13, 12), (1, 13), (8, 6)]:
        px(im, x, y, 1)
        px(im, x + 1, y + 1, 1)
    return im


# タイル並び順 = src/data/tiles.ts の tileIndex と一致させること
TILES = [
    ("ground", tile_ground),        # 0
    ("flower", tile_flower),        # 1
    ("path", tile_path),            # 2
    ("tallgrass", tile_tallgrass),  # 3
    ("tree", tile_tree),            # 4
    ("water", tile_water),          # 5
    ("rock", tile_rock),            # 6
    ("roof", tile_roof),            # 7
    ("wall", tile_wall),            # 8
    ("door", tile_door),            # 9
    ("sign", tile_sign),            # 10
    ("fence", tile_fence),          # 11
    ("floor", tile_floor),          # 12
    ("indoorwall", tile_indoorwall),# 13
    ("table", tile_table),          # 14
    ("sand", tile_sand),            # 15
    ("shelf", tile_shelf),          # 16
    ("machine", tile_machine),      # 17
    ("carpet", tile_carpet),        # 18
    ("stairs", tile_stairs),        # 19
    ("boulder", tile_boulder),      # 20
    ("lever", tile_lever),          # 21
    ("gymfloor", tile_gymfloor),    # 22
    ("ice", tile_ice),              # 23
    ("warppad", tile_warppad),      # 24
    ("snow", tile_snow),            # 25
]


def build_tileset():
    cols = 8
    rows = (len(TILES) + cols - 1) // cols
    sheet = new_img(cols * T, rows * T)
    for i, (_, fn) in enumerate(TILES):
        sheet.paste(fn(), ((i % cols) * T, (i // cols) * T))
    out = os.path.join(ASSETS, "tiles", "tileset.png")
    sheet.save(out)
    print("tileset:", out, sheet.size, len(TILES), "tiles")


# ------------------------------------------------------------ 人物スプライト
# K=輪郭 H=髪 S=肌 B=服 .=透明

POSE_DOWN = [
    "................",
    "................",
    "....KKKKKK......",
    "...KHHHHHHK.....",
    "...KHHHHHHK.....",
    "...KHSSSSHK.....",
    "...KSKSSKSK.....",
    "...KSSSSSSK.....",
    "....KSSSSK......",
    "...KKKKKKKK.....",
    "..KBBBBBBBBK....",
    "..KBBBBBBBBK....",
    "..KSBBBBBBSK....",
    "..KKBBBBBBKK....",
    "....KBBBBK......",
    "....KK..KK......",
]

POSE_UP = [
    "................",
    "................",
    "....KKKKKK......",
    "...KHHHHHHK.....",
    "...KHHHHHHK.....",
    "...KHHHHHHK.....",
    "...KHHHHHHK.....",
    "...KHHHHHHK.....",
    "....KHHHHK......",
    "...KKKKKKKK.....",
    "..KBBBBBBBBK....",
    "..KBBBBBBBBK....",
    "..KSBBBBBBSK....",
    "..KKBBBBBBKK....",
    "....KBBBBK......",
    "....KK..KK......",
]

POSE_SIDE = [
    "................",
    "................",
    "....KKKKKK......",
    "...KHHHHHHK.....",
    "...KHHHHHHK.....",
    "...KHSSSSHK.....",
    "...KSKSSSSK.....",
    "...KSSSSSSK.....",
    "....KSSSSK......",
    "...KKKKKKKK.....",
    "...KBBBBBBK.....",
    "..KSBBBBBBK.....",
    "..KSBBBBBBK.....",
    "...KBBBBBBK.....",
    "....KBBBBK......",
    ".....KKKK.......",
]

for _p in (POSE_DOWN, POSE_UP, POSE_SIDE):
    assert len(_p) == 16 and all(len(r) == 16 for r in _p), "ポーズは16x16にしてください"


def shift_legs(rows, dx):
    """下3行を左右にずらして歩行フレームを作る"""
    out = list(rows[:13])
    for row in rows[13:]:
        if dx > 0:
            out.append("." * dx + row[:-dx])
        else:
            out.append(row[-dx:] + "." * (-dx))
    return out


def mirror(rows):
    return [r[::-1] for r in rows]


def render_pose(rows, colors):
    im = new_img(T, T)
    draw_pattern(im, 0, 0, rows, colors)
    return im


def build_person(name, hair, skin, body):
    """8フレーム (下0,下1,上0,上1,左0,左1,右0,右1) の 128x16 スプライトシート"""
    colors = {"K": 3, "H": hair, "S": skin, "B": body}
    frames = [
        POSE_DOWN, shift_legs(POSE_DOWN, 1),
        POSE_UP, shift_legs(POSE_UP, -1),
        POSE_SIDE, shift_legs(POSE_SIDE, 1),
        mirror(POSE_SIDE), mirror(shift_legs(POSE_SIDE, 1)),
    ]
    sheet = new_img(T * 8, T)
    for i, f in enumerate(frames):
        sheet.paste(render_pose(f, colors), (i * T, 0))
    out = os.path.join(ASSETS, "trainers", name + ".png")
    sheet.save(out)
    print("person:", out)


# でんせつ / まぼろしの モンスターの フィールドすがた
AMATSUO_POSE = [
    "................",
    ".......KK.......",
    "......KHHK......",
    ".....KHHHHK.....",
    "....KHSHHSHK....",
    "....KHHHHHHK....",
    ".....KHHHHK.....",
    "...KKHHHHHHKK...",
    "..KHHHHHHHHHHK..",
    "..KHHHHHHHHHHK..",
    "...KHHHHHHHHK...",
    "....KHHHHHHK....",
    ".....KHHHHK.....",
    "......KHHK......",
    ".......KK.......",
    "................",
]


def build_amatsuo():
    colors = {"K": 3, "H": 0, "S": 3, "B": 0}
    frames = []
    for i in range(8):
        rows = AMATSUO_POSE
        # ふわふわ うくように 1ドット うえした させる
        if i % 2 == 1:
            rows = ["................"] + rows[:-1]
        frames.append(rows)
    sheet = new_img(T * 8, T)
    for i, f in enumerate(frames):
        sheet.paste(render_pose(f, colors), (i * T, 0))
    out = os.path.join(ASSETS, "trainers", "amatsuo.png")
    sheet.save(out)
    print("person:", out)


PEOPLE = [
    # name,          hair, skin, body
    ("player",          2, 0, 1),
    ("rival_ren",       3, 0, 0),
    ("prof_haru",       0, 1, 0),
    ("mom",             1, 0, 2),
    ("villager_a",      2, 0, 2),
    ("villager_b",      1, 0, 1),
    ("boy",             3, 0, 1),
    ("girl",            1, 0, 0),
]


# ------------------------------------------------------------------ アイコン

def build_icons():
    """PWA 用アイコン。ゲーム画面と同じ緑がかった液晶色で「ハ」を描く。"""
    glyph = [
        "..........XX....",
        ".........XX.....",
        "........XX......",
        ".XX....XX.......",
        "..XX..XX........",
        "...XXXX.........",
        "....XX..........",
        "....XX..........",
        "...XXXX.........",
        "..XX..XX........",
        ".XX....XX.......",
        "XX......XX......",
        "X........XX.....",
        "..........XX....",
        "...........XX...",
        "................",
    ]
    for size in (192, 512):
        s = size // 16
        im = Image.new("RGB", (size, size), (224, 248, 208))
        for y, row in enumerate(glyph):
            for x, ch in enumerate(row):
                if ch == "X":
                    for dy in range(s):
                        for dx in range(s):
                            im.putpixel((x * s + dx, y * s + dy), (8, 24, 32))
        out = os.path.join(ROOT, "public", "icons", "icon-%d.png" % size)
        im.save(out)
        print("icon:", out)


def main():
    build_tileset()
    for p in PEOPLE:
        build_person(*p)
    build_amatsuo()
    build_icons()


# ------------------------------------------------------- モンスター (32x32)

def _rand(seed):
    """おなじ ばんごうなら いつも おなじ すがたに なる かんたんな らんすう"""
    state = [seed * 2654435761 % 2147483647]

    def nxt(n):
        state[0] = (state[0] * 1103515245 + 12345) % 2147483647
        return state[0] % n

    return nxt


def monster_sprite(no, types, big):
    from PIL import ImageDraw
    S = 32
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    r = _rand(no)

    body_tone = 1 if r(2) == 0 else 2
    C = {t: (TONE[t], TONE[t], TONE[t], 255) for t in TONE}
    OUT = C[3]
    BODY = C[body_tone]
    LIGHT = C[0]

    prim = types[0]
    scale = 1.0 if big else 0.75
    bw = max(6, int(10 * scale))
    bh = max(5, int(8 * scale))
    cx, cy = 16, 21

    # タイプごとの とくちょう (からだの うしろに えがく)
    if "ひこう" in types:
        d.polygon([(cx - bw, cy - 3), (cx - bw - 5, cy - 11), (cx - 2, cy - 5)], fill=BODY, outline=OUT)
        d.polygon([(cx + bw, cy - 3), (cx + bw + 5, cy - 11), (cx + 2, cy - 5)], fill=BODY, outline=OUT)
    if prim in ("みず", "こおり"):
        d.polygon([(cx + bw - 2, cy), (cx + bw + 4, cy - 5), (cx + bw + 4, cy + 5)], fill=BODY, outline=OUT)
    if prim == "ほのお":
        d.polygon([(cx + bw - 1, cy + 2), (cx + bw + 4, cy - 4), (cx + bw + 2, cy + 5)], fill=LIGHT, outline=OUT)
    if prim in ("むし", "ドラゴン", "いわ"):
        d.polygon([(cx - 4, cy - bh - 8), (cx - 1, cy - bh - 14), (cx + 2, cy - bh - 8)], fill=BODY, outline=OUT)

    # あし
    if r(2) == 0:
        d.rectangle([cx - bw + 2, cy + bh - 2, cx - bw + 6, cy + bh + 3], fill=BODY, outline=OUT)
        d.rectangle([cx + bw - 6, cy + bh - 2, cx + bw - 2, cy + bh + 3], fill=BODY, outline=OUT)
    else:
        d.ellipse([cx - 8, cy + bh - 3, cx - 2, cy + bh + 3], fill=BODY, outline=OUT)
        d.ellipse([cx + 2, cy + bh - 3, cx + 8, cy + bh + 3], fill=BODY, outline=OUT)

    # からだ
    d.ellipse([cx - bw, cy - bh, cx + bw, cy + bh], fill=BODY, outline=OUT)
    d.ellipse([cx - bw + 3, cy - 1, cx - bw + 8, cy + 5], fill=LIGHT)
    if r(3) == 0:
        d.point((cx + 3, cy + 1), fill=OUT)
        d.point((cx + 5, cy + 3), fill=OUT)

    # あたま
    hr = max(5, int(7 * scale))
    hx = cx
    hy = cy - bh - hr + 4
    ear = r(3)
    if ear == 0:
        d.polygon([(hx - hr + 1, hy - 2), (hx - hr - 1, hy - hr - 3), (hx - 1, hy - hr + 2)], fill=BODY, outline=OUT)
        d.polygon([(hx + hr - 1, hy - 2), (hx + hr + 1, hy - hr - 3), (hx + 1, hy - hr + 2)], fill=BODY, outline=OUT)
    elif ear == 1:
        d.ellipse([hx - hr - 2, hy - hr - 1, hx - hr + 3, hy - hr + 4], fill=BODY, outline=OUT)
        d.ellipse([hx + hr - 3, hy - hr - 1, hx + hr + 2, hy - hr + 4], fill=BODY, outline=OUT)
    d.ellipse([hx - hr, hy - hr, hx + hr, hy + hr], fill=BODY, outline=OUT)

    # め と くち
    ey = hy - 1
    d.rectangle([hx - 4, ey - 2, hx - 3, ey], fill=OUT)
    d.rectangle([hx + 3, ey - 2, hx + 4, ey], fill=OUT)
    d.point((hx - 4, ey - 2), fill=LIGHT)
    d.point((hx + 3, ey - 2), fill=LIGHT)
    d.rectangle([hx - 1, ey + 3, hx + 1, ey + 3], fill=OUT)
    return im


def build_monsters():
    """src/data/monsters.ts から No. と タイプを よみとって 77まい つくる"""
    import re
    src = open(os.path.join(ROOT, "src", "data", "monsters.ts"), encoding="utf-8").read()
    out_dir = os.path.join(ASSETS, "monsters")
    count = 0
    for m in re.finditer(r"no:\s*(\d+),\s*name:\s*'([^']+)',\s*types:\s*\[([^\]]+)\],\s*base:\s*\[([^\]]+)\]", src):
        no = int(m.group(1))
        types = [t.strip().strip("'") for t in m.group(3).split(",")]
        total = sum(int(v) for v in m.group(4).split(","))
        im = monster_sprite(no, types, total >= 400)
        im.save(os.path.join(out_dir, "monster_%03d.png" % no))
        count += 1
    print("monsters:", count, "->", out_dir)


def build_ui():
    from PIL import ImageDraw
    im = new_img(16, 16)
    d = ImageDraw.Draw(im)
    black = (0, 0, 0, 255)
    d.ellipse([1, 1, 14, 14], fill=(TONE[0],) * 3 + (255,), outline=black)
    d.rectangle([2, 2, 13, 7], fill=(TONE[2],) * 3 + (255,))
    d.ellipse([1, 1, 14, 14], outline=black)
    d.rectangle([1, 7, 14, 8], fill=black)
    d.ellipse([6, 5, 10, 10], fill=(TONE[0],) * 3 + (255,), outline=black)
    out = os.path.join(ASSETS, "ui", "ball.png")
    im.save(out)
    print("ui:", out)


if __name__ == "__main__":
    main()
    build_monsters()
    build_ui()
    print("完了")
