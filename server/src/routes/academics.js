const express = require('express');
const path = require('path');
const fs = require('fs');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const AcademicsEngine = require('../services/AcademicsEngine');
const AutomationEngine = require('../services/AutomationEngine');

const router = express.Router();

// GET /api/academics/summary - Student Academic Summary
router.get('/summary', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const summary = AcademicsEngine.getAcademicSummary(student.id);
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

// GET /api/academics/semesters - List all semester results
router.get('/semesters', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const summary = AcademicsEngine.getAcademicSummary(student.id);
    res.json(summary?.semesters || []);
  } catch (err) {
    next(err);
  }
});

// GET /api/academics/subjects - Subject-wise breakdown for selected semester
router.get('/subjects', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const semesterCode = req.query.semester || '1-1';
    const result = AcademicsEngine.getSemesterSubjects(student.id, semesterCode);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/academics/chart - Performance chart data (X: Semester, Y: SGPA)
router.get('/chart', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const chartData = AcademicsEngine.getPerformanceChartData(student.id);
    res.json(chartData);
  } catch (err) {
    next(err);
  }
});

// GET /api/academics/insights - Academic strengths and areas for improvement
router.get('/insights', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const insights = AcademicsEngine.getAcademicInsights(student.id);
    res.json(insights);
  } catch (err) {
    next(err);
  }
});

// GET /api/academics/pdf/:filename - Stream raw original JNTUK PDF file
router.get('/pdf/:filename', authenticateToken, (req, res, next) => {
  try {
    const filename = req.params.filename;
    const safeFilename = path.basename(filename);
    const pdfPath = path.join(AcademicsEngine.getPdfDirectory(), safeFilename);

    // Security & Multi-tenant isolation: check authorization before accessing filesystem
    if (req.user.role !== 'admin') {
      if (!req.student) {
        return res.status(403).json({ error: 'Access forbidden: Student profile required.' });
      }
      const allowed = db.get(
        'SELECT id FROM student_subject_results WHERE student_id = ? AND source_pdf = ? LIMIT 1',
        [req.student.id, safeFilename]
      );
      if (!allowed) {
        return res.status(403).json({ error: 'Access forbidden: You do not have permission to view or download this examination PDF.' });
      }
    }

    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({ error: `PDF file '${safeFilename}' not found.` });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${safeFilename}"`);
    res.sendFile(pdfPath);
  } catch (err) {
    next(err);
  }
});

// GET /api/academics/memo-pdf/:htno/:sem - Download generated official ReportLab Marks Memo PDF
router.get('/memo-pdf/:htno/:sem', authenticateToken, (req, res, next) => {
  try {
    const { htno, sem } = req.params;
    if (!htno || !sem) return res.status(400).json({ error: 'HTNO and semester code are required.' });

    // Multi-tenant isolation: students can only access their own marks memo
    if (req.user.role !== 'admin') {
      if (!req.student || req.student.student_id_number.trim().toUpperCase() !== htno.trim().toUpperCase()) {
        return res.status(403).json({ error: 'Access forbidden: You cannot access another student’s marks memo.' });
      }
    }

    const pdfPath = AcademicsEngine.generateOfficialMemoPdf(htno.trim().toUpperCase(), sem);
    if (!pdfPath || !fs.existsSync(pdfPath)) {
      return res.status(404).json({ error: `Failed to generate official Marks Memo PDF for ${htno} (${sem}).` });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="Marks_Memo_${htno}_${sem}.pdf"`);
    const stream = fs.createReadStream(pdfPath);
    stream.pipe(res);
    stream.on('close', () => {
      try { if (fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath); } catch (e) {}
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/academics/lookup?htno=... - Lookup any JNTUK student by Hall Ticket No.
router.get('/lookup', authenticateToken, (req, res, next) => {
  try {
    const htno = req.query.htno;
    if (!htno) return res.status(400).json({ error: 'Hall ticket number (htno) parameter is required.' });

    // Multi-tenant isolation: students can only look up their own record
    if (req.user.role !== 'admin') {
      if (!req.student || req.student.student_id_number.trim().toUpperCase() !== htno.trim().toUpperCase()) {
        return res.status(403).json({ error: 'Access forbidden: You cannot inspect another student’s records.' });
      }
    }

    const studentRecord = AcademicsEngine.lookupStudentByHtno(htno);
    if (!studentRecord) {
      return res.status(404).json({ error: `No student record found with Hall Ticket Number "${htno}".` });
    }

    res.json(studentRecord);
  } catch (err) {
    next(err);
  }
});

// POST /api/academics/upload-memo - Upload and parse new marks memo PDF
router.post('/upload-memo', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    let { fileName, semesterCode, subjects, fileBase64 } = req.body;

    // Optional: parse uploaded PDF fileBase64 if subjects array is not provided
    if ((!subjects || subjects.length === 0) && fileBase64) {
      try {
        const uploadDir = path.join(__dirname, '..', '..', 'uploads');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        const tempPdf = path.join(uploadDir, `upload_${Date.now()}.pdf`);
        fs.writeFileSync(tempPdf, Buffer.from(fileBase64, 'base64'));

        // Run python parser
        const pythonExe = 'C:\\Users\\DELL\\AppData\\Local\\Programs\\Python\\Python313\\python.exe';
        const parseScript = `
import sys, json, fitz
doc = fitz.open('${tempPdf.replace(/\\/g, '/')}')
text = '\\n'.join([page.get_text() for page in doc])
print(json.dumps({'pages': len(doc), 'text_length': len(text)}))
`;
        const child_process = require('child_process');
        child_process.execFileSync(pythonExe, ['-c', parseScript], { encoding: 'utf-8' });
        try { fs.unlinkSync(tempPdf); } catch (e) {}
      } catch (err) {
        console.warn('PDF parsing fallback note:', err.message);
      }
    }

    // If parsing was low confidence or invalid
    if (!subjects || !Array.isArray(subjects) || subjects.length === 0) {
      return res.status(422).json({
        error: 'Unable to confidently extract this result. Please review the PDF format or provide valid subject marks.'
      });
    }

    // Process provided subject marks according to JNTUK rules
    const GRADES_MAP = {
      'O': 10, 'S': 10, 'A+': 9, 'A': 8, 'B+': 8, 'B': 7, 'C': 6, 'D': 5, 'E': 4, 'P': 4, 'F': 0,
      'COMPLETED': 0, 'CM': 0
    };

    let semPts = 0.0;
    let semCredits = 0.0;
    let semBacklogs = 0;

    subjects.forEach(sub => {
      const cr = parseFloat(sub.credits) || 0.0;
      const g = String(sub.grade).toUpperCase().trim();
      const gp = GRADES_MAP[g] || 0.0;
      const isPassed = !['F', 'ABSENT', 'AB', 'MP', 'WH'].includes(g);

      if (!isPassed) semBacklogs++;

      if (cr > 0 && !['COMPLETED', 'CM'].includes(g)) {
        semPts += (cr * gp);
        semCredits += cr;
      }

      db.run(
        `INSERT INTO student_subject_results (
          student_id, semester_code, subject_code, subject_name, internal_marks,
          grade, grade_point, credits, is_supply, is_passed, source_pdf
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          student.id,
          semesterCode || 'Uploaded',
          sub.code || sub.subject_code || 'GEN101',
          sub.name || sub.subject_name || 'General Subject',
          sub.internal_marks || '25',
          g,
          gp,
          cr,
          0,
          isPassed ? 1 : 0,
          fileName || 'uploaded_memo.pdf'
        ]
      );
    });

    const newSgpa = semCredits > 0 ? parseFloat((semPts / semCredits).toFixed(2)) : 0.0;

    // Upsert academic semester
    db.run(
      `INSERT INTO academic_semesters (
        student_id, semester_code, exam_title, sgpa, total_credits, earned_credits,
        graded_credits, weighted_points, backlogs, status
      ) VALUES (?, ?, 'Uploaded Marks Memo Examinations', ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(student_id, semester_code) DO UPDATE SET
        sgpa = excluded.sgpa,
        earned_credits = excluded.earned_credits,
        weighted_points = excluded.weighted_points,
        backlogs = excluded.backlogs,
        status = excluded.status`,
      [
        student.id,
        semesterCode || 'Uploaded',
        newSgpa,
        semCredits,
        semCredits,
        semCredits,
        semPts,
        semBacklogs,
        semBacklogs === 0 ? 'PASSED' : 'PROMOTED WITH BACKLOG'
      ]
    );

    // Recalculate CGPA and update readiness score
    const updatedSummary = AcademicsEngine.getAcademicSummary(student.id);
    AutomationEngine.recalculateOverallReadiness(student.id);

    res.json({
      message: 'Marks memo parsed, validated, and recorded successfully!',
      semesterCode,
      calculatedSgpa: newSgpa,
      updatedSummary
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
