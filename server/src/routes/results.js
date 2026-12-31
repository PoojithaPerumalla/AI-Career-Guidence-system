const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const MarksMemoEngine = require('../services/MarksMemoEngine');
const AcademicsEngine = require('../services/AcademicsEngine');

const router = express.Router();

// GET /api/results/summary - Academic summary for authenticated student
router.get('/summary', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    // Check if real JNTUK academic data exists
    const jntukSummary = AcademicsEngine.getAcademicSummary(student.id);
    if (jntukSummary && jntukSummary.semesters && jntukSummary.semesters.length > 0) {
      return res.json({
        ...jntukSummary,
        totalCreditsEarned: jntukSummary.totalCreditsEarned || jntukSummary.totalGradedCredits,
        semesters: jntukSummary.semesters.map((s, idx) => ({
          ...s,
          semester_number: idx + 1,
          semester_code: s.semester_code || s.semester
        }))
      });
    }

    // Unindexed student: do not fabricate fake academic data
    return res.json({
      studentIdNumber: student.student_id_number,
      fullName: student.full_name,
      department: student.department || 'General',
      cgpa: student.cgpa || 0.0,
      latestSgpa: 0.0,
      totalCreditsEarned: 0.0,
      activeBacklogs: 0,
      hasAcademicData: false,
      classification: 'No Academic Records Imported',
      isPlacementEligible: false,
      semesters: [],
      notice: 'Student ID not found in imported JNTUK results. You can continue your profile, but academic results are unavailable until valid result data is imported.'
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/results/semester/:sem - Detailed marks memo for specific semester
router.get('/semester/:sem', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const semParam = String(req.params.sem);
    const semMapping = {
      '1': '1-1', '2': '1-2', '3': '2-1', '4': '2-2', '5': '3-1', '6': '3-2', '7': '4-1', '8': '4-2'
    };
    const semCode = semMapping[semParam] || semParam;

    const jntukSubjects = AcademicsEngine.getSemesterSubjects(student.id, semCode);
    if (jntukSubjects && jntukSubjects.subjects && jntukSubjects.subjects.length > 0) {
      const semInfo = jntukSubjects.semesterInfo || {};
      return res.json({
        hasAcademicData: true,
        institution: {
          name: "ST.MARY'S WOMEN'S ENGG COLLEGE, BUDAMPADU, GUNTUR (JNTUK)",
          autonomous_status: "Approved by AICTE, Affiliated to JNTUK Kakinada",
          address: "Budampadu, Guntur - 522017, Andhra Pradesh"
        },
        student: {
          id: student.id,
          fullName: student.full_name,
          rollNumber: student.student_id_number,
          department: student.department || 'AI & DS',
          semesterCode: semCode,
          semesterNumber: parseInt(semParam, 10) || 1
        },
        results: {
          sgpa: semInfo.sgpa || 0.0,
          totalCredits: semInfo.total_credits || semInfo.earned_credits || 0.0,
          earnedCredits: semInfo.earned_credits || 0.0,
          backlogs: semInfo.backlogs || 0,
          status: semInfo.status || 'PASSED'
        },
        subjects: jntukSubjects.subjects.map((sub) => ({
          subject_code: sub.subject_code,
          subject_name: sub.subject_name,
          internal_marks: sub.internal_marks || '25',
          external_marks: 'N/A',
          total_marks: (sub.grade_point || 0) * 10,
          grade: sub.grade,
          grade_point: sub.grade_point,
          credits: sub.credits,
          status: sub.is_passed ? 'PASS' : 'FAIL',
          is_supply: sub.is_supply === 1
        })),
        officialPdfUrl: `/api/academics/memo-pdf/${encodeURIComponent(student.student_id_number)}/${encodeURIComponent(semCode)}`,
        sourcePdfUrl: `/api/academics/pdf/${encodeURIComponent(jntukSubjects.subjects[0]?.source_pdf || `${semCode} sem.pdf`)}`
      });
    }

    // If no real JNTUK data exists, return clear empty state without fabrication
    return res.json({
      hasAcademicData: false,
      student: {
        id: student.id,
        fullName: student.full_name,
        rollNumber: student.student_id_number,
        department: student.department || 'General',
        semesterCode: semCode,
        semesterNumber: parseInt(semParam, 10) || 1
      },
      results: {
        sgpa: 0.0,
        totalCredits: 0.0,
        earnedCredits: 0.0,
        backlogs: 0,
        status: 'NO_DATA'
      },
      subjects: [],
      notice: 'Student ID not found in imported JNTUK results. You can continue your profile, but academic results are unavailable until valid result data is imported.'
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/results/lookup?htno=...&sem=... - Look up marks memo by Hall Ticket Number (HTNO) / Student ID
router.get('/lookup', authenticateToken, (req, res, next) => {
  try {
    const { htno, sem } = req.query;
    if (!htno) {
      return res.status(400).json({ error: 'Hall Ticket Number (htno) is required.' });
    }

    const trimmedHtno = htno.trim().toUpperCase();

    // Multi-tenant isolation: students can only look up their own record
    if (req.user.role !== 'admin') {
      if (!req.student || req.student.student_id_number.trim().toUpperCase() !== trimmedHtno) {
        return res.status(403).json({ error: 'Access forbidden: You cannot inspect another student’s records.' });
      }
    }
    const jntukLookup = AcademicsEngine.lookupStudentByHtno(trimmedHtno);
    if (jntukLookup && jntukLookup.student) {
      const st = jntukLookup.student;
      const availableSems = Object.keys(st.semesters || {});
      const targetSem = sem || (availableSems.length > 0 ? availableSems[availableSems.length - 1] : '1-1');
      const semData = st.semesters[targetSem] || st.semesters[availableSems[0]] || {};

      return res.json({
        summary: {
          studentIdNumber: st.htno,
          fullName: st.name && st.name !== 'N/A' ? st.name : `Student (${st.htno})`,
          department: st.branch,
          cgpa: st.cgpa || 0.0,
          totalCreditsEarned: st.total_credits || 0,
          activeBacklogs: st.total_backlogs || 0,
          classification: st.result_status || 'PASSED',
          isPlacementEligible: st.total_backlogs === 0 && (st.cgpa || 0) >= 6.5,
          semesters: availableSems.map((sc, i) => ({
            semester_code: sc,
            semester_number: i + 1,
            sgpa: st.semesters[sc]?.sgpa || 0.0,
            credits: st.semesters[sc]?.earned_credits || 0.0,
            status: st.semesters[sc]?.status || 'PASSED'
          }))
        },
        currentMemo: {
          institution: {
            name: jntukLookup.meta?.college_name || "ST.MARY'S WOMEN'S ENGG COLLEGE, BUDAMPADU, GUNTUR",
            autonomous_status: "Approved by AICTE, Affiliated to JNTUK Kakinada"
          },
          student: {
            rollNumber: st.htno,
            fullName: st.name && st.name !== 'N/A' ? st.name : `Student (${st.htno})`,
            department: st.branch,
            semesterCode: targetSem
          },
          results: {
            sgpa: semData.sgpa || 0.0,
            earnedCredits: semData.earned_credits || semData.total_credits || 0.0,
            backlogs: semData.backlogs || 0,
            status: semData.status || 'PASSED'
          },
          subjects: (semData.subjects || []).map(sub => ({
            subject_code: sub.subject_code,
            subject_name: sub.subject_name,
            internal_marks: sub.internal_marks || '25',
            external_marks: 'N/A',
            total_marks: (sub.grade_point || 0) * 10,
            grade: sub.grade,
            grade_point: sub.grade_point,
            credits: sub.credits,
            status: ['F', 'ABSENT', 'AB'].includes(String(sub.grade).toUpperCase()) ? 'FAIL' : 'PASS',
            is_supply: Boolean(sub.is_supply || sub.is_supply_cleared)
          })),
          officialPdfUrl: `/api/academics/memo-pdf/${encodeURIComponent(st.htno)}/${encodeURIComponent(targetSem)}`
        }
      });
    }

    const semNum = sem ? parseInt(sem, 10) : null;
    const lookupResult = MarksMemoEngine.getMarksMemoByHtno(htno, semNum);

    if (!lookupResult) {
      return res.status(404).json({ error: `No student record found with Hall Ticket Number "${htno}".` });
    }

    res.json(lookupResult);
  } catch (err) {
    next(err);
  }
});

// POST /api/results/regenerate - Recalculate & reseed semester data
router.post('/regenerate', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const completedSemesters = Math.max(1, (student.current_year - 1) * 2 + (student.current_semester % 2 === 0 ? 1 : 0));
    const summary = MarksMemoEngine.generateDefaultSemesterData(student.id, completedSemesters);

    res.json({
      message: 'Academic marks and semester results regenerated successfully.',
      summary
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
