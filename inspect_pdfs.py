import fitz
from pathlib import Path
import re

pdf_dir = Path("Student_Results/Student_Results/pdfs")
pdf_files = sorted(list(pdf_dir.glob("*.pdf")))

print(f"Total PDFs found: {len(pdf_files)}")

for pdf_file in pdf_files:
    print("\n" + "=" * 70)
    print(f"FILE: {pdf_file.name} ({pdf_file.stat().st_size} bytes)")
    doc = fitz.open(str(pdf_file))
    print(f"Total Pages: {len(doc)}")
    
    # Page 1 analysis
    page1 = doc[0]
    text1 = page1.get_text("text")
    lines1 = [l.strip() for l in text1.split("\n") if l.strip()]
    
    print("Header lines (first 8 lines):")
    for l in lines1[:8]:
        print(f"  {l}")
        
    print("\nSample result lines:")
    sample_lines = []
    for l in lines1:
        if re.search(r'\b\w{10}\b', l): # looks like htno
            sample_lines.append(l)
            if len(sample_lines) >= 4:
                break
    for sl in sample_lines:
        print(f"  {sl}")
        
    doc.close()
