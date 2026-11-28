from pathlib import Path
from math import sin, cos, pi, exp
from PIL import Image, ImageDraw, ImageFont
import random

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "img"
OUT.mkdir(parents=True, exist_ok=True)
BG = "#111311"
PANEL = "#191c18"
INK = "#f3f0e9"
MUTED = "#a3a59d"
GOLD = "#d9b46a"
RED = "#e5484d"


def font(size, serif=False, bold=False):
    name = "DejaVuSerif.ttf" if serif else ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf")
    return ImageFont.truetype(name, size)


def coin(draw, cx, cy, radius):
    draw.ellipse((cx-radius, cy-radius, cx+radius, cy+radius), fill=GOLD, outline="#70511f", width=5)
    draw.ellipse((cx-radius+14, cy-radius+14, cx+radius-14, cy+radius-14), outline="#70511f", width=3)
    draw.text((cx, cy-8), "LWF", font=font(int(radius*.45), serif=True, bold=True), fill="#5e451e", anchor="mm")
    draw.text((cx, cy+radius*.48), "DECISION", font=font(int(radius*.12), bold=True), fill="#5e451e", anchor="mm")


def network(draw, box, seed=42):
    rng = random.Random(seed)
    x0, y0, x1, y1 = box
    points = []
    for i in range(22):
        angle = i / 22 * 2*pi
        points.append(((x0+x1)/2 + cos(angle)*(x1-x0)*(.30+rng.random()*.08), (y0+y1)/2 + sin(angle)*(y1-y0)*(.30+rng.random()*.08)))
    for i, point in enumerate(points):
        for step in (1, 2):
            other = points[(i+step) % len(points)]
            draw.line((*point, *other), fill="#50564d", width=2)
        if i % 7 == 0:
            other = points[(i+9) % len(points)]
            draw.line((*point, *other), fill="#50564d", width=2)
    for i, (x, y) in enumerate(points):
        color = RED if i in (2, 3, 4, 9) else INK
        r = 7 if color == RED else 4
        draw.ellipse((x-r, y-r, x+r, y+r), fill=color)


def bars(draw, box):
    x0, y0, x1, y1 = box
    rng = random.Random(8)
    for row in range(5):
        for col in range(8):
            x = x0 + 25 + col*(x1-x0-50)/8
            base = y1 - 25 - row*12
            height = 15 + rng.random()*45
            draw.rectangle((x, base-height, x+13, base), fill=GOLD if (row+col)%4 else "#e5c988")


def surface(draw, box):
    x0, y0, x1, y1 = box
    width, height = x1-x0, y1-y0
    def level(x, z):
        return 1.5*exp(-((x+.8)**2+(z+.5)**2)/.8) + 1.1*exp(-((x-.9)**2+(z-.7)**2)/.5)
    for row in range(22):
        z = -1.6 + row/21*3.2
        points = []
        for col in range(45):
            x = -2.2 + col/44*4.4
            px = x0 + width*.15 + col/44*width*.7 + row*2
            py = y1 - 35 - row*6 - level(x, z)*45
            points.append((px, py))
        draw.line(points, fill="#a3a59d", width=1)
    draw.ellipse((x0+width*.38-10, y0+height*.20-10, x0+width*.38+10, y0+height*.20+10), fill=RED)


def panel(draw, box, number, title, caption):
    x0, y0, x1, y1 = box
    draw.rounded_rectangle(box, radius=18, fill=PANEL, outline="#343832", width=2)
    draw.text((x0+26, y0+22), f"{number} / {title.upper()}", font=font(17, bold=True), fill=GOLD)
    draw.text((x0+26, y1-64), caption, font=font(25, serif=True), fill=INK)


poster = Image.new("RGB", (1600, 1000), BG)
d = ImageDraw.Draw(poster)
d.text((70, 45), "DECISION UNDER UNCERTAINTY", font=font(20, bold=True), fill=GOLD)
d.text((70, 82), "Money → People → Data → Decision", font=font(43, serif=True), fill=INK)
boxes = [(60,165,780,535),(820,165,1540,535),(60,575,780,945),(820,575,1540,945)]
panel(d, boxes[0], "01", "Money", "How money moves under stress.")
panel(d, boxes[1], "02", "People", "How one rumor turns into a run.")
panel(d, boxes[2], "03", "Data", "Evidence, updated every week.")
panel(d, boxes[3], "04", "Decision", "The best move under uncertainty.")
coin(d, 420, 315, 93)
network(d, (880,210,1480,455))
bars(d, (120,640,720,845))
surface(d, (875,625,1480,865))
poster.save(OUT / "hero-poster.webp", "WEBP", quality=88, method=6)

og = Image.new("RGB", (1200, 630), BG)
d = ImageDraw.Draw(og)
d.text((64, 54), "LAM WAN FUNG (ERIC)", font=font(20, bold=True), fill=GOLD)
d.text((64, 118), "Better data.", font=font(59, serif=True), fill=INK)
d.text((64, 190), "Better decisions.", font=font(59, serif=True), fill=INK)
d.text((67, 293), "Decision Analytics · FinTech · AI Agents", font=font(21), fill=MUTED)
d.line((64,354,1136,354), fill="#343832", width=2)
for x, number, title in [(64,"01","MONEY"),(334,"02","PEOPLE"),(604,"03","DATA"),(874,"04","DECISION")]:
    d.text((x,390), number, font=font(17,bold=True), fill=RED)
    d.text((x,424), title, font=font(18,bold=True), fill=INK)
coin(d, 146, 531, 50)
network(d, (292,460,510,604), seed=7)
bars(d, (575,465,810,600))
surface(d, (840,465,1135,600))
og.save(OUT / "og.png", optimize=True)
print(f"Generated {OUT / 'hero-poster.webp'} and {OUT / 'og.png'}")
