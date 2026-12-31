import fitz
from pathlib import Path
import re
import json

pdf_files = sorted(list(Path("Student_Results/Student_Results/pdfs").glob("*.pdf")))

student_htno = "23ND1A5407"
results = {}

for pdf in pdf_files:
    doc = fitz.open(str(pdf))
    results[pdf.name] = []
    
    # check each page
    for p_idx, page in enumerate(doc):
        text = page.get_text("text")
        if student_htno in text:
            # print page text
            lines = [l.strip() for l in text.split("\n") if l.strip()]
            results[pdf.name].append({
                "page": p_idx + 1,
                "lines": lines
            })
    doc.close()

with open("student_23ND1A5407_raw.json", "w") as f:
    json.dump(results, f, indent=2)

print("Saved raw text occurrences for 23ND1A5407 to student_23ND1A5407_raw.json")
