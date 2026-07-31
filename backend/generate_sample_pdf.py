"""
Run this script once to generate the sample pharmaceutical complaint PDF used for demo.

    cd backend
    python generate_sample_pdf.py
"""

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)
import os

OUTPUT_PATH = os.path.join(os.path.dirname(__file__), "..", "sample_docs", "sample_complaint.pdf")
os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)

doc = SimpleDocTemplate(
    OUTPUT_PATH,
    pagesize=A4,
    rightMargin=20 * mm,
    leftMargin=20 * mm,
    topMargin=20 * mm,
    bottomMargin=20 * mm,
)

styles = getSampleStyleSheet()

title_style = ParagraphStyle(
    "Title",
    parent=styles["Heading1"],
    fontSize=14,
    textColor=colors.HexColor("#1e3a5f"),
    spaceAfter=4,
    fontName="Helvetica-Bold",
)
subtitle_style = ParagraphStyle(
    "Subtitle",
    parent=styles["Normal"],
    fontSize=9,
    textColor=colors.HexColor("#6b7280"),
    spaceAfter=2,
)
section_style = ParagraphStyle(
    "Section",
    parent=styles["Heading2"],
    fontSize=10,
    textColor=colors.HexColor("#374151"),
    spaceBefore=10,
    spaceAfter=4,
    fontName="Helvetica-Bold",
    backColor=colors.HexColor("#f3f4f6"),
    borderPad=4,
)
body_style = ParagraphStyle(
    "Body",
    parent=styles["Normal"],
    fontSize=9,
    textColor=colors.HexColor("#374151"),
    spaceAfter=3,
    leading=14,
)
label_style = ParagraphStyle(
    "Label",
    parent=styles["Normal"],
    fontSize=8,
    textColor=colors.HexColor("#6b7280"),
    fontName="Helvetica-Bold",
)
value_style = ParagraphStyle(
    "Value",
    parent=styles["Normal"],
    fontSize=9,
    textColor=colors.HexColor("#111827"),
)

story = []

# ── Header ─────────────────────────────────────────────────────────────────────
story.append(Paragraph("PHARMACEUTICAL PRODUCT QUALITY COMPLAINT REPORT", title_style))
story.append(Paragraph("Confidential · For QA Use Only", subtitle_style))
story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#1e3a5f")))
story.append(Spacer(1, 4 * mm))

# Reference info table
ref_data = [
    [Paragraph("Reference No:", label_style), Paragraph("CC-2026-MFH-001", value_style),
     Paragraph("Report Date:", label_style), Paragraph("12-Jul-2026", value_style)],
    [Paragraph("Status:", label_style), Paragraph("OPEN", value_style),
     Paragraph("Department:", label_style), Paragraph("Quality Assurance", value_style)],
]
ref_table = Table(ref_data, colWidths=[35 * mm, 55 * mm, 35 * mm, 55 * mm])
ref_table.setStyle(TableStyle([
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("TOPPADDING", (0, 0), (-1, -1), 2),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
]))
story.append(ref_table)
story.append(Spacer(1, 6 * mm))

# ── Section 1 ──────────────────────────────────────────────────────────────────
story.append(Paragraph("SECTION 1: COMPLAINT SOURCE & CUSTOMER INFORMATION", section_style))
story.append(Spacer(1, 2 * mm))

customer_data = [
    [Paragraph("Complaint Source:", label_style), Paragraph("ABC Pharmaceuticals Pvt. Ltd.", value_style)],
    [Paragraph("Customer Name:", label_style), Paragraph("Dr. Rajesh Kumar (QC Manager)", value_style)],
    [Paragraph("Email:", label_style), Paragraph("r.kumar@abcpharma.in", value_style)],
    [Paragraph("Phone:", label_style), Paragraph("+91-80-2345-6789", value_style)],
    [Paragraph("Address:", label_style), Paragraph("45, Industrial Area, Peenya, Bengaluru – 560058, Karnataka, India", value_style)],
]
cust_table = Table(customer_data, colWidths=[45 * mm, 130 * mm])
cust_table.setStyle(TableStyle([
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("TOPPADDING", (0, 0), (-1, -1), 2),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
]))
story.append(cust_table)
story.append(Spacer(1, 5 * mm))

# ── Section 2 ──────────────────────────────────────────────────────────────────
story.append(Paragraph("SECTION 2: PRODUCT & BATCH INFORMATION", section_style))
story.append(Spacer(1, 2 * mm))

product_data = [
    [Paragraph("Product Name:", label_style), Paragraph("Metformin Hydrochloride API", value_style),
     Paragraph("Strength / Grade:", label_style), Paragraph("IP/BP", value_style)],
    [Paragraph("Batch / Lot Number:", label_style), Paragraph("MFH260712A", value_style),
     Paragraph("Manufacturing Date:", label_style), Paragraph("15-Mar-2026", value_style)],
    [Paragraph("Expiry Date:", label_style), Paragraph("14-Mar-2028", value_style),
     Paragraph("Total Qty Received:", label_style), Paragraph("1,250 kg (50 HDPE drums × 25 kg)", value_style)],
    [Paragraph("Quantity Affected:", label_style), Paragraph("3 HDPE drums (75 kg)", value_style),
     Paragraph("PO Number:", label_style), Paragraph("PO-ABC-2026-0312", value_style)],
    [Paragraph("Invoice Number:", label_style), Paragraph("INV-2026-3847", value_style),
     Paragraph("", label_style), Paragraph("", value_style)],
]
prod_table = Table(product_data, colWidths=[42 * mm, 48 * mm, 42 * mm, 48 * mm])
prod_table.setStyle(TableStyle([
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("TOPPADDING", (0, 0), (-1, -1), 2),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
]))
story.append(prod_table)
story.append(Spacer(1, 5 * mm))

# ── Section 3 ──────────────────────────────────────────────────────────────────
story.append(Paragraph("SECTION 3: COMPLAINT DETAILS", section_style))
story.append(Spacer(1, 2 * mm))

complaint_meta = [
    [Paragraph("Date of Complaint:", label_style), Paragraph("10-Jul-2026", value_style),
     Paragraph("Complaint Type:", label_style), Paragraph("Physical", value_style)],
    [Paragraph("Nature of Defect:", label_style), Paragraph("Foreign Particulate Contamination", value_style),
     Paragraph("", label_style), Paragraph("", value_style)],
]
meta_table = Table(complaint_meta, colWidths=[42 * mm, 48 * mm, 42 * mm, 48 * mm])
meta_table.setStyle(TableStyle([
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("TOPPADDING", (0, 0), (-1, -1), 2),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
]))
story.append(meta_table)
story.append(Spacer(1, 3 * mm))

story.append(Paragraph("Detailed Complaint Description:", label_style))
story.append(Spacer(1, 1 * mm))
desc = (
    "During routine incoming quality control inspection conducted on 10th July 2026, our QC team "
    "identified visible black particulate matter in 3 out of 50 HDPE drums of Metformin Hydrochloride "
    "API (Batch: MFH260712A). The particles were observed as small black specks, approximately 0.5–2 mm "
    "in size, dispersed throughout the bulk material in the affected drums. "
    "The remaining 47 drums have been quarantined under controlled storage conditions (15–25°C, RH &lt;60%) "
    "pending investigation. Samples from the affected drums have been retained in appropriate containers "
    "for analysis. Initial microscopic examination by our in-house team suggests the particles may be of "
    "carbonaceous origin, possibly indicating equipment wear or abrasion during the manufacturing or "
    "packaging process. We request an urgent investigation and replacement of the affected quantity."
)
story.append(Paragraph(desc, body_style))
story.append(Spacer(1, 5 * mm))

# ── Section 4 ──────────────────────────────────────────────────────────────────
story.append(Paragraph("SECTION 4: IMMEDIATE ACTIONS TAKEN BY CUSTOMER", section_style))
story.append(Spacer(1, 2 * mm))

actions = [
    "1. All 3 affected HDPE drums (75 kg total) quarantined immediately under 'HOLD' label.",
    "2. Formal complaint raised to the manufacturing facility via email and this report.",
    "3. Retained samples (100 g each from 3 affected drums) kept in sealed containers for reference.",
    "4. Photographic and microscopic evidence collected and available on request.",
    "5. QA Head notified; entire batch placed on hold pending supplier investigation outcome.",
]
for action in actions:
    story.append(Paragraph(action, body_style))
story.append(Spacer(1, 5 * mm))

# ── Signature ──────────────────────────────────────────────────────────────────
story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#d1d5db")))
story.append(Spacer(1, 3 * mm))
sig_data = [
    [Paragraph("Reported by:", label_style), Paragraph("Dr. Rajesh Kumar", value_style)],
    [Paragraph("Designation:", label_style), Paragraph("QC Manager, ABC Pharmaceuticals Pvt. Ltd.", value_style)],
    [Paragraph("Signature:", label_style), Paragraph("[Digitally Signed]", value_style)],
    [Paragraph("Date:", label_style), Paragraph("10-Jul-2026", value_style)],
]
sig_table = Table(sig_data, colWidths=[35 * mm, 145 * mm])
sig_table.setStyle(TableStyle([
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("TOPPADDING", (0, 0), (-1, -1), 2),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
]))
story.append(sig_table)

doc.build(story)
print(f"Sample PDF created: {os.path.abspath(OUTPUT_PATH)}")
