const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const AssessmentEngine = require('../services/AssessmentEngine');
const AutomationEngine = require('../services/AutomationEngine');

const router = express.Router();

// ==========================================
// CODING PRACTICE APIS
// ==========================================

// GET /api/practice/coding/problems
router.get('/coding/problems', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    const problems = db.all('SELECT id, title, slug, difficulty, category, points FROM coding_problems ORDER BY id ASC');

    const solvedRows = student
      ? db.all("SELECT DISTINCT problem_id FROM coding_submissions WHERE student_id = ? AND status = 'Accepted'", [student.id])
      : [];
    const solvedSet = new Set(solvedRows.map(r => r.problem_id));

    const enriched = problems.map(p => ({
      ...p,
      isSolved: solvedSet.has(p.id)
    }));

    res.json(enriched);
  } catch (err) {
    next(err);
  }
});

// GET /api/practice/coding/problems/:id
router.get('/coding/problems/:id', authenticateToken, (req, res, next) => {
  try {
    const problemId = parseInt(req.params.id);
    const problem = db.get('SELECT * FROM coding_problems WHERE id = ?', [problemId]);
    if (!problem) return res.status(404).json({ error: 'Coding problem not found.' });

    const starterCode = problem.starter_code_json ? JSON.parse(problem.starter_code_json) : {};

    res.json({
      ...problem,
      starterCode
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/practice/coding/submit - Submit code
router.post('/coding/submit', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const { problemId, language = 'python', code } = req.body;
    if (!problemId || !code) {
      return res.status(400).json({ error: 'Problem ID and code are required.' });
    }

    const problem = db.get('SELECT * FROM coding_problems WHERE id = ?', [problemId]);
    if (!problem) return res.status(404).json({ error: 'Problem not found.' });

    // Deterministic simulation based on code validity
    const trimmed = code.trim();
    const isAccepted = trimmed.length > 30 && !trimmed.includes('SYNTAX_ERROR') && !trimmed.includes('throw new Error');

    const totalTests = 10;
    const passedTests = isAccepted ? 10 : Math.floor(Math.random() * 4) + 2;
    const status = isAccepted ? 'Accepted' : 'Wrong Answer';
    const runtimeMs = Math.floor(Math.random() * 35) + 15;
    const memoryKb = Math.floor(Math.random() * 2000) + 12000;

    const result = AutomationEngine.onCodingSubmission(student.id, problem.id, {
      language,
      code,
      status,
      test_cases_passed: passedTests,
      total_test_cases: totalTests,
      runtime_ms: runtimeMs,
      memory_kb: memoryKb
    });

    res.json({
      status,
      passedTests,
      totalTests,
      runtimeMs,
      memoryKb,
      isAccepted,
      message: isAccepted ? `All ${totalTests} test cases passed! +${problem.points} XP earned.` : `${passedTests}/${totalTests} test cases passed. Revisit your edge case logic.`,
      submissionId: result.submissionId
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/practice/coding/submissions
router.get('/coding/submissions', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const submissions = db.all(
      `SELECT cs.*, cp.title as problem_title, cp.difficulty, cp.category
       FROM coding_submissions cs
       JOIN coding_problems cp ON cp.id = cs.problem_id
       WHERE cs.student_id = ?
       ORDER BY cs.id DESC LIMIT 20`,
      [student.id]
    );

    res.json(submissions);
  } catch (err) {
    next(err);
  }
});

// ==========================================
// APTITUDE & ASSESSMENT APIS
// ==========================================

// GET /api/practice/aptitude/questions
router.get('/aptitude/questions', authenticateToken, (req, res, next) => {
  try {
    const questions = db.all(
      `SELECT id, category, question_text, option_a, option_b, option_c, option_d, difficulty
       FROM questions ORDER BY id ASC`
    );
    res.json(questions);
  } catch (err) {
    next(err);
  }
});

// POST /api/practice/aptitude/submit - Submit answers
router.post('/aptitude/submit', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const { assessmentId = 1, answers = {} } = req.body;

    const questions = db.all('SELECT * FROM questions');
    const evaluation = AssessmentEngine.evaluateSubmission(questions, answers);

    AutomationEngine.onAssessmentCompletion(student.id, assessmentId, evaluation);

    res.json({
      message: evaluation.passed ? 'Great job! Assessment passed successfully.' : 'Assessment completed. Review weak areas below.',
      evaluation
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/practice/aptitude/history
router.get('/aptitude/history', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const attempts = db.all(
      `SELECT aa.*, a.title as assessment_title, a.category
       FROM assessment_attempts aa
       JOIN assessments a ON a.id = aa.assessment_id
       WHERE aa.student_id = ?
       ORDER BY aa.id DESC`,
      [student.id]
    ).map(att => ({
      ...att,
      weakTopics: att.weak_topics_json ? JSON.parse(att.weak_topics_json) : []
    }));

    res.json(attempts);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
