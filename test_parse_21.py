import fitz
from pathlib import Path
import re
import json

GRADES = {"O", "S", "A+", "A", "B+", "B", "C", "D", "E", "F", "P", "COMPLETED", "NOT COMPLETED", "ABSENT", "AB", "MP", "WH"}

def parse_2_1_pdf(pdf_path):
    doc = fitz.open(str(pdf_path))
    text = doc[0].get_text("text")
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    doc.close()
    
    htno = "23ND1A5407"
    for l in lines:
        if "Hall Ticket No:" in l:
            htno = l.split(":")[-1].strip()
            
    subjects = []
    i = 0
    while i < len(lines):
        line = lines[i]
        if re.match(r'^R2321\w+', line):
            sub_code = line
            i += 1
            name_parts = []
            while i < len(lines) and lines[i] not in GRADES:
                name_parts.append(lines[i])
                i += 1
            sub_name = " ".join(name_parts)
            grade = lines[i] if i < len(lines) else "F"
            i += 1
            cr = 0.0
            if i < len(lines):
                try:
                    cr = float(lines[i])
                except:
                    cr = 0.0
            subjects.append({
                "subject_code": sub_code,
                "subject_name": sub_name,
                "internal_marks": "N/A",
                "grade": grade,
                "credits": cr,
                "source_pdf": Path(pdf_path).name,
                "semester": "2-1"
            })
        i += 1
    return htno, subjects

res_2_1_htno, res_2_1_subs = parse_2_1_pdf("Student_Results/Student_Results/pdfs/2-1 results.pdf")
print(f"2-1 results for {res_2_1_htno}: {len(res_2_1_subs)} subjects")
for s in res_2_1_subs:
    print(f"  {s['subject_code']}: {s['subject_name']} -> Grade: {s['grade']}, Credits: {s['credits']}")
