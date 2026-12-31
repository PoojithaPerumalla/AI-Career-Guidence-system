const express = require('express');
const db = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Middleware: all admin routes require admin privileges
router.use(authenticateToken, requireAdmin);

// GET /api/admin/stats - Overview metrics
router.get('/stats', (req, res, next) => {
  try {
    const totalStudents = db.get('SELECT COUNT(*) as count FROM students')?.count || 0;
    const activeStudents = db.get("SELECT COUNT(*) as count FROM students WHERE last_active_date >= date('now', '-7 days')")?.count || totalStudents;
    const totalCourses = db.get('SELECT COUNT(*) as count FROM courses')?.count || 0;
    const totalAssessments = db.get('SELECT COUNT(*) as count FROM assessments')?.count || 0;
    const placementReady = db.get('SELECT COUNT(*) as count FROM students WHERE career_readiness_score >= 70')?.count || 0;
    const studentsPlaced = db.get("SELECT COUNT(DISTINCT student_id) as count FROM job_applications WHERE status = 'Selected'")?.count || 0;
    const totalJobs = db.get('SELECT COUNT(*) as count FROM jobs WHERE is_active = 1')?.count || 0;

    // Year-wise student distribution
    const yearDistribution = db.all(
      'SELECT current_year as year, COUNT(*) as count FROM students GROUP BY current_year ORDER BY current_year ASC'
    );

    // Department distribution
    const deptDistribution = db.all(
      `SELECT d.code, COUNT(s.id) as count
       FROM departments d
       LEFT JOIN students s ON s.department_id = d.id
       GROUP BY d.code`
    );

    res.json({
      totalStudents,
      activeStudents,
      totalCourses,
      totalAssessments,
      placementReady,
      studentsPlaced,
      totalJobs,
      yearDistribution,
      deptDistribution
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/students - View all students and their detailed readiness progress
router.get('/students', (req, res, next) => {
  try {
    const students = db.all(
      `SELECT s.id, s.full_name, s.student_id_number, u.email, d.code as department,
              s.current_year, s.current_semester, s.target_career_role, s.programming_language,
              s.career_readiness_score, s.streak_days, s.created_at, s.last_active_date
       FROM students s
       JOIN users u ON u.id = s.user_id
       JOIN departments d ON d.id = s.department_id
       ORDER BY s.career_readiness_score DESC, s.current_year DESC`
    );

    res.json(students);
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/courses - Create course
router.post('/courses', (req, res, next) => {
  try {
    const { title, slug, description, category, level = 'beginner', targetYear = 1, iconName = 'BookOpen', estimatedHours = 10 } = req.body;

    if (!title || !slug || !category) {
      return res.status(400).json({ error: 'Title, slug, and category are required.' });
    }

    const ins = db.run(
      `INSERT INTO courses (title, slug, description, category, level, target_year, icon_name, estimated_hours)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, slug.toLowerCase().trim(), description, category, level, parseInt(targetYear), iconName, parseInt(estimatedHours)]
    );

    res.status(201).json({ message: 'Course created successfully.', courseId: ins.lastInsertRowid });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/courses/:id/lessons - Add lesson to course
router.post('/courses/:id/lessons', (req, res, next) => {
  try {
    const courseId = parseInt(req.params.id);
    const { moduleTitle, title, durationMinutes = 20, content = '', videoUrl = '' } = req.body;

    if (!moduleTitle || !title) {
      return res.status(400).json({ error: 'Module title and lesson title are required.' });
    }

    const lastOrder = db.get('SELECT MAX(order_index) as max_order FROM lessons WHERE course_id = ?', [courseId])?.max_order || 0;

    const ins = db.run(
      `INSERT INTO lessons (course_id, module_title, title, order_index, content, duration_minutes, video_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [courseId, moduleTitle, title, lastOrder + 1, content, parseInt(durationMinutes), videoUrl]
    );

    res.status(201).json({ message: 'Lesson added successfully.', lessonId: ins.lastInsertRowid });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/jobs - Create job opening
router.post('/jobs', (req, res, next) => {
  try {
    const {
      companyName,
      companyLogo,
      roleTitle,
      location,
      jobType = 'Full-Time',
      minCgpa = 6.5,
      eligibleDepartments = ['CSE', 'IT'],
      eligibleYears = [4],
      requiredSkills = [],
      packageLpa = 10.0,
      applicationDeadline,
      description
    } = req.body;

    if (!companyName || !roleTitle || !location) {
      return res.status(400).json({ error: 'Company name, role title, and location are required.' });
    }

    const ins = db.run(
      `INSERT INTO jobs (company_name, company_logo, role_title, location, job_type, min_cgpa, eligible_departments_json, eligible_years_json, required_skills_json, package_lpa, application_deadline, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        companyName,
        companyLogo || 'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=100&h=100&fit=crop',
        roleTitle,
        location,
        jobType,
        parseFloat(minCgpa),
        JSON.stringify(eligibleDepartments),
        JSON.stringify(eligibleYears),
        JSON.stringify(requiredSkills),
        parseFloat(packageLpa),
        applicationDeadline || '2026-12-31',
        description || 'Exciting engineering role.'
      ]
    );

    res.status(201).json({ message: 'Job listing posted successfully.', jobId: ins.lastInsertRowid });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/problems - Create coding problem
router.post('/problems', (req, res, next) => {
  try {
    const { title, slug, difficulty, category, description, sampleInput, sampleOutput, starterCode = {}, points = 30 } = req.body;

    if (!title || !slug || !difficulty || !description) {
      return res.status(400).json({ error: 'Title, slug, difficulty, and description are required.' });
    }

    const ins = db.run(
      `INSERT INTO coding_problems (title, slug, difficulty, category, description, sample_input, sample_output, starter_code_json, points)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, slug.toLowerCase().trim(), difficulty, category || 'Algorithms', description, sampleInput, sampleOutput, JSON.stringify(starterCode), parseInt(points)]
    );

    res.status(201).json({ message: 'Coding problem created.', problemId: ins.lastInsertRowid });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
