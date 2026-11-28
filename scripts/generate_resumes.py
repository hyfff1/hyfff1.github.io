from pathlib import Path
import json
import os
from html import escape
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether

ROOT = Path(__file__).resolve().parents[1]
CONTENT = json.loads((ROOT / 'src/content/content.json').read_text(encoding='utf-8'))
OUT = ROOT / 'public/resume'
OUT.mkdir(parents=True, exist_ok=True)

regular = os.environ.get('DAIMON_CJK_FONT_REGULAR')
bold = os.environ.get('DAIMON_CJK_FONT_BOLD')
if regular and bold:
    pdfmetrics.registerFont(TTFont('DaimonCJK', regular))
    pdfmetrics.registerFont(TTFont('DaimonCJK-Bold', bold))
    pdfmetrics.registerFontFamily('DaimonCJK', normal='DaimonCJK', bold='DaimonCJK-Bold')

INK = HexColor('#171717')
MUTED = HexColor('#51514e')
ACCENT = HexColor('#b9343a')


def styles_for(lang):
    chinese = lang == 'zh'
    normal = 'DaimonCJK' if chinese else 'Helvetica'
    strong = 'DaimonCJK-Bold' if chinese else 'Helvetica-Bold'
    base = dict(fontName=normal, textColor=INK, fontSize=9.4, leading=13.2, spaceAfter=2.5)
    return {
        'name': ParagraphStyle('name', fontName=strong, fontSize=22, leading=24, textColor=INK, spaceAfter=4),
        'role': ParagraphStyle('role', parent=ParagraphStyle('role-base', **base), fontSize=10.2, leading=13.5, textColor=ACCENT, spaceAfter=4),
        'section': ParagraphStyle('section', fontName=strong, fontSize=11, leading=13, textColor=INK, spaceBefore=7, spaceAfter=4, borderColor=HexColor('#d8d4cc'), borderWidth=0, borderPadding=0),
        'body': ParagraphStyle('body', **base),
        'item': ParagraphStyle('item', parent=ParagraphStyle('item-base', **base), fontName=strong, fontSize=9.8, leading=13.2, spaceBefore=2),
        'muted': ParagraphStyle('muted', parent=ParagraphStyle('muted-base', **base), textColor=MUTED, fontSize=8.8, leading=12),
    }


def p(text, style):
    return Paragraph(escape(text).replace('\n', '<br/>'), style)


def build(lang, filename):
    c = CONTENT[lang]
    s = styles_for(lang)
    labels = {
        'summary': 'PROFESSIONAL SUMMARY' if lang == 'en' else '职业概述',
        'education': 'EDUCATION' if lang == 'en' else '教育',
        'experience': 'EXPERIENCE' if lang == 'en' else '经历',
        'projects': 'PROJECTS' if lang == 'en' else '项目',
        'skills': 'SKILLS' if lang == 'en' else '技能',
    }
    story = [
        p(c['identity']['name'], s['name']),
        p(c['identity']['role'], s['role']),
        p(f"{c['identity']['location']} · {c['identity']['email']} · github.com/hyfff1", s['muted']),
        p(labels['summary'], s['section']),
        p(c['about']['lead'], s['body']),
        p(labels['education'], s['section']),
    ]
    for item in c['education']['items']:
        story.append(KeepTogether([
            p(f"{item['school']} · {item['date']}", s['item']),
            p(item['degree'], s['body']),
        ]))
    story.append(p(labels['experience'], s['section']))
    for item in c['experience']['items']:
        parts = [p(f"{item['title']} · {item['date']}", s['item']), p(item['type'], s['muted'])]
        parts += [p(f"• {bullet}", s['body']) for bullet in item['bullets'] if '[待填]' not in bullet]
        story.append(KeepTogether(parts))
    story.append(p(labels['projects'], s['section']))
    for item in c['projects']['items']:
        parts = [p(item['title'], s['item']), p(item['approach'], s['body'])]
        real_metrics = [f"{metric['label']}: {metric['value']}" for metric in item['metrics'] if '[待填]' not in metric['value']]
        if real_metrics:
            parts.append(p(' · '.join(real_metrics), s['body']))
        story.append(KeepTogether(parts))
    story.append(p(labels['skills'], s['section']))
    for group in c['about']['skills']:
        story.append(p(f"{group['name']}: {group['items'].split(' — ')[0]}", s['body']))
    story.append(p(c['about']['languages'], s['body']))

    doc = SimpleDocTemplate(
        str(OUT / filename), pagesize=A4,
        leftMargin=16 * mm, rightMargin=16 * mm,
        topMargin=13 * mm, bottomMargin=12 * mm,
        title=f"{c['identity']['name']} — Résumé",
        author=c['identity']['name'], subject=c['identity']['role'],
    )
    doc.build(story)
    print(OUT / filename)


build('en', 'LAM_Wan_Fung_Resume_EN.pdf')
build('zh', 'LAM_Wan_Fung_Resume_CN.pdf')
