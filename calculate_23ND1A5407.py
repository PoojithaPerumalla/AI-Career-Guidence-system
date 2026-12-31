import fitz
from pathlib import Path
import re
import json

GRADES_MAP = {
    "O": 10.0,
    "S": 10.0,
    "A+": 9.0,
    "A": 8.0,
    "B+": 8.0,
    "B": 7.0,
    "C": 6.0,
    "D": 5.0,
    "E": 4.0,
    "P": 4.0,
    "F": 0.0,
    "ABSENT": 0.0,
    "AB": 0.0,
    "MP": 0.0,
    "WH": 0.0,
    "COMPLETED": 0.0,
    "COMPLE": 0.0,
    "CM": 0.0,
    "NOT COMPLETED": 0.0
}

AUDIT_GRADES = {"COMPLETED", "COMPLE", "CM", "NOT COMPLETED"}
BACKLOG_GRADES = {"F", "ABSENT", "AB", "MP", "WH", "NOT COMPLETED"}

def is_backlog(grade):
    return str(grade).upper().strip() in BACKLOG_GRADES

def get_gp(grade):
    return GRADES_MAP.get(str(grade).upper().strip(), 0.0)

# Build unified extractor for 23ND1A5407 across all 7 PDFs
pdf_dir = Path("Student_Results/Student_Results/pdfs")

target_htno = "23ND1A5407"
academic_records = {}

# 1. 1-1 sem.pdf
doc_11 = fitz.open(str(pdf_dir / "1-1 sem.pdf"))
academic_records["1-1"] = {"filename": "1-1 sem.pdf", "subjects": []}
for page in doc_11:
    text = page.get_text("text")
    if target_htno in text:
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        for i, l in enumerate(lines):
            if l == target_htno:
                code = lines[i+1]
                name = lines[i+2]
                idx = i + 3
                if not lines[idx].isdigit() and lines[idx] not in ['COMPLETED', '-1', 'ABSENT']:
                    name += " " + lines[idx]
                    idx += 1
                im = lines[idx]
                grade = lines[idx+1]
                cr = float(lines[idx+2])
                academic_records["1-1"]["subjects"].append({
                    "code": code, "name": name, "internals": im, "grade": grade, "credits": cr
                })
doc_11.close()

# 2. 1-2 sem.pdf
doc_12 = fitz.open(str(pdf_dir / "1-2 sem.pdf"))
academic_records["1-2"] = {"filename": "1-2 sem.pdf", "subjects": []}
for page in doc_12:
    text = page.get_text("text")
    if target_htno in text:
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        for i, l in enumerate(lines):
            if l == target_htno:
                code = lines[i+1]
                name = lines[i+2]
                idx = i + 3
                if not lines[idx].isdigit() and lines[idx] not in ['COMPLETED', '-1', 'ABSENT']:
                    name += " " + lines[idx]
                    idx += 1
                im = lines[idx]
                grade = lines[idx+1]
                cr = float(lines[idx+2])
                academic_records["1-2"]["subjects"].append({
                    "code": code, "name": name, "internals": im, "grade": grade, "credits": cr
                })
doc_12.close()

# 3. 2-1 results.pdf
from test_parse_21 import parse_2_1_pdf
_, subs_21 = parse_2_1_pdf(pdf_dir / "2-1 results.pdf")
academic_records["2-1"] = {
    "filename": "2-1 results.pdf",
    "subjects": [{"code": s["subject_code"], "name": s["subject_name"], "internals": s["internal_marks"], "grade": s["grade"], "credits": s["credits"]} for s in subs_21]
}

# 4. 2-2 sem.pdf
doc_22 = fitz.open(str(pdf_dir / "2-2 sem.pdf"))
academic_records["2-2"] = {"filename": "2-2 sem.pdf", "subjects": []}
for page in doc_22:
    text = page.get_text("text")
    if target_htno in text:
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        for i, l in enumerate(lines):
            if l == target_htno:
                code = lines[i+1]
                name = lines[i+2]
                idx = i + 3
                if not lines[idx].isdigit() and lines[idx] not in ['COMPLETED', '-1', 'ABSENT']:
                    name += " " + lines[idx]
                    idx += 1
                im = lines[idx]
                grade = lines[idx+1]
                cr = float(lines[idx+2])
                academic_records["2-2"]["subjects"].append({
                    "code": code, "name": name, "internals": im, "grade": grade, "credits": cr
                })
doc_22.close()

# 5. 3-1 sem.pdf (Regular)
doc_31 = fitz.open(str(pdf_dir / "3-1 sem.pdf"))
academic_records["3-1"] = {"filename": "3-1 sem.pdf", "subjects": []}
for page in doc_31:
    text = page.get_text("text")
    if target_htno in text:
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        for i, l in enumerate(lines):
            if l == target_htno:
                code = lines[i+1]
                name = lines[i+2]
                idx = i + 3
                if not lines[idx].isdigit() and lines[idx] not in ['COMPLETED', '-1', 'ABSENT']:
                    name += " " + lines[idx]
                    idx += 1
                im = lines[idx]
                grade = lines[idx+1]
                cr = float(lines[idx+2])
                academic_records["3-1"]["subjects"].append({
                    "code": code, "name": name, "internals": im, "grade": grade, "credits": cr
                })
doc_31.close()

# 6. 3-1 supply.pdf
from test_parse_new_format import parse_new_format_pdf
sup_map = parse_new_format_pdf(pdf_dir / "3-1 supply.pdf", "3-1", is_supply=True)
academic_records["3-1-supply"] = {
    "filename": "3-1 supply.pdf",
    "subjects": [{"code": s["subject_code"], "name": s["subject_name"], "internals": s["internal_marks"], "grade": s["grade"], "credits": s["credits"]} for s in sup_map.get(target_htno, [])]
}

# 7. 3-2 sem.pdf
reg_32_map = parse_new_format_pdf(pdf_dir / "3-2 sem.pdf", "3-2", is_supply=False)
academic_records["3-2"] = {
    "filename": "3-2 sem.pdf",
    "subjects": [{"code": s["subject_code"], "name": s["subject_name"], "internals": s["internal_marks"], "grade": s["grade"], "credits": s["credits"]} for s in reg_32_map.get(target_htno, [])]
}

print(f"\nACADEMIC SUMMARY FOR STUDENT {target_htno}:")
print("=" * 80)

# Calculate SGPA for each semester
total_points_all = 0.0
total_credits_all = 0.0

# In 3-1, apply supply replacement!
# If student cleared subjects in supply, replace the 0 credit / F grade with the new passed grade & credits!
supply_lookup = {s["code"]: s for s in academic_records["3-1-supply"]["subjects"]}

for sem_code in ["1-1", "1-2", "2-1", "2-2", "3-1", "3-2"]:
    sem_info = academic_records[sem_code]
    subs = sem_info["subjects"]
    
    # Check if this is 3-1 with supply replacement
    is_31 = (sem_code == "3-1")
    
    print(f"\n--- Semester {sem_code} ({sem_info['filename']}) ---")
    sem_pts = 0.0
    sem_crs = 0.0
    sem_backlogs = 0
    
    for sub in subs:
        c = sub["credits"]
        g = sub["grade"]
        
        # Check supply replacement for 3-1
        replaced_str = ""
        if is_31 and sub["code"] in supply_lookup:
            sup_sub = supply_lookup[sub["code"]]
            if not is_backlog(sup_sub["grade"]):
                replaced_str = f" [SUPPLY PASSED -> Grade: {sup_sub['grade']}, Credits: {sup_sub['credits']}]"
                g = sup_sub["grade"]
                c = sup_sub["credits"]
        
        gp = get_gp(g)
        
        if is_backlog(g):
            sem_backlogs += 1
            
        # exclude audit/non-credit
        if c > 0 and g not in AUDIT_GRADES:
            sem_pts += (c * gp)
            sem_crs += c
            
        print(f"  {sub['code']}: {sub['name']} | Grade: {g} (GP: {gp}) | Credits: {c} | C*G: {c*gp:.1f}{replaced_str}")
        
    sgpa = round(sem_pts / sem_crs, 2) if sem_crs > 0 else 0.0
    status = "PASSED" if sem_backlogs == 0 else f"PROMOTED ({sem_backlogs} Backlog)"
    print(f"  >> TOTAL CREDITS: {sem_crs} | WEIGHTED POINTS: {sem_pts:.2f} | SGPA: {sgpa:.2f} | STATUS: {status}")
    
    total_points_all += sem_pts
    total_credits_all += sem_crs

cgpa = round(total_points_all / total_credits_all, 2) if total_credits_all > 0 else 0.0
print("\n" + "=" * 80)
print(f"FINAL CUMULATIVE ACADEMIC RECORD:")
print(f"Total Graded Credits : {total_credits_all}")
print(f"Total Weighted Points: {total_points_all:.2f}")
print(f"Calculated Final CGPA: {cgpa:.2f}")
print("=" * 80)
