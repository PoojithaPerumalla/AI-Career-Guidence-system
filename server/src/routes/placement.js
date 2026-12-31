const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const AutomationEngine = require('../services/AutomationEngine');

const router = express.Router();

// ==========================================
// RESUME APIS
// ==========================================

// POST /api/placement/resume/analyze
router.post('/resume/analyze', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const { resumeText } = req.body;
    if (!resumeText || !resumeText.trim()) {
      return res.status(400).json({ error: 'Resume text is required for ATS analysis.' });
    }

    const result = AutomationEngine.onResumeUpload(student.id, resumeText.trim());

    res.json({
      message: 'Resume analyzed successfully.',
      ...result
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/placement/resume/latest
router.get('/resume/latest', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const resume = db.get('SELECT * FROM resumes WHERE student_id = ? ORDER BY id DESC LIMIT 1', [student.id]);
    if (!resume) {
      return res.json({ resume: null });
    }

    res.json({
      resume: {
        id: resume.id,
        atsScore: resume.ats_score,
        parsedSkills: resume.parsed_skills_json ? JSON.parse(resume.parsed_skills_json) : [],
        missingSkills: resume.missing_skills_json ? JSON.parse(resume.missing_skills_json) : [],
        strengths: resume.strengths_json ? JSON.parse(resume.strengths_json) : [],
        suggestions: resume.suggestions_json ? JSON.parse(resume.suggestions_json) : [],
        uploadedAt: resume.uploaded_at,
        resumeText: resume.resume_text
      }
    });
  } catch (err) {
    next(err);
  }
});

// ==========================================
// MOCK INTERVIEW APIS
// ==========================================

const ROLE_INTERVIEW_QUESTIONS = {
  'Software Developer': [
    'Can you explain the difference between processes and threads, and how context switching impacts CPU latency?',
    'How does a Hash Map handle hash collisions internally, and what is its amortized vs worst-case complexity?',
    'Describe the steps you would take to find and debug a high memory leak in a production microservice.'
  ],
  'Full Stack Developer': [
    'Explain how the React Virtual DOM works and how reconciliation improves frontend rendering performance.',
    'What are the advantages of JWT authentication over traditional server-side sessions, and how do you handle token revocation?',
    'How do you design a database schema for an e-commerce checkout system ensuring ACID transactions?'
  ],
  'Data Analyst': [
    'What is the difference between a LEFT JOIN and a FULL OUTER JOIN, and when should you use Window functions in SQL?',
    'How do you handle missing or noisy data points when preparing a dataset for an executive dashboard?',
    'Explain the central limit theorem and its practical significance in hypothesis testing.'
  ],
  'AI/ML Engineer': [
    'What is the difference between L1 (Lasso) and L2 (Ridge) regularization and how do they impact feature weights?',
    'Explain how backpropagation computes gradients across deep neural network layers using the chain rule.',
    'How do you handle severe class imbalance in a classification problem?'
  ],
  'Cloud/DevOps Engineer': [
    'Explain the differences between Docker containers and virtual machines in terms of kernel sharing and resource isolation.',
    'What is the difference between blue-green deployment and canary deployment strategies?',
    'How does Kubernetes manage pod failover and service discovery across nodes?'
  ]
};

// GET /api/placement/interview/questions
router.get('/interview/questions', authenticateToken, (req, res) => {
  const student = req.student;
  const role = student?.target_career_role || 'Software Developer';
  const questions = ROLE_INTERVIEW_QUESTIONS[role] || ROLE_INTERVIEW_QUESTIONS['Software Developer'];

  res.json({
    role,
    questions
  });
});

// POST /api/placement/interview/evaluate
router.post('/interview/evaluate', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const { roleCategory, questionText, studentAnswer } = req.body;
    if (!questionText || !studentAnswer) {
      return res.status(400).json({ error: 'Question text and student answer are required.' });
    }

    const result = AutomationEngine.onMockInterview(student.id, {
      roleCategory: roleCategory || student.target_career_role,
      questionText,
      studentAnswer
    });

    res.json({
      message: 'Interview evaluated successfully.',
      ...result
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/placement/interview/history
router.get('/interview/history', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const interviews = db.all(
      `SELECT i.id, i.role_category, i.status, i.created_at,
              ir.overall_score, ir.technical_score, ir.communication_score, ir.problem_solving_score,
              ir.strengths_json, ir.improvement_areas_json, ir.feedback_text
       FROM interviews i
       JOIN interview_results ir ON ir.interview_id = i.id
       WHERE i.student_id = ?
       ORDER BY i.id DESC`,
      [student.id]
    ).map(item => ({
      ...item,
      strengths: item.strengths_json ? JSON.parse(item.strengths_json) : [],
      improvementAreas: item.improvement_areas_json ? JSON.parse(item.improvement_areas_json) : []
    }));

    res.json(interviews);
  } catch (err) {
    next(err);
  }
});

// ==========================================
// JOB BOARD & APPLICATION TRACKER APIS
// ==========================================

// GET /api/placement/jobs - Browse jobs with student eligibility check
router.get('/jobs', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    const jobs = db.all('SELECT * FROM jobs WHERE is_active = 1 ORDER BY id ASC');

    const department = student ? db.get('SELECT code FROM departments WHERE id = ?', [student.department_id])?.code : 'CSE';

    const applications = student
      ? db.all('SELECT job_id, status, applied_at FROM job_applications WHERE student_id = ?', [student.id])
      : [];
    const appMap = new Map();
    applications.forEach(a => appMap.set(a.job_id, a));

    const enriched = jobs.map(j => {
      const eligibleDepts = j.eligible_departments_json ? JSON.parse(j.eligible_departments_json) : [];
      const eligibleYears = j.eligible_years_json ? JSON.parse(j.eligible_years_json) : [];
      const requiredSkills = j.required_skills_json ? JSON.parse(j.required_skills_json) : [];

      const studentCgpa = student?.cgpa != null ? Number(student.cgpa) : 7.5;
      const studentBacklogs = student?.active_backlogs != null ? Number(student.active_backlogs) : 0;

      const deptMatch = !student || eligibleDepts.length === 0 || eligibleDepts.includes(department);
      const yearMatch = !student || eligibleYears.length === 0 || eligibleYears.includes(student.current_year);
      const cgpaMatch = !student || !j.min_cgpa || (studentCgpa >= j.min_cgpa);
      const backlogMatch = !student || studentBacklogs === 0;

      const isEligible = deptMatch && yearMatch && cgpaMatch && backlogMatch;

      let eligibilityReason = 'Eligible: Meets CGPA, 0 backlogs, year & department criteria.';
      if (!backlogMatch) {
        eligibilityReason = `Academic Criteria Unmet: ${studentBacklogs} active backlog(s) pending. Requires 0 backlogs.`;
      } else if (!cgpaMatch) {
        eligibilityReason = `CGPA Criteria Unmet: Minimum ${j.min_cgpa} required (Your CGPA: ${studentCgpa.toFixed(2)}).`;
      } else if (!yearMatch) {
        eligibilityReason = `Requires Year ${eligibleYears.join('/')} (You are in Year ${student.current_year}).`;
      } else if (!deptMatch) {
        eligibilityReason = `Requires Department ${eligibleDepts.join('/')} (Your branch: ${department}).`;
      }

      const app = appMap.get(j.id);

      return {
        ...j,
        eligibleDepartments: eligibleDepts,
        eligibleYears: eligibleYears,
        requiredSkills: requiredSkills,
        isEligible,
        cgpaMatch,
        backlogMatch,
        eligibilityReason,
        applicationStatus: app ? app.status : null,
        appliedAt: app ? app.applied_at : null
      };
    });

    res.json(enriched);
  } catch (err) {
    next(err);
  }
});

// POST /api/placement/jobs/:id/apply - 1-Click Job Application
router.post('/jobs/:id/apply', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const jobId = parseInt(req.params.id);
    const job = db.get('SELECT * FROM jobs WHERE id = ?', [jobId]);
    if (!job) return res.status(404).json({ error: 'Job opening not found.' });

    db.run(
      `INSERT INTO job_applications (student_id, job_id, status)
       VALUES (?, ?, 'Applied')
       ON CONFLICT(student_id, job_id) DO UPDATE SET status = 'Applied', updated_at = CURRENT_TIMESTAMP`,
      [student.id, jobId]
    );

    // Notification
    db.run(
      `INSERT INTO notifications (student_id, title, message, type, link)
       VALUES (?, 'Application Submitted! 🚀', ?, 'job', '/placement/jobs')`,
      [student.id, `Successfully applied to ${job.company_name} for "${job.role_title}". Application status is now in tracking.`]
    );

    // Recalculate readiness
    AutomationEngine.recalculateOverallReadiness(student.id);

    res.json({
      message: `Applied successfully to ${job.company_name} for ${job.role_title}!`,
      jobId,
      status: 'Applied'
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/placement/jobs/applications - Track application status pipeline
router.get('/jobs/applications', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const apps = db.all(
      `SELECT ja.id as application_id, ja.status, ja.applied_at, ja.updated_at,
              j.id as job_id, j.company_name, j.company_logo, j.role_title, j.location, j.package_lpa
       FROM job_applications ja
       JOIN jobs j ON j.id = ja.job_id
       WHERE ja.student_id = ?
       ORDER BY ja.updated_at DESC`,
      [student.id]
    );

    res.json(apps);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
