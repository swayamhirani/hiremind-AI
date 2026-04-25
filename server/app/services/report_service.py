"""Report generation service — PDF and CSV exports."""
import io
import csv
from typing import List, Dict

def generate_resume_pdf_report(analysis: dict, resume_filename: str) -> bytes:
    """Generate a PDF report for resume analysis."""
    try:
        from reportlab.lib.pagesizes import letter
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.colors import HexColor, white
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
        from reportlab.lib.units import inch
        from reportlab.lib.enums import TA_CENTER

        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.5*inch, bottomMargin=0.5*inch)
        styles = getSampleStyleSheet()
        story = []

        # Title
        title_style = ParagraphStyle("title", parent=styles["Heading1"], fontSize=24, textColor=HexColor("#6366f1"), alignment=TA_CENTER)
        story.append(Paragraph("HireMind AI — Resume Analysis Report", title_style))
        story.append(Spacer(1, 0.2*inch))
        story.append(Paragraph(f"File: {resume_filename}", styles["Normal"]))
        story.append(HRFlowable(width="100%", thickness=1, color=HexColor("#6366f1")))
        story.append(Spacer(1, 0.2*inch))

        # Scores table
        score_data = [
            ["Metric", "Score"],
            ["ATS Score", f"{analysis.get('atsScore', 0):.1f}/100"],
            ["Role Fit Score", f"{analysis.get('roleScore', 0):.1f}/100"],
            ["Grammar Score", f"{analysis.get('grammarScore', 0):.1f}/100"],
        ]
        t = Table(score_data, colWidths=[3*inch, 2*inch])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), HexColor("#6366f1")),
            ("TEXTCOLOR", (0, 0), (-1, 0), white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [HexColor("#f8f8ff"), HexColor("#eeeeff")]),
            ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")),
            ("FONTSIZE", (0, 0), (-1, -1), 11),
            ("PADDING", (0, 0), (-1, -1), 8),
        ]))
        story.append(t)
        story.append(Spacer(1, 0.3*inch))

        # Missing Skills
        story.append(Paragraph("Missing Skills", styles["Heading2"]))
        missing = analysis.get("missingSkills", [])
        for skill in missing:
            story.append(Paragraph(f"• {skill}", styles["Normal"]))
        story.append(Spacer(1, 0.2*inch))

        # Strengths
        story.append(Paragraph("Strengths", styles["Heading2"]))
        for strength in analysis.get("strengths", []):
            story.append(Paragraph(f"✓ {strength}", styles["Normal"]))
        story.append(Spacer(1, 0.2*inch))

        # Improvements
        story.append(Paragraph("Improvement Suggestions", styles["Heading2"]))
        for imp in analysis.get("improvements", []):
            story.append(Paragraph(f"→ {imp}", styles["Normal"]))

        doc.build(story)
        buffer.seek(0)
        return buffer.read()
    except Exception as e:
        print(f"PDF generation error: {e}")
        return b""

def generate_interview_csv(interviews: List[Dict]) -> bytes:
    """Generate CSV export of interview history."""
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["Date", "Role", "Difficulty", "Total Score", "Questions", "Duration (min)"])
    for iv in interviews:
        writer.writerow([
            str(iv.get("completedAt", ""))[:10],
            iv.get("role", ""),
            iv.get("difficulty", ""),
            f"{iv.get('totalScore', 0):.1f}",
            len(iv.get("questionScores", [])),
            iv.get("duration", 0),
        ])
    return buffer.getvalue().encode("utf-8")
