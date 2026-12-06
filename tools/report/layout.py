"""Executive-report layout: dark teal cover, light interiors, section headers, tables and citations.

Owns typography, page furniture and pagination. Knows nothing about experiments or
measurements; build.py passes finished strings and table rows. Fonts are the Bitstream
Vera faces shipped inside the pinned ReportLab package, so no system font is needed.
"""
from pathlib import Path

import reportlab
from reportlab import rl_config
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, CondPageBreak, Flowable, Frame, KeepTogether,
                                NextPageTemplate, PageBreak, PageTemplate, Paragraph, Spacer,
                                Table, TableStyle)

rl_config.invariant = 1  # identical inputs give identical PDF bytes

INK = HexColor("#0F1B2A")
BODY = HexColor("#26323F")
MUTED = HexColor("#5B6873")
RULE = HexColor("#D3D9DD")
TEAL = HexColor("#0E9C8E")
TEAL_DK = HexColor("#0B5A55")
TEAL_LT = HexColor("#DCEFEC")
AMBER = HexColor("#B7791F")
AMBER_LT = HexColor("#F6EBD9")
ZEBRA = HexColor("#F3F5F5")
PAPER = HexColor("#FCFBF9")
COVER_BG = HexColor("#042A2B")
LINK = "#0B7A70"

W, H = letter
ML = MR = 54
CW = W - ML - MR
TOP, BOTTOM = 92, 64


def register_fonts():
    fonts = Path(reportlab.__file__).parent / "fonts"
    for name, file in (("Vera", "Vera.ttf"), ("Vera-Bd", "VeraBd.ttf"), ("Vera-It", "VeraIt.ttf"), ("Vera-BI", "VeraBI.ttf")):
        pdfmetrics.registerFont(TTFont(name, str(fonts / file)))
    pdfmetrics.registerFontFamily("Vera", normal="Vera", bold="Vera-Bd", italic="Vera-It", boldItalic="Vera-BI")


def _style(name, font="Vera", size=9.0, lead=None, color=BODY, **kw):
    return ParagraphStyle(name, fontName=font, fontSize=size, leading=lead or size * 1.45, textColor=color, **kw)


STYLES = {
    "h1": _style("h1", "Vera-Bd", 21, 26, INK, spaceAfter=8),
    "lede": _style("lede", "Vera", 12, 17, INK, spaceAfter=14),
    "h2": _style("h2", "Vera-Bd", 11.5, 15, INK, spaceBefore=6, spaceAfter=5),
    "h3": _style("h3", "Vera-Bd", 9.6, 13, TEAL_DK, spaceBefore=3, spaceAfter=3),
    "body": _style("body", "Vera", 8.9, 13.0, BODY, spaceAfter=7),
    "bullet": _style("bullet", "Vera", 8.9, 12.6, BODY, leftIndent=12, bulletIndent=2, spaceAfter=3),
    "note": _style("note", "Vera", 7.2, 10.0, MUTED, spaceAfter=6),
    "th": _style("th", "Vera-Bd", 7.0, 9.0, TEAL_DK),
    "td": _style("td", "Vera", 7.2, 9.6, BODY),
    "tdb": _style("tdb", "Vera-Bd", 7.2, 9.6, INK),
    "callout": _style("callout", "Vera", 8.6, 12.4, INK),
    "source": _style("source", "Vera", 7.8, 11.0, BODY, leftIndent=18, firstLineIndent=-18, spaceAfter=5),
}


class _Section(Flowable):
    """Zero-size marker naming the section printed in the page header."""

    def __init__(self, name):
        super().__init__()
        self.name = name

    def wrap(self, *_):
        return 0, 0

    def draw(self):
        self.canv._doctemplate.section = self.name


class _Doc(BaseDocTemplate):
    def __init__(self, path, cover, footer, **kw):
        super().__init__(path, pagesize=letter, leftMargin=ML, rightMargin=MR, topMargin=TOP, bottomMargin=BOTTOM, **kw)
        self.cover, self.footer, self.section = cover, footer, ""
        frame = Frame(ML, BOTTOM, CW, H - TOP - BOTTOM, id="body", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        self.addPageTemplates([
            PageTemplate("cover", frames=[Frame(0, 0, W, H, id="cover")], onPage=self._draw_cover),
            PageTemplate("interior", frames=[frame], onPage=self._draw_paper, onPageEnd=self._draw_furniture),
        ])

    def _draw_cover(self, c, _doc):
        cv = self.cover
        c.setFillColor(COVER_BG)
        c.rect(0, 0, W, H, stroke=0, fill=1)
        c.setFillColor(TEAL)
        c.rect(ML, H - 120, 48, 4, stroke=0, fill=1)
        for i, alpha in enumerate((0.20, 0.14, 0.09)):
            c.setFillColor(TEAL, alpha=alpha)
            c.circle(W - 40 - i * 46, 150 + i * 30, 150 - i * 38, stroke=0, fill=1)
        c.setFillAlpha(1)
        c.setFillColor(TEAL_LT)
        c.setFont("Vera-Bd", 8.5)
        c.drawString(ML, H - 150, cv.get("kicker", "").upper())
        title = Paragraph(cv["title"], _style("ct", "Vera-Bd", 27, 33, white))
        _, h = title.wrap(CW - 40, 400)
        title.drawOn(c, ML, H - 180 - h)
        y = H - 196 - h
        if cv.get("subtitle"):
            sub = Paragraph(cv["subtitle"], _style("cs", "Vera", 12.5, 18, TEAL_LT))
            _, sh = sub.wrap(CW - 60, 300)
            sub.drawOn(c, ML, y - sh)
        c.setFont("Vera", 8.5)
        c.setFillColor(TEAL_LT)
        for i, line in enumerate(cv.get("meta", [])):
            c.drawString(ML, 96 - i * 13, line)

    def _draw_paper(self, c, _doc):
        c.setFillColor(PAPER)
        c.rect(0, 0, W, H, stroke=0, fill=1)

    def _draw_furniture(self, c, doc):
        c.setFont("Vera-Bd", 7.6)
        c.setFillColor(INK)
        c.drawString(ML, H - 46, self.section.upper())
        c.setFillColor(TEAL)
        c.rect(ML, H - 57, CW, 1.3, stroke=0, fill=1)
        c.setStrokeColor(RULE)
        c.setLineWidth(0.6)
        c.line(ML, 46, W - MR, 46)
        c.setFont("Vera", 7.0)
        c.setFillColor(MUTED)
        c.drawString(ML, 32, self.footer)
        c.setFont("Vera-Bd", 8.5)
        c.setFillColor(INK)
        c.drawRightString(W - MR, 32, f"{doc.page - 1:02d}")


class Report:
    """Collects flowables section by section and writes the PDF."""

    def __init__(self, path, *, title, subject, author, footer, cover):
        register_fonts()
        self.path, self.footer, self.cover = path, footer, cover
        self.meta = {"title": title, "subject": subject, "author": author}
        self.story = [NextPageTemplate("interior"), PageBreak()]
        self.first = True

    def section(self, name, title=None, lede=None, new_page=True):
        if not self.first and new_page:
            self.story.append(PageBreak())
        self.first = False
        self.story.append(_Section(name))
        if title:
            self.story.append(Paragraph(title, STYLES["h1"]))
        if lede:
            self.story.append(Paragraph(lede, STYLES["lede"]))

    def heading(self, text):
        self.story.append(CondPageBreak(80))
        self.story.append(Paragraph(text, STYLES["h2"]))

    def subheading(self, text):
        self.story.append(Paragraph(text, STYLES["h3"]))

    def paragraph(self, text, style="body"):
        self.story.append(Paragraph(text, STYLES[style]))

    def bullets(self, items):
        for item in items:
            self.story.append(Paragraph(item, STYLES["bullet"], bulletText="•"))
        self.story.append(Spacer(0, 4))

    def callout(self, label, text, kind="hypothesis"):
        fill, edge = (AMBER_LT, AMBER) if kind == "hypothesis" else (TEAL_LT, TEAL)
        cell = Paragraph(f"<b>{label}.</b> {text}", STYLES["callout"])
        t = Table([[cell]], colWidths=[CW])
        t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), fill), ("LINEBEFORE", (0, 0), (0, -1), 2.2, edge),
                               ("LEFTPADDING", (0, 0), (-1, -1), 9), ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                               ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
        self.story += [t, Spacer(0, 8)]

    def table(self, header, rows, widths, title=None, note=None, bold_first=True):
        """header: list of str; rows: list of lists of str; widths: relative column weights."""
        scale = CW / sum(widths)
        data = [[Paragraph(h, STYLES["th"]) for h in header]]
        for row in rows:
            data.append([Paragraph(cell, STYLES["tdb"] if bold_first and i == 0 else STYLES["td"]) for i, cell in enumerate(row)])
        t = Table(data, colWidths=[w * scale for w in widths], repeatRows=1)
        cmds = [("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 4), ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 3.2), ("BOTTOMPADDING", (0, 0), (-1, -1), 3.8),
                ("LINEBELOW", (0, 0), (-1, -1), 0.5, RULE), ("LINEBELOW", (0, 0), (-1, 0), 1.0, TEAL)]
        cmds += [("BACKGROUND", (0, r), (-1, r), ZEBRA) for r in range(2, len(data), 2)]
        t.setStyle(TableStyle(cmds))
        block = [Paragraph(title, STYLES["h3"])] if title else []
        block.append(t)
        if note:
            block += [Spacer(0, 3), Paragraph(note, STYLES["note"])]
        self.story += [KeepTogether(block), Spacer(0, 8)]

    def source_entry(self, anchor, text):
        self.story.append(Paragraph(f'<a name="{anchor}"/>{text}', STYLES["source"]))

    def write(self):
        doc = _Doc(self.path, self.cover, self.footer, **self.meta)
        doc.build(self.story)
