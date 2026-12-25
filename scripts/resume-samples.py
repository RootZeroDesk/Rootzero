"""Run with Python, reportlab, python-docx, pymupdf and Pillow to rebuild the samples."""
from pathlib import Path
import json
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from docx import Document
from docx.shared import Pt, RGBColor
from PIL import Image
import pymupdf

out = Path(__file__).resolve().parents[1] / "public/demos/resumes"
out.mkdir(exist_ok=True)
name = "Meera Nair"
contact = "Nellore, Andhra Pradesh    /    meera.nair@example.com"
degree = "B.Tech in Electrical and Electronics Engineering"
college = "Pennar College of Engineering, Nellore    /    2022 to 2026    /    CGPA 8.2 out of 10"
role = "Graduate Trainee, Electrical Testing"
training = "Electrical intern, Delta Motor Works, Nellore    /    June 2025"
study = "Buck converter    /    Final year project, 2026"
filter_lab = "RC low pass filter    /    Electronics lab, 2025"
rectifier = "Bridge rectifier    /    Power electronics lab, 2025"
education = [("section", "Education"), ("title", degree), ("body", college),
             ("body", "Coursework: Electrical Machines, Power Electronics, Measurements and Control Systems."),
             ("body", "Intermediate (MPC), Vasavi Junior College, Nellore / 2020 to 2022 / 93.1%"),
             ("body", "SSC, St. Mary’s High School, Nellore / 2020 / 89.6%")]
skills = [
    ("section", "Tools and languages"),
    ("body", "MATLAB, Simulink and Excel. Bench oscilloscope and digital multimeter."),
    ("body", "English and Telugu.")
]
samples = {
    "fresher": [
        ("role", role), *education,
        ("section", "Internship"), ("title", training),
        ("body", "Worked with the motor testing team for four weeks. Helped record current readings and maintained an Excel sheet for eight induction motors."),
        ("body", "Checked the motor serial numbers against the job cards. Entered the readings for each phase in separate columns and kept a second set of columns for repeat tests."),
        ("section", "Academic projects"), ("title", study),
        ("body", "Worked in a team of three on a 12 V to 5 V converter. Used Simulink to check the output voltage at different loads and prepared graphs for our report. Presented the plot showing what happened when the load current doubled."),
        ("title", filter_lab),
        ("body", "Built an RC filter on a breadboard. Used an oscilloscope to measure the input and output at different frequencies and compared the readings with the calculated values."),
        ("title", rectifier),
        ("body", "Assembled a bridge rectifier with four diodes. Compared the output on the oscilloscope with and without a filter capacitor. Saved the two traces for the lab record."),
        *skills
    ],
    "professional": [
        ("role", role),
        ("body", "EEE graduate with four weeks in a motor test shop. Recorded three phase current readings, checked repeat measurements and prepared a test sheet for each motor."),
        ("section", "Electrical testing experience"), ("title", training),
        ("bullet", "Recorded the no load current on all three phases for eight induction motors under a technician’s supervision."),
        ("bullet", "Matched each set of readings to the serial number on the job card. Kept the first and repeat readings side by side in Excel for the technician to review."),
        ("section", "Selected projects"), ("title", filter_lab),
        ("bullet", "Built a filter with a 1 kΩ resistor and a 1 µF capacitor. Measured both channels on the same scope at 50, 100 and 300 Hz."),
        ("bullet", "At 300 Hz, measured 2.3 V peak across the capacitor for a 5 V peak input. The calculated output was 2.34 V peak."),
        ("title", study),
        ("bullet", "Ran the Simulink load tests for a three person team. Plotted the 5 V output as the load current stepped from 0.5 A to 1 A and marked the lowest voltage on the trace."),
        ("title", rectifier),
        ("bullet", "Tested a four diode bridge with a 50 Hz AC input. Measured 10 ms between output peaks on the scope, confirming a ripple frequency of 100 Hz."),
        ("bullet", "Added a filter capacitor and captured a second trace at the same load and scope settings so the change in ripple was easy to see."),
        *education, *skills
    ],
    "premium": [
        ("role", role),
        ("section", "Test bench experience"), ("title", training),
        ("body", "Spent four weeks in the motor test shop, preparing an Excel test sheet for each motor and checking it against the job card."),
        ("bullet", "Logged no load current for eight induction motors under supervision. Recorded the motor serial number and a separate reading for each phase."),
        ("bullet", "Kept both sets of values when a test was repeated. The technician could compare them in Excel without going back to the handwritten notes."),
        ("section", "Measurements and simulation"), ("title", filter_lab),
        ("body", "Checked a 1 kΩ, 1 µF filter at 50, 100 and 300 Hz. Used one scope channel for the input and the other for the voltage across the capacitor."),
        ("bullet", "Recorded 2.3 V peak at 300 Hz against a calculated 2.34 V peak for a 5 V peak input. Included both values and the 0.04 V difference in the lab report."),
        ("title", study),
        ("body", "Handled the simulation tests for a team of three. Set up a 0.5 A to 1 A load step on a 12 V to 5 V model in Simulink. Marked the voltage dip and recovery on the plot so the team could explain the transient during our review."),
        ("title", rectifier),
        ("body", "Checked the output of a four diode bridge before and after fitting a filter capacitor. With a 50 Hz input, the scope showed two peaks per cycle, 10 ms apart. Kept the load and scope scales fixed when comparing the two traces."),
        *education, *skills
    ],
    "simulation": [
        ("role", "Graduate Trainee, Power Electronics Simulation"),
        ("section", "Power electronics projects"), ("title", study),
        ("body", "Our team of three modelled a buck converter with a 12 V supply and a 5 V output. I was responsible for the load tests in Simulink."),
        ("bullet", "Changed the load current from 0.5 A to 1 A and plotted output voltage against time. Used the same time scale for the current and voltage traces."),
        ("bullet", "Marked the minimum voltage and the recovery on the plot for our project review. The results came from the model. We did not build a hardware prototype."),
        ("title", filter_lab),
        ("body", "Compared a calculated response with the measured output of a 1 kΩ, 1 µF filter. Tested at 50, 100 and 300 Hz with a 5 V peak sine wave."),
        ("bullet", "At 300 Hz, calculated a peak output of 2.34 V and measured 2.3 V on the oscilloscope."),
        ("title", rectifier),
        ("body", "Predicted a 100 Hz ripple for a full wave bridge supplied at 50 Hz. Checked the prediction on the bench by measuring the time between peaks. The measured period was 10 ms."),
        ("bullet", "Compared the traces with and without a capacitor across the load to see how much the voltage fell between peaks."),
        ("section", "Industry experience"), ("title", training),
        ("body", "Recorded phase currents for eight induction motors during supervised no load tests. Used Excel to keep repeat readings alongside the original test results."),
        *education, *skills
    ],
    "letter": [
        ("role", "Application for Graduate Trainee, Electrical Testing"),
        ("section", "Cover letter"),
        ("body", "Dear Hiring Manager,"),
        ("body", "I’m applying for the electrical testing trainee position at your Nellore plant. I finished my B.Tech in Electrical and Electronics Engineering this year, and I’d like to spend more of my time working at a test bench."),
        ("body", "During my internship at Delta Motor Works, I helped record the current drawn by eight induction motors. When we repeated a reading, I kept the first value in the sheet and entered the second beside it. That way, when the technician asked what had changed, we could see both readings against the same motor number."),
        ("body", "I also enjoyed the part of our electronics lab where we checked a calculation against a scope trace. For one filter, I expected 2.34 V at the output and read 2.3 V. I kept both numbers in the report. It made the discussion about measurement precision much easier during the review."),
        ("body", "I’d like to learn how your team decides when to repeat a test and how it records a result before a motor leaves the shop. I’d be happy to walk you through my lab notes in an interview."),
        ("body", "Thank you for your time."),
        ("title", "Meera Nair")
    ],
    "linkedin": [
        ("role", "LinkedIn profile copy"),
        ("section", "Headline"),
        ("title", "EEE graduate | Motor testing internship | MATLAB and Simulink"),
        ("section", "About"),
        ("body", "I like taking a number I’ve worked out on paper and checking it on a bench. In my electronics lab, I built a simple filter and used two scope channels to see how the output changed as I turned up the frequency."),
        ("body", "I spent four weeks at Delta Motor Works in Nellore, helping the testing team record phase currents for induction motors. For my final year project, I ran load tests on a buck converter model in Simulink."),
        ("body", "I’m looking for a graduate trainee role in electrical testing or power electronics. I’d especially like to work with a team that does both simulation and bench testing."),
        ("section", "Experience"), ("title", training),
        ("body", "Recorded no load currents on eight motors under supervision. Kept the original and repeat readings together in Excel, with the motor serial number on each sheet."),
        ("section", "Featured project"), ("title", "What happens when a converter’s load doubles?"),
        ("body", "My part of our final year project was to step the load from 0.5 A to 1 A in Simulink and plot the output voltage. The trace shows where the voltage dips and how it recovers."),
        ("section", "Education"), ("title", degree),
        ("body", college),
        ("body", "Intermediate (MPC), Vasavi Junior College, Nellore / 2020 to 2022 / 93.1%. SSC, St. Mary’s High School, Nellore / 2020 / 89.6%.")
    ]
}

for slug, blocks in samples.items():
    path = out / f"Meera-Nair-{slug}"
    w,h = A4
    pdf = Canvas(str(path)+".pdf", pagesize=A4, invariant=1)
    pdf.setTitle(f"{name} | {blocks[0][1]}")
    pdf.setAuthor("Root Zero sample")
    doc = Document()
    section = doc.sections[0]
    section.page_width, section.page_height = Pt(w),Pt(h)
    section.left_margin = section.right_margin = Pt(48)
    section.top_margin = section.bottom_margin = Pt(40)
    accent = {"fresher":"26333D","professional":"194B75"}.get(slug,"155548")
    serif = slug not in ("fresher","professional")
    ink = "1D2931"
    y = h-43
    # Each tuple holds type size, leading, space before and ink colour.
    styles = {
        "name": (32 if serif else 27,36,0,ink),
        "contact": (10,14,4,"475763"),
        "role": (14,19,9,accent),
        "section": (11,15,16,accent),
        "title": (11.5,16,7,ink),
        "body": (11,16,5,ink),
        "bullet": (11,16,4,ink)
    }
    for tag,text in [("name",name),("contact",contact),*blocks]:
        size,leading,gap,color=styles[tag]
        if slug=="fresher" and tag in ("body","title","section"):
            gap+=3
            leading+=1
        if slug=="letter" and tag=="body": gap,leading=16,18
        bold = tag in ("name","title","section")
        face = "Times" if serif and tag in ("name","role") else "Helvetica"
        font = face+("-Bold" if bold else "-Roman" if face=="Times" else "")
        y-=gap
        if tag=="section":
            text=text.upper()
            pdf.setStrokeColor("#ABB8BB")
            pdf.setLineWidth(.5)
            pdf.line(48,y+4,w-48,y+4)
        para=doc.add_paragraph()
        fmt=para.paragraph_format
        fmt.space_before,fmt.space_after,fmt.line_spacing=Pt(gap),Pt(0),Pt(leading)
        bullet=tag=="bullet"
        if bullet: fmt.left_indent,fmt.first_line_indent=Pt(14),Pt(-14)
        run=para.add_run(("•  " if bullet else "")+text)
        run.bold=bold
        run.font.name="Times New Roman" if face=="Times" else "Arial"
        run.font.size=Pt(size)
        run.font.color.rgb=RGBColor.from_string(color)
        pdf.setFillColor("#"+color)
        pdf.setFont(font,size)
        if bullet: pdf.drawString(48,y-size,"•")
        # Symbol contains the ohm glyph in standard PDF fonts.
        for line in simpleSplit(text,font,size,w-96-(14 if bullet else 0)):
            pdf.drawString(62 if bullet else 48,y-size,line)
            y-=leading
    print(slug,round(y))
    assert y>48, slug
    notice="Fictional sample   /   Root Zero"
    pdf.setFont("Helvetica",8)
    pdf.setFillColor("#536369")
    pdf.drawString(48,26,notice)
    pdf.save()
    section.footer.paragraphs[0].add_run(notice).font.size=Pt(8)
    if slug!="fresher": doc.save(str(path)+".docx")
    with pymupdf.open(str(path)+".pdf") as file:
        page=file[0]
        assert name in page.get_text() and len(file)==1
        pix=page.get_pixmap(matrix=pymupdf.Matrix(2.25,2.25))
        Image.frombytes("RGB",(pix.width,pix.height),pix.samples).save(str(path)+".webp",lossless=True)

data={slug:[("name",name),("contact",contact),*blocks] for slug,blocks in samples.items()}
(out/"samples.json").write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding="utf-8")
