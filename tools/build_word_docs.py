from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
OUT = DOCS / "word"

ACCENT = RGBColor(12, 116, 137)
MUTED = RGBColor(82, 96, 110)
DARK = RGBColor(30, 41, 59)
LIGHT_FILL = "EAF7FA"
HEADER_FILL = "DDF3F7"
BORDER = "B8CBD2"


DOCUMENTS = [
    {
        "source": DOCS / "SRS.md",
        "target": OUT / "Medimate_SRS.docx",
        "title": "Software Requirements Specification",
        "subtitle": "Medimate safety-first AI medical companion",
        "label": "Medimate SRS",
    },
    {
        "source": DOCS / "FUNCTIONALITY.md",
        "target": OUT / "Medimate_Functionality.docx",
        "title": "Functionality Document",
        "subtitle": "Core features, user flows, and product intent",
        "label": "Medimate Functionality",
    },
    {
        "source": DOCS / "TECH_STACK.md",
        "target": OUT / "Medimate_Tech_Stack.docx",
        "title": "Technology Stack Document",
        "subtitle": "Frameworks, services, tools, and architecture choices",
        "label": "Medimate Tech Stack",
    },
]


def set_cell_shading(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_border(cell, color: str = BORDER) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = tc_pr.first_child_found_in("w:tcBorders")
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge in ("top", "left", "bottom", "right"):
        tag = f"w:{edge}"
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), "6")
        element.set(qn("w:space"), "0")
        element.set(qn("w:color"), color)


def set_cell_margins(cell, top=90, start=130, bottom=90, end=130) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for name, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{name}"))
        if node is None:
            node = OxmlElement(f"w:{name}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_repeat_table_header(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def set_fixed_cell_width(cell, width_dxa: int) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_w = tc_pr.first_child_found_in("w:tcW")
    if tc_w is None:
        tc_w = OxmlElement("w:tcW")
        tc_pr.append(tc_w)
    tc_w.set(qn("w:w"), str(width_dxa))
    tc_w.set(qn("w:type"), "dxa")


def configure_styles(doc: Document) -> None:
    styles = doc.styles

    normal = styles["Normal"]
    normal.font.name = "Arial"
    normal.font.size = Pt(11)
    normal.font.color.rgb = DARK
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.08

    title = styles["Title"]
    title.font.name = "Arial"
    title.font.size = Pt(25)
    title.font.bold = True
    title.font.color.rgb = ACCENT
    title.paragraph_format.space_after = Pt(3)

    subtitle = styles["Subtitle"]
    subtitle.font.name = "Arial"
    subtitle.font.size = Pt(12)
    subtitle.font.color.rgb = MUTED
    subtitle.paragraph_format.space_after = Pt(14)

    for name, size, before, after, color in [
        ("Heading 1", 17, 16, 7, ACCENT),
        ("Heading 2", 14, 12, 5, DARK),
        ("Heading 3", 12, 9, 4, DARK),
    ]:
        style = styles[name]
        style.font.name = "Arial"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = color
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True

    for name in ("List Bullet", "List Number"):
        style = styles[name]
        style.font.name = "Arial"
        style.font.size = Pt(11)
        style.paragraph_format.space_after = Pt(4)


def add_header_footer(doc: Document, label: str) -> None:
    section = doc.sections[0]
    header = section.header
    header_para = header.paragraphs[0]
    header_para.text = label
    header_para.alignment = WD_ALIGN_PARAGRAPH.LEFT
    header_para.runs[0].font.name = "Arial"
    header_para.runs[0].font.size = Pt(9)
    header_para.runs[0].font.color.rgb = MUTED
    p_pr = header_para._p.get_or_add_pPr()
    border = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "4")
    bottom.set(qn("w:space"), "4")
    bottom.set(qn("w:color"), "B8CBD2")
    border.append(bottom)
    p_pr.append(border)

    footer_para = section.footer.paragraphs[0]
    footer_para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    footer_para.add_run("Page ")
    add_field(footer_para, "PAGE")
    footer_para.runs[0].font.name = "Arial"
    footer_para.runs[0].font.size = Pt(9)
    footer_para.runs[0].font.color.rgb = MUTED


def add_field(paragraph, field_name: str) -> None:
    run = paragraph.add_run()
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = f" {field_name} "
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_end)


def add_cover(doc: Document, title: str, subtitle: str, label: str) -> None:
    title_para = doc.add_paragraph(style="Title")
    title_para.add_run(title)

    subtitle_para = doc.add_paragraph(style="Subtitle")
    subtitle_para.add_run(subtitle)

    meta = doc.add_table(rows=3, cols=2)
    meta.alignment = WD_TABLE_ALIGNMENT.LEFT
    meta.autofit = False
    widths = [2200, 7160]
    for row_idx, (key, value) in enumerate(
        [
            ("Project", "Medimate"),
            ("Document", label),
            ("Status", "Draft for development and review"),
        ]
    ):
        cells = meta.rows[row_idx].cells
        for idx, width in enumerate(widths):
            set_fixed_cell_width(cells[idx], width)
            set_cell_border(cells[idx])
            set_cell_margins(cells[idx])
            cells[idx].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        set_cell_shading(cells[0], HEADER_FILL)
        cells[0].paragraphs[0].add_run(key).bold = True
        cells[1].paragraphs[0].add_run(value)

    doc.add_paragraph()


def add_callout(doc: Document, text: str) -> None:
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.autofit = False
    cell = table.rows[0].cells[0]
    set_fixed_cell_width(cell, 9360)
    set_cell_shading(cell, LIGHT_FILL)
    set_cell_border(cell, "8DC7D2")
    set_cell_margins(cell, top=150, start=180, bottom=150, end=180)
    p = cell.paragraphs[0]
    run = p.add_run(text)
    run.bold = True
    run.font.color.rgb = ACCENT
    run.font.name = "Arial"
    run.font.size = Pt(11)


def split_inline_code(paragraph, text: str) -> None:
    parts = re.split(r"(`[^`]+`)", text)
    for part in parts:
        if not part:
            continue
        run = paragraph.add_run(part[1:-1] if part.startswith("`") and part.endswith("`") else part)
        run.font.name = "Arial"
        run.font.size = Pt(11)
        if part.startswith("`") and part.endswith("`"):
            run.font.name = "Consolas"
            run.font.size = Pt(10)
            run.font.color.rgb = ACCENT


def add_table_from_markdown(doc: Document, lines: list[str]) -> None:
    rows = []
    for line in lines:
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if all(re.fullmatch(r":?-{3,}:?", cell) for cell in cells):
            continue
        rows.append(cells)
    if not rows:
        return

    col_count = max(len(row) for row in rows)
    table = doc.add_table(rows=len(rows), cols=col_count)
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.style = "Table Grid"
    table.autofit = False

    widths = balanced_widths(col_count)
    for row_idx, row in enumerate(rows):
        for col_idx in range(col_count):
            cell = table.rows[row_idx].cells[col_idx]
            set_fixed_cell_width(cell, widths[col_idx])
            set_cell_border(cell)
            set_cell_margins(cell)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            text = row[col_idx] if col_idx < len(row) else ""
            p = cell.paragraphs[0]
            split_inline_code(p, text)
            if row_idx == 0:
                set_cell_shading(cell, HEADER_FILL)
                for run in p.runs:
                    run.bold = True
        if row_idx == 0:
            set_repeat_table_header(table.rows[row_idx])
    doc.add_paragraph()


def balanced_widths(col_count: int) -> list[int]:
    total = 9360
    if col_count == 2:
        return [2600, total - 2600]
    if col_count == 3:
        return [2300, 3100, total - 5400]
    if col_count == 4:
        return [1500, 2700, 2500, total - 6700]
    base = total // col_count
    widths = [base] * col_count
    widths[-1] += total - sum(widths)
    return widths


def add_code_block(doc: Document, code_lines: list[str]) -> None:
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.autofit = False
    cell = table.rows[0].cells[0]
    set_fixed_cell_width(cell, 9360)
    set_cell_shading(cell, "F4F7F8")
    set_cell_border(cell, "CCD7DC")
    set_cell_margins(cell)
    p = cell.paragraphs[0]
    run = p.add_run("\n".join(code_lines))
    run.font.name = "Consolas"
    run.font.size = Pt(9)
    run.font.color.rgb = RGBColor(15, 23, 42)
    doc.add_paragraph()


def add_paragraph_for_line(doc: Document, line: str) -> None:
    stripped = line.strip()
    if not stripped:
        return

    if stripped.startswith("# "):
        p = doc.add_paragraph(stripped[2:].strip(), style="Heading 1")
    elif stripped.startswith("## "):
        p = doc.add_paragraph(stripped[3:].strip(), style="Heading 1")
    elif stripped.startswith("### "):
        p = doc.add_paragraph(stripped[4:].strip(), style="Heading 2")
    elif stripped.startswith("#### "):
        p = doc.add_paragraph(stripped[5:].strip(), style="Heading 3")
    elif stripped.startswith("- "):
        p = doc.add_paragraph(style="List Bullet")
        split_inline_code(p, clean_emphasis(stripped[2:].strip()))
    elif re.match(r"^\d+\.\s+", stripped):
        p = doc.add_paragraph(style="List Number")
        split_inline_code(p, clean_emphasis(re.sub(r"^\d+\.\s+", "", stripped)))
    else:
        p = doc.add_paragraph()
        split_inline_code(p, clean_emphasis(stripped))

    for run in p.runs:
        run.font.name = run.font.name or "Arial"


def clean_emphasis(text: str) -> str:
    text = re.sub(r"\*\*(.*?)\*\*", r"\1", text)
    text = re.sub(r"\*(.*?)\*", r"\1", text)
    return text


def build_doc(source: Path, target: Path, title: str, subtitle: str, label: str) -> None:
    doc = Document()
    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    configure_styles(doc)
    add_header_footer(doc, label)
    add_cover(doc, title, subtitle, label)

    lines = source.read_text(encoding="utf-8").splitlines()
    table_buffer: list[str] = []
    code_buffer: list[str] = []
    in_code = False
    first_heading_skipped = False

    add_callout(doc, "Safety principle: Medimate supports health understanding, but it does not diagnose or replace a licensed physician.")
    doc.add_paragraph()

    for line in lines:
        if line.strip().startswith("```"):
            if in_code:
                add_code_block(doc, code_buffer)
                code_buffer = []
                in_code = False
            else:
                if table_buffer:
                    add_table_from_markdown(doc, table_buffer)
                    table_buffer = []
                in_code = True
            continue

        if in_code:
            code_buffer.append(line)
            continue

        if line.strip().startswith("|"):
            table_buffer.append(line)
            continue

        if table_buffer:
            add_table_from_markdown(doc, table_buffer)
            table_buffer = []

        if line.startswith("# ") and not first_heading_skipped:
            first_heading_skipped = True
            continue

        add_paragraph_for_line(doc, line)

    if table_buffer:
        add_table_from_markdown(doc, table_buffer)
    if code_buffer:
        add_code_block(doc, code_buffer)

    target.parent.mkdir(parents=True, exist_ok=True)
    doc.save(target)


def main() -> None:
    for item in DOCUMENTS:
        build_doc(**item)
        print(f"Wrote {item['target']}")


if __name__ == "__main__":
    main()
