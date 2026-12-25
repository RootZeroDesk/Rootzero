"""Rebuild the fictional resume samples with reportlab, python-docx, pymupdf and Pillow.

Run from the repository root:
    python scripts/resume-samples.py
"""
from pathlib import Path
import json

from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from docx import Document
from docx.shared import Pt, RGBColor
from PIL import Image
import pymupdf

OUT = Path(__file__).resolve().parents[1] / "public/demos/resumes"
OUT.mkdir(exist_ok=True)
NOTICE = "Fictional sample   /   Root Zero"
W, H = A4
MARGIN_X, MARGIN_TOP, MARGIN_BOTTOM = 48, 43, 48

STYLES = {
    "fresher": {"accent": "26333D", "serif": False, "extra": True},
    "professional": {"accent": "194B75", "serif": False, "extra": False},
    "premium": {"accent": "155548", "serif": True, "extra": False},
}
BASE_STYLES = {
    "name": (27, 36, 0),
    "contact": (10, 14, 4),
    "role": (14, 19, 9),
    "section": (11, 15, 16),
    "title": (11.5, 16, 7),
    "body": (11, 16, 5),
    "bullet": (11, 16, 4),
}


def typography(style, tag, letter=False):
    cfg = STYLES[style]
    size, leading, gap = BASE_STYLES[tag]
    if tag == "name":
        size = 32 if cfg["serif"] else 27
    if cfg["extra"] and tag in ("body", "title", "section"):
        gap += 3
        leading += 1
    if letter and tag == "body":
        gap, leading = 16, 18
    bold = tag in ("name", "title", "section")
    face = "Times" if cfg["serif"] and tag in ("name", "role") else "Helvetica"
    color = (
        cfg["accent"]
        if tag in ("role", "section")
        else ("475763" if tag == "contact" else "1D2931")
    )
    if face == "Times":
        pdf_font = "Times-Bold" if bold else "Times-Roman"
    else:
        pdf_font = "Helvetica-Bold" if bold else "Helvetica"
    return {
        "size": size,
        "leading": leading,
        "gap": gap,
        "bold": bold,
        "face": face,
        "pdf_font": pdf_font,
        "color": color,
    }


def build_pdf(pdf_path, title, blocks, style, letter=False):
    pdf = Canvas(str(pdf_path), pagesize=A4, invariant=1)
    pdf.setTitle(title)
    pdf.setAuthor("Root Zero sample")
    y = H - MARGIN_TOP
    pages = 1

    def footer():
        pdf.setFont("Helvetica", 8)
        pdf.setFillColor("#536369")
        pdf.drawString(MARGIN_X, 26, NOTICE)

    items = []
    for tag, raw in blocks:
        text = raw.upper() if tag == "section" else raw
        t = typography(style, tag, letter)
        indent = 14 if tag == "bullet" else 0
        lines = simpleSplit(text, t["pdf_font"], t["size"], W - 2 * MARGIN_X - indent)
        t.update(tag=tag, text=text, lines=lines, indent=indent)
        t["height"] = t["gap"] + len(lines) * t["leading"]
        items.append(t)

    for index, item in enumerate(items):
        need = item["height"]
        if item["tag"] in ("section", "title"):
            follow = index + 1
            while follow < len(items) and items[follow]["tag"] in ("section", "title"):
                need += items[follow]["height"]
                follow += 1
            if follow < len(items):
                need += items[follow]["height"]
        if y - need < MARGIN_BOTTOM and y < H - MARGIN_TOP - 1:
            footer()
            pdf.showPage()
            pages += 1
            y = H - MARGIN_TOP
        y -= item["gap"]
        if item["tag"] == "section":
            pdf.setStrokeColor("#ABB8BB")
            pdf.setLineWidth(0.5)
            pdf.line(MARGIN_X, y + 4, W - MARGIN_X, y + 4)
        pdf.setFillColor("#" + item["color"])
        pdf.setFont(item["pdf_font"], item["size"])
        for line_number, line in enumerate(item["lines"]):
            if item["tag"] == "bullet" and line_number == 0:
                pdf.drawString(MARGIN_X, y - item["size"], "•")
            pdf.drawString(MARGIN_X + item["indent"], y - item["size"], line)
            y -= item["leading"]
    assert y > MARGIN_BOTTOM, f"{pdf_path.name} overflowed page {pages}"
    footer()
    pdf.save()
    return pages


def build_docx(docx_path, title, blocks, style, letter=False):
    doc = Document()
    doc.core_properties.title = title
    doc.core_properties.author = "Root Zero sample"
    section = doc.sections[0]
    section.page_width, section.page_height = Pt(W), Pt(H)
    section.left_margin = section.right_margin = Pt(MARGIN_X)
    section.top_margin = section.bottom_margin = Pt(40)
    for tag, raw in blocks:
        text = raw.upper() if tag == "section" else raw
        t = typography(style, tag, letter)
        para = doc.add_paragraph()
        fmt = para.paragraph_format
        fmt.space_before, fmt.space_after, fmt.line_spacing = (
            Pt(t["gap"]),
            Pt(0),
            Pt(t["leading"]),
        )
        fmt.keep_with_next = tag in ("section", "title")
        if tag == "bullet":
            fmt.left_indent, fmt.first_line_indent = Pt(14), Pt(-14)
        run = para.add_run(("•  " if tag == "bullet" else "") + text)
        run.bold = t["bold"]
        run.font.name = "Times New Roman" if t["face"] == "Times" else "Arial"
        run.font.size = Pt(t["size"])
        run.font.color.rgb = RGBColor.from_string(t["color"])
    footer = section.footer.paragraphs[0]
    run = footer.add_run(NOTICE)
    run.font.name = "Arial"
    run.font.size = Pt(8)
    run.font.color.rgb = RGBColor(0x53, 0x63, 0x69)
    doc.save(str(docx_path))


# Fresher plan: Harsha Vardhan, B.Com graduate. A rough draft that needs editing.
harsha_name = "Harsha Vardhan"
harsha_contact = "Guntur, Andhra Pradesh    /    harsha.vardhan@example.com"
harsha_blocks = [
    ("role", "B.Com (Computer Applications) Graduate"),
    ("section", "Education"),
    ("title", "B.Com (Computer Applications)"),
    ("body", "Sree Ramachandra Degree College, Guntur / 2022 to 2025 / CGPA 7.9 out of 10"),
    ("body", "Coursework: Financial Accounting, Business Statistics, Income Tax, Computer Applications and Business Law."),
    ("body", "Intermediate (MEC), St. Ann’s Junior College, Guntur / 2020 to 2022 / 86.7%"),
    ("body", "SSC, Nirmala High School, Guntur / 2020 / 88.2%"),
    ("section", "Internship"),
    ("title", "Accounts intern, Sri Krishna & Associates, Guntur / April 2024 to May 2024"),
    ("body", "Worked with a small accounting firm during the summer break. Entered purchase invoices and payment entries in Tally and checked the totals against the day book."),
    ("body", "Matched bank entries against the cash book for two client accounts and marked the differences for the accountant to check."),
    ("section", "Academic projects"),
    ("title", "GST invoice register in Excel / Computer lab project, 2024"),
    ("body", "Maintained a practice register of 40 sales and purchase invoices in Excel. Used formulas to total CGST and SGST and checked the totals against the invoice copies."),
    ("title", "Tally practice set / Computer lab, 2024"),
    ("body", "Entered a practice set of sales, purchase and payment vouchers in Tally. Prepared the trial balance and matched it with the answer sheet given by our lecturer."),
    ("section", "Tools and languages"),
    ("body", "Tally, MS Excel, Word and PowerPoint."),
    ("body", "English and Telugu."),
]

# Professional plan: Meera Nair, EEE graduate rewritten for one electrical testing ad.
meera_name = "Meera Nair"
meera_contact = "Nellore, Andhra Pradesh    /    meera.nair@example.com"
meera_blocks = [
    ("role", "Graduate Trainee, Electrical Testing"),
    ("body", "EEE graduate with four weeks in a motor test shop. Recorded three phase current readings, checked repeat measurements and prepared a test sheet for each motor."),
    ("section", "Electrical testing experience"),
    ("title", "Electrical intern, Delta Motor Works, Nellore / June 2025"),
    ("bullet", "Recorded the no load current on all three phases for eight induction motors under a technician’s supervision."),
    ("bullet", "Matched each set of readings to the serial number on the job card. Kept the first and repeat readings side by side in Excel for the technician to review."),
    ("section", "Selected projects"),
    ("title", "RC low pass filter / Electronics lab, 2025"),
    ("bullet", "Built a filter with a 1 kΩ resistor and a 1 µF capacitor. Measured both channels on the same oscilloscope at 50, 100 and 300 Hz."),
    ("bullet", "At 300 Hz, measured 2.3 V peak across the capacitor for a 5 V peak input. The calculated output was 2.34 V peak."),
    ("title", "Buck converter / Final year project, 2026"),
    ("bullet", "Ran the Simulink load tests for a three person team. Plotted the 5 V output as the load current stepped from 0.5 A to 1 A and marked the lowest voltage on the trace."),
    ("title", "Bridge rectifier / Power electronics lab, 2025"),
    ("bullet", "Tested a four diode bridge with a 50 Hz AC input. Measured 10 ms between output peaks on the scope, confirming a ripple frequency of 100 Hz."),
    ("bullet", "Added a filter capacitor and captured a second trace at the same load and scope settings to compare the ripple."),
    ("section", "Education"),
    ("title", "B.Tech in Electrical and Electronics Engineering"),
    ("body", "Pennar College of Engineering, Nellore / 2022 to 2026 / CGPA 8.2 out of 10"),
    ("body", "Coursework: Electrical Machines, Power Electronics, Measurements and Control Systems."),
    ("body", "Intermediate (MPC), Vasavi Junior College, Nellore / 2020 to 2022 / 93.1%"),
    ("body", "SSC, St. Mary’s High School, Nellore / 2020 / 89.6%"),
    ("section", "Tools and languages"),
    ("body", "MATLAB, Simulink and Excel. Bench oscilloscope and digital multimeter."),
    ("body", "English and Telugu."),
]

# Premium plan: Aditya Varma, an experienced mechanical engineer, not a fresh graduate.
aditya_name = "Aditya Varma"
aditya_contact = "Visakhapatnam, Andhra Pradesh    /    aditya.varma@example.com    /    +91 98480 00000"
aditya_education = [
    ("section", "Education"),
    ("title", "B.Tech in Mechanical Engineering"),
    ("body", "Sri Vikas Institute of Technology, Visakhapatnam / 2018 to 2022 / CGPA 8.4 out of 10"),
    ("body", "Coursework: Strength of Materials, Machine Design, Manufacturing Processes, Metrology and CAD."),
    ("body", "Intermediate (MPC), Apex Junior College, Visakhapatnam / 2018 / 93.6%. SSC, Gayatri Public School, Visakhapatnam / 2016 / 91.8%."),
]
aditya_quality = [
    ("role", "Quality Engineer, Machined Components"),
    ("body", "Mechanical engineer with four years and four months of experience across quality and design. Inspect incoming machined parts with a vernier caliper, micrometer and height gauge, and prepare first-article inspection reports. Looking for a quality role that covers inspection planning and supplier follow-up."),
    ("section", "Experience"),
    ("title", "Quality Engineer, Deccan Auto Components, Visakhapatnam / March 2024 to present"),
    ("bullet", "Inspect incoming machined brackets and shafts against drawing dimensions using a vernier caliper, micrometer and height gauge."),
    ("bullet", "Record batch readings in Excel and mark parts outside drawing tolerance. Send the marked list and photos to the quality engineer and the supplier."),
    ("bullet", "Prepare first-article inspection reports for new and revised brackets. Attach each set of readings and a marked drawing showing the measured dimensions."),
    ("bullet", "Keep rejected parts in a red-tag bin and log the defect type in the daily inspection report. Summarise the top three defect types from the log each month for the quality review meeting."),
    ("bullet", "Trained two graduate trainees on calipers, micrometers and the inspection sheet."),
    ("title", "Design Engineer, Eastern Marine Engineering, Visakhapatnam / July 2022 to February 2024"),
    ("bullet", "Modelled machined and sheet metal brackets in SolidWorks from old 2D drawings and checked every dimension against the print."),
    ("bullet", "Prepared the bill of materials for a base frame and checked sizes and quantities against the drawing."),
    ("bullet", "Raised drawing change notes after design reviews, updated the SolidWorks models and sent the revised sheets to the shop floor."),
    ("section", "Projects"),
    ("title", "Inspection sheet revision / Deccan Auto Components, 2025"),
    ("bullet", "Reworked the incoming inspection sheet for two bracket families. Removed duplicate measurements and placed each tolerance next to the dimension it applied to."),
    ("bullet", "Ran the revised sheet for a month alongside the old format. The department adopted it for both families after the trial."),
    ("title", "Design and analysis of a mounting bracket / B.Tech project, 2022"),
    ("bullet", "Worked in a team of three to model a steel mounting bracket in SolidWorks. Applied a 2 kN load at the free end in ANSYS Workbench and checked maximum deflection and factor of safety."),
    ("bullet", "Compared two rib thicknesses with the same mesh and boundary conditions. The lighter rib kept the factor of safety above 2."),
    ("bullet", "The study was simulation only. We did not test a physical prototype."),
    *aditya_education,
    ("section", "Certifications and training"),
    ("body", "Internal auditor training, ISO 9001:2015, two days, Visakhapatnam / 2025."),
    ("body", "Geometric dimensioning and tolerancing workshop, one day, Visakhapatnam / 2024."),
    ("section", "Tools and languages"),
    ("body", "SolidWorks, AutoCAD, ANSYS Workbench, Excel and Word. Vernier caliper, micrometer, height gauge and plug gauges."),
    ("body", "English, Telugu and Hindi."),
]
aditya_design = [
    ("role", "Design Engineer, Mechanical Products"),
    ("body", "Mechanical engineer with four years and four months of experience across design and quality. Spent twenty months in a design office on SolidWorks modelling, 2D drawings and drawing change notes. Now inspect incoming machined parts at Deccan Auto Components. Looking for a product design role with more time on modelling and drawings."),
    ("section", "Design and analysis projects"),
    ("title", "Design and analysis of a mounting bracket / B.Tech project, 2022"),
    ("bullet", "Modelled a steel mounting bracket in SolidWorks and ran static analysis in ANSYS Workbench with a 2 kN load at the free end."),
    ("bullet", "Compared two rib thicknesses using the same mesh and boundary conditions. The lighter rib kept the factor of safety above 2."),
    ("title", "Base frame and bracket drawings / Eastern Marine Engineering, 2023"),
    ("bullet", "Modelled four machined and sheet metal brackets in SolidWorks from old 2D drawings and checked each dimension against the print."),
    ("bullet", "Prepared dimensioned 2D drawings and a bill of materials for the base frame, then checked sizes and quantities against the assembly drawing."),
    ("section", "Experience"),
    ("title", "Design Engineer, Eastern Marine Engineering, Visakhapatnam / July 2022 to February 2024"),
    ("body", "Modelled machined and sheet metal brackets in SolidWorks from old drawings and checked the dimensions against the prints. Raised drawing change notes after design reviews, updated the models and sent the revised sheets to the shop floor."),
    ("title", "Quality Engineer, Deccan Auto Components, Visakhapatnam / March 2024 to present"),
    ("body", "Inspect incoming machined parts against drawing dimensions with a vernier caliper, micrometer and height gauge. Record batch readings in Excel, mark parts outside drawing tolerance and prepare first-article inspection reports for new brackets."),
    ("section", "Education"),
    ("title", "B.Tech in Mechanical Engineering"),
    ("body", "Sri Vikas Institute of Technology, Visakhapatnam / 2018 to 2022 / CGPA 8.4 out of 10"),
    ("body", "Intermediate (MPC), Apex Junior College, Visakhapatnam / 93.6%. SSC, Gayatri Public School, Visakhapatnam / 91.8%."),
    ("section", "Tools and languages"),
    ("body", "SolidWorks, AutoCAD, ANSYS Workbench, Excel and Word."),
    ("body", "English, Telugu and Hindi."),
]
aditya_letter = [
    ("role", "Application for Quality Engineer, Machined Components"),
    ("section", "Cover letter"),
    ("body", "Dear Hiring Manager,"),
    ("body", "I’m applying for the quality engineer role with your machined components team. I have four years and four months of experience in manufacturing, first in a design office and then on incoming inspection. I finished my B.Tech in Mechanical Engineering in 2022."),
    ("body", "At Deccan Auto Components, I check brackets and shafts against drawing dimensions with a vernier caliper, micrometer and height gauge, and I prepare first-article inspection reports for new brackets. When a batch is outside tolerance, I mark the parts, log the defect and send the readings to the supplier so they have the actual numbers to work from."),
    ("body", "Before moving to quality, I spent twenty months at Eastern Marine Engineering modelling brackets in SolidWorks and preparing 2D drawings. I have seen how a drawing gets changed and why a tolerance sits where it does, so I can read one without guessing."),
    ("body", "I’m looking for a role where I can help plan inspections and follow up with suppliers when a dimension drifts out of tolerance. I’m comfortable with hand instruments, Excel and reading drawings, and I can learn your quality software on the job."),
    ("body", "Thank you for your time. I’d be glad to walk you through an inspection report and show how the readings are recorded."),
    ("title", "Aditya Varma"),
]
aditya_linkedin = [
    ("role", "LinkedIn profile copy"),
    ("section", "Headline"),
    ("title", "Mechanical engineer | Quality inspection and design | SolidWorks and ANSYS"),
    ("section", "About"),
    ("body", "I’m a mechanical engineer with four years of experience in manufacturing. I started at Eastern Marine Engineering on SolidWorks modelling and 2D drawings, and since March 2024 I’ve been in quality at Deccan Auto Components."),
    ("body", "In my current role I inspect incoming machined parts with a vernier caliper, micrometer and height gauge. I record readings in Excel, tag parts outside tolerance and prepare first-article reports. Keeping the record clear matters as much as taking the reading."),
    ("body", "My B.Tech project was a SolidWorks and ANSYS study of a mounting bracket under a 2 kN load. I’m looking for a quality or design role with more responsibility for inspection planning and drawing releases."),
    ("section", "Experience"),
    ("title", "Quality Engineer, Deccan Auto Components, Visakhapatnam / March 2024 to present"),
    ("body", "Inspect incoming machined brackets and shafts against drawing dimensions with a vernier caliper, micrometer and height gauge. Record batch readings in Excel and mark parts outside tolerance for the quality engineer and supplier. Prepare first-article inspection reports for new and revised brackets."),
    ("title", "Design Engineer, Eastern Marine Engineering, Visakhapatnam / July 2022 to February 2024"),
    ("body", "Modelled machined and sheet metal brackets in SolidWorks from old 2D drawings and checked the dimensions against the prints. Prepared bills of materials for base frames and raised drawing change notes after design reviews."),
    ("section", "Featured project"),
    ("title", "Design and analysis of a mounting bracket"),
    ("body", "My B.Tech team of three compared two rib thicknesses for a steel mounting bracket. I ran the static analysis in ANSYS Workbench with the same mesh and boundary conditions for both runs. The lighter version kept the factor of safety above 2. The study was simulation only."),
    ("section", "Education"),
    ("title", "B.Tech in Mechanical Engineering"),
    ("body", "Sri Vikas Institute of Technology, Visakhapatnam / 2018 to 2022 / CGPA 8.4 out of 10"),
    ("body", "Intermediate (MPC), Apex Junior College, Visakhapatnam / 93.6%. SSC, Gayatri Public School, Visakhapatnam / 91.8%."),
]

DOCS = [
    {
        "key": "fresher",
        "stem": "Harsha-Vardhan-fresher",
        "name": harsha_name,
        "contact": harsha_contact,
        "blocks": harsha_blocks,
        "style": "fresher",
        "docx": False,
        "pages": 1,
    },
    {
        "key": "professional",
        "stem": "Meera-Nair-professional",
        "name": meera_name,
        "contact": meera_contact,
        "blocks": meera_blocks,
        "style": "professional",
        "docx": True,
        "pages": 1,
    },
    {
        "key": "premium",
        "stem": "Aditya-Varma-quality",
        "name": aditya_name,
        "contact": aditya_contact,
        "blocks": aditya_quality,
        "style": "premium",
        "docx": True,
        "pages": 2,
    },
    {
        "key": "design",
        "stem": "Aditya-Varma-design",
        "name": aditya_name,
        "contact": aditya_contact,
        "blocks": aditya_design,
        "style": "premium",
        "docx": True,
        "pages": 1,
    },
    {
        "key": "letter",
        "stem": "Aditya-Varma-cover-letter",
        "name": aditya_name,
        "contact": aditya_contact,
        "blocks": aditya_letter,
        "style": "premium",
        "letter": True,
        "docx": True,
        "pages": 1,
    },
    {
        "key": "linkedin",
        "stem": "Aditya-Varma-linkedin",
        "name": aditya_name,
        "contact": aditya_contact,
        "blocks": aditya_linkedin,
        "style": "premium",
        "docx": True,
        "pages": 1,
    },
]

for pattern in ("*.pdf", "*.docx", "*.webp"):
    for stale in OUT.glob(pattern):
        stale.unlink()

data = {}
for doc in DOCS:
    stem = OUT / doc["stem"]
    title = f"{doc['name']} | {doc['blocks'][0][1]}"
    blocks = [("name", doc["name"]), ("contact", doc["contact"]), *doc["blocks"]]
    pages = build_pdf(
        str(stem) + ".pdf",
        title,
        blocks,
        doc["style"],
        doc.get("letter", False),
    )
    with pymupdf.open(str(stem) + ".pdf") as file:
        assert len(file) == doc["pages"], (doc["stem"], len(file), doc["pages"])
        text = "".join(page.get_text() for page in file)
        assert doc["name"] in text
        for number, page in enumerate(file, 1):
            pix = page.get_pixmap(matrix=pymupdf.Matrix(2.25, 2.25))
            name = f"{doc['stem']}.webp" if len(file) == 1 else f"{doc['stem']}-{number}.webp"
            Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(
                str(OUT / name), lossless=True
            )
    if doc["docx"]:
        build_docx(
            str(stem) + ".docx",
            title,
            blocks,
            doc["style"],
            doc.get("letter", False),
        )
    data[doc["key"]] = blocks
    print(doc["key"], pages)

(OUT / "samples.json").write_text(
    json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8"
)
