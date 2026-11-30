# -*- coding: utf-8 -*-
"""Convert BAO_CAO_DO_AN_GLOWSKIN.md -> .docx (Times New Roman, A4)."""
from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Cm, Pt

ROOT = Path(__file__).resolve().parent
MD_PATH = ROOT / "BAO_CAO_DO_AN_GLOWSKIN.md"
OUT_PATH = ROOT / "BAO_CAO_DO_AN_GLOWSKIN.docx"


def set_run_font(run, size=13, bold=False, italic=False, name="Times New Roman"):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic


def add_para(
    doc,
    text,
    *,
    size=13,
    bold=False,
    italic=False,
    align="left",
    space_after=6,
    space_before=0,
    first_line=False,
    left_indent=None,
):
    p = doc.add_paragraph()
    align_map = {
        "center": WD_ALIGN_PARAGRAPH.CENTER,
        "right": WD_ALIGN_PARAGRAPH.RIGHT,
        "justify": WD_ALIGN_PARAGRAPH.JUSTIFY,
        "left": WD_ALIGN_PARAGRAPH.LEFT,
    }
    p.alignment = align_map.get(align, WD_ALIGN_PARAGRAPH.LEFT)
    pf = p.paragraph_format
    pf.space_after = Pt(space_after)
    pf.space_before = Pt(space_before)
    pf.line_spacing = 1.5
    if first_line:
        pf.first_line_indent = Cm(1)
    if left_indent is not None:
        pf.left_indent = Cm(left_indent)

    parts = re.split(r"(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)", text)
    for part in parts:
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            run = p.add_run(part[2:-2])
            set_run_font(run, size=size, bold=True)
        elif part.startswith("*") and part.endswith("*"):
            run = p.add_run(part[1:-1])
            set_run_font(run, size=size, italic=True)
        elif part.startswith("`") and part.endswith("`"):
            run = p.add_run(part[1:-1])
            set_run_font(run, size=size, name="Consolas")
        else:
            run = p.add_run(part)
            set_run_font(run, size=size, bold=bold, italic=italic)
    return p


def add_heading_custom(doc, text, level=1):
    sizes = {1: 16, 2: 14, 3: 13}
    size = sizes.get(level, 13)
    align = "center" if level == 1 else "left"
    return add_para(
        doc,
        text,
        size=size,
        bold=True,
        align=align,
        space_before=12,
        space_after=8,
    )


def flush_table(doc, table_buf):
    if not table_buf:
        return []
    rows = []
    for row in table_buf:
        cells = [c.strip() for c in row.strip().strip("|").split("|")]
        if cells and all(re.match(r"^:?-+:?$", c.replace(" ", "")) for c in cells):
            continue
        rows.append(cells)
    if not rows:
        return []
    cols = max(len(r) for r in rows)
    table = doc.add_table(rows=len(rows), cols=cols)
    table.style = "Table Grid"
    for ri, row in enumerate(rows):
        for ci in range(cols):
            cell_text = row[ci] if ci < len(row) else ""
            cell_text = re.sub(r"\*\*([^*]+)\*\*", r"\1", cell_text)
            cell = table.rows[ri].cells[ci]
            cell.text = ""
            p = cell.paragraphs[0]
            run = p.add_run(cell_text)
            set_run_font(run, size=12, bold=(ri == 0))
    doc.add_paragraph()
    return []


def main():
    text = MD_PATH.read_text(encoding="utf-8")
    doc = Document()
    for section in doc.sections:
        section.page_width = Cm(21)
        section.page_height = Cm(29.7)
        section.left_margin = Cm(3)
        section.right_margin = Cm(2)
        section.top_margin = Cm(2)
        section.bottom_margin = Cm(2)

    lines = text.splitlines()
    i = 0
    in_code = False
    code_buf: list[str] = []
    table_buf: list[str] = []

    while i < len(lines):
        line = lines[i]

        if line.strip().startswith("```"):
            if in_code:
                code_text = "\n".join(code_buf)
                p = doc.add_paragraph()
                p.paragraph_format.left_indent = Cm(0.5)
                run = p.add_run(code_text)
                set_run_font(run, size=10, name="Consolas")
                code_buf = []
                in_code = False
            else:
                in_code = True
            i += 1
            continue

        if in_code:
            code_buf.append(line)
            i += 1
            continue

        if line.strip().startswith("|"):
            table_buf.append(line)
            i += 1
            if i >= len(lines) or not lines[i].strip().startswith("|"):
                table_buf = flush_table(doc, table_buf)
            continue

        if table_buf:
            table_buf = flush_table(doc, table_buf)

        if not line.strip() or re.match(r"^-{3,}$", line.strip()):
            i += 1
            continue

        m = re.match(r"^(#{1,6})\s+(.*)$", line)
        if m:
            level = min(len(m.group(1)), 3)
            content = re.sub(r"\*\*([^*]+)\*\*", r"\1", m.group(2).strip())
            add_heading_custom(doc, content, level)
            i += 1
            continue

        if line.strip().startswith(">"):
            content = re.sub(r"^>\s?", "", line.strip())
            add_para(doc, content, size=12, italic=True, align="justify")
            i += 1
            continue

        if re.match(r"^[-*]\s+", line.strip()) or re.match(r"^\d+\.\s+", line.strip()):
            content = re.sub(r"^[-*]\s+", "", line.strip())
            content = re.sub(r"^\d+\.\s+", "", content)
            add_para(doc, "• " + content, size=13, align="justify", space_after=3, left_indent=0.75)
            i += 1
            continue

        add_para(doc, line.strip(), size=13, align="justify", first_line=True)
        i += 1

    if table_buf:
        flush_table(doc, table_buf)

    doc.save(str(OUT_PATH))
    print("WROTE_OK")
    print(OUT_PATH.stat().st_size)


if __name__ == "__main__":
    main()
