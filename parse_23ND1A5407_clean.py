import fitz
from pathlib import Path
import re
import json

pdf_files = [
    ("1-1", "1-1 sem.pdf"),
    ("1-2", "1-2 sem.pdf"),
    ("2-1", "2-1 results.pdf"),
    ("2-2", "2-2 sem.pdf"),
    ("3-1", "3-1 sem.pdf"),
    ("3-1-supply", "3-1 supply.pdf"),
    ("3-2", "3-2 sem.pdf"),
]

pdf_dir = Path("Student_Results/Student_Results/pdfs")
student_htno = "23ND1A5407"

semester_data = {}

for sem_label, filename in pdf_files:
    pdf_path = pdf_dir / filename
    doc = fitz.open(str(pdf_path))
    semester_data[sem_label] = {
        "filename": filename,
        "subjects": []
    }
    
    # 2-1 results.pdf has a dedicated format for 23ND1A5407
    if filename == "2-1 results.pdf":
        text = doc[0].get_text("text")
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        # find table rows
        i = 0
        while i < len(lines):
            line = lines[i]
            if re.match(r'^R2321\w+', line):
                sub_code = line
                i += 1
                sub_name = lines[i]
                # check if subject name wraps to next line
                if i + 1 < len(lines) and not re.match(r'^[O|S|A\+|A|B\+|B|C|D|E|P|F|COMPLETED]', lines[i+1]) and not lines[i+1].isdigit():
                    i += 1
                    sub_name += " " + lines[i]
                i += 1
                grade = lines[i]
                i += 1
                credits = float(lines[i])
                semester_data[sem_label]["subjects"].append({
                    "code": sub_code,
                    "name": sub_name,
                    "internals": "N/A",
                    "grade": grade,
                    "credits": credits
                })
            i += 1
    elif filename in ["3-1 supply.pdf", "3-2 sem.pdf"]:
        # format:
        # SlNo . 23ND1A5407
        # 1
        # R233...
        # SUBNAME
        # IM
        # Res (P/F)
        # Grade
        # Credits
        for page in doc:
            text = page.get_text("text")
            if student_htno in text:
                lines = [l.strip() for l in text.split("\n") if l.strip()]
                i = 0
                while i < len(lines):
                    if student_htno in lines[i]:
                        i += 1
                        # read subjects until next student or EOF
                        while i < len(lines):
                            if re.search(r'\b2\dND\w{6}\b', lines[i]):
                                break
                            if re.match(r'^\d+$', lines[i]) and i + 1 < len(lines) and re.match(r'^R233\w+', lines[i+1]):
                                # row start
                                s_no = lines[i]
                                sub_code = lines[i+1]
                                sub_name = lines[i+2]
                                idx = i + 3
                                if not lines[idx].isdigit() and lines[idx] not in ['P', 'F', 'AB', 'COMPLETED', '-1']:
                                    sub_name += " " + lines[idx]
                                    idx += 1
                                im = lines[idx]
                                res = lines[idx+1]
                                grade = lines[idx+2]
                                cr = float(lines[idx+3])
                                semester_data[sem_label]["subjects"].append({
                                    "code": sub_code,
                                    "name": sub_name,
                                    "internals": im,
                                    "res": res,
                                    "grade": grade,
                                    "credits": cr
                                })
                                i = idx + 4
                                continue
                            i += 1
                        break
                    i += 1
    else:
        # Bulk JNTUK format:
        # Htno / Sno
        # Htno
        # Subcode
        # Subname
        # Internals
        # Grade
        # Credits
        for page in doc:
            text = page.get_text("text")
            if student_htno in text:
                lines = [l.strip() for l in text.split("\n") if l.strip()]
                i = 0
                while i < len(lines):
                    if lines[i] == student_htno:
                        sub_code = lines[i+1]
                        sub_name = lines[i+2]
                        idx = i + 3
                        if not lines[idx].isdigit() and lines[idx] not in ['COMPLETED', '-1', 'ABSENT']:
                            sub_name += " " + lines[idx]
                            idx += 1
                        im = lines[idx]
                        grade = lines[idx+1]
                        cr = float(lines[idx+2])
                        semester_data[sem_label]["subjects"].append({
                            "code": sub_code,
                            "name": sub_name,
                            "internals": im,
                            "grade": grade,
                            "credits": cr
                        })
                        i = idx + 3
                    else:
                        i += 1
    doc.close()

with open("student_23ND1A5407_parsed.json", "w") as f:
    json.dump(semester_data, f, indent=2)

print("Parsed successfully!")
for sem, info in semester_data.items():
    print(f"\nSemester {sem} ({info['filename']}): {len(info['subjects'])} subjects")
    for s in info['subjects']:
        print(f"  [{s['code']}] {s['name']} | Grade: {s['grade']} | Credits: {s['credits']}")
