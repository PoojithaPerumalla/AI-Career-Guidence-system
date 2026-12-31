import fitz
from pathlib import Path
import re

GRADES = {"O", "S", "A+", "A", "B+", "B", "C", "D", "E", "F", "P", "COMPLETED", "NOT COMPLETED", "ABSENT", "AB", "MP", "WH"}

def parse_new_format_pdf(pdf_path, sem_code, is_supply=False):
    doc = fitz.open(str(pdf_path))
    students = {}
    current_htno = None
    
    for page in doc:
        text = page.get_text("text")
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        
        i = 0
        while i < len(lines):
            l = lines[i]
            
            # Check for student row header e.g. "1 . 23ND1A0403" or "2 . 23ND1A5407"
            m_htno = re.search(r'(?:^\d+\s*\.\s*)?([0-9A-Za-z]{10})', l)
            if m_htno and ("ND" in l or "1A" in l or "5A" in l):
                current_htno = m_htno.group(1).upper()
                if current_htno not in students:
                    students[current_htno] = []
                i += 1
                continue
                
            # Check for subject line
            # Format:
            # SNo e.g. "1" or "2"
            # SubCode e.g. "R2331043"
            # SubName e.g. "ANTENNAS AND WAVE PROPAGATION"
            # IM e.g. "22"
            # Res e.g. "P" or "F"
            # Grade e.g. "E"
            # Credits e.g. "3.0"
            if re.match(r'^[R0-9A-Za-z]{7,8}$', l) and (l.startswith("R") or l.startswith("A")):
                sub_code = l
                # check previous line: was it an integer sequence number?
                # next lines:
                i += 1
                name_parts = []
                while i < len(lines) and not re.match(r'^-?\d+$', lines[i]):
                    name_parts.append(lines[i])
                    i += 1
                sub_name = " ".join(name_parts)
                im = lines[i] if i < len(lines) else "0"
                i += 1
                res = lines[i] if i < len(lines) else ""
                i += 1
                grade = lines[i] if i < len(lines) else ""
                i += 1
                cr = 0.0
                if i < len(lines):
                    try:
                        cr = float(lines[i])
                    except:
                        pass
                
                if current_htno:
                    students[current_htno].append({
                        "subject_code": sub_code,
                        "subject_name": sub_name,
                        "internal_marks": im,
                        "result": res,
                        "grade": grade,
                        "credits": cr,
                        "is_supply": is_supply,
                        "semester": sem_code,
                        "source_pdf": Path(pdf_path).name
                    })
            i += 1
    doc.close()
    return students

sup_students = parse_new_format_pdf("Student_Results/Student_Results/pdfs/3-1 supply.pdf", "3-1", is_supply=True)
print(f"Total students in 3-1 supply: {len(sup_students)}")
if "23ND1A5407" in sup_students:
    print("23ND1A5407 found in 3-1 supply:", sup_students["23ND1A5407"])

reg_32_students = parse_new_format_pdf("Student_Results/Student_Results/pdfs/3-2 sem.pdf", "3-2", is_supply=False)
print(f"Total students in 3-2 regular: {len(reg_32_students)}")
if "23ND1A5407" in reg_32_students:
    print(f"23ND1A5407 found in 3-2: {len(reg_32_students['23ND1A5407'])} subjects")
    for s in reg_32_students['23ND1A5407']:
        print(f"  {s['subject_code']} - {s['subject_name']} | Grade: {s['grade']} | Credits: {s['credits']}")
