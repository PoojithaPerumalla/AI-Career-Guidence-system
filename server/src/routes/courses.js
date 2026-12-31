const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const AutomationEngine = require('../services/AutomationEngine');

const router = express.Router();

// GET /api/courses - All courses with student enrollment status
router.get('/', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    const courses = db.all('SELECT * FROM courses WHERE is_published = 1 ORDER BY target_year ASC, id ASC');

    const enrollments = student
      ? db.all('SELECT course_id, status FROM enrollments WHERE student_id = ?', [student.id])
      : [];
    const enrollMap = new Map();
    enrollments.forEach(e => enrollMap.set(e.course_id, e.status));

    const enriched = courses.map(c => ({
      ...c,
      isEnrolled: enrollMap.has(c.id),
      enrollmentStatus: enrollMap.get(c.id) || null
    }));

    res.json(enriched);
  } catch (err) {
    next(err);
  }
});

// GET /api/courses/my-learning - Enrolled courses with lesson progress
router.get('/my-learning', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const enrollments = db.all(
      `SELECT e.id as enrollment_id, e.status, e.enrolled_at, e.completed_at,
              c.id as course_id, c.title, c.slug, c.description, c.category, c.level, c.target_year, c.icon_name, c.estimated_hours,
              COUNT(l.id) as total_lessons,
              COUNT(cp.id) as completed_lessons
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       LEFT JOIN lessons l ON l.course_id = c.id
       LEFT JOIN course_progress cp ON cp.enrollment_id = e.id AND cp.lesson_id = l.id
       WHERE e.student_id = ?
       GROUP BY e.id
       ORDER BY e.status ASC, e.enrolled_at DESC`,
      [student.id]
    );

    const list = enrollments.map(en => ({
      ...en,
      progressPercentage: en.total_lessons > 0 ? Math.round((en.completed_lessons / en.total_lessons) * 100) : 0
    }));

    res.json(list);
  } catch (err) {
    next(err);
  }
});

// GET /api/courses/certificates - Completed courses with verified certificates
router.get('/certificates', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const completed = db.all(
      `SELECT e.id as enrollment_id, e.completed_at,
              c.id as course_id, c.title, c.category, c.level, c.estimated_hours,
              d.name as department_name
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       JOIN students s ON s.id = e.student_id
       JOIN departments d ON d.id = s.department_id
       WHERE e.student_id = ? AND e.status = 'completed'`,
      [student.id]
    );

    const certificates = completed.map(c => ({
      certificateId: `C2C-${student.id}-${c.course_id}-${new Date(c.completed_at).getFullYear()}`,
      studentName: student.full_name,
      studentIdNumber: student.student_id_number,
      courseTitle: c.title,
      category: c.category,
      department: c.department_name,
      issueDate: c.completed_at,
      credentialUrl: `/verify/certificate/C2C-${student.id}-${c.course_id}`
    }));

    res.json(certificates);
  } catch (err) {
    next(err);
  }
});

// GET /api/courses/:id - Single course with modules and lessons
router.get('/:id', authenticateToken, (req, res, next) => {
  try {
    const courseId = parseInt(req.params.id);
    const student = req.student;

    const course = db.get('SELECT * FROM courses WHERE id = ?', [courseId]);
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    const lessons = db.all('SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index ASC', [courseId]);

    // Check enrollment
    let enrollment = null;
    let completedLessonIds = [];

    if (student) {
      enrollment = db.get('SELECT * FROM enrollments WHERE student_id = ? AND course_id = ?', [student.id, courseId]);
      if (enrollment) {
        const completedRows = db.all('SELECT lesson_id FROM course_progress WHERE enrollment_id = ?', [enrollment.id]);
        completedLessonIds = completedRows.map(r => r.lesson_id);
      }
    }

    // Group lessons by module
    const moduleMap = {};
    lessons.forEach(lesson => {
      const isComplete = completedLessonIds.includes(lesson.id);
      if (!moduleMap[lesson.module_title]) {
        moduleMap[lesson.module_title] = [];
      }
      moduleMap[lesson.module_title].push({
        ...lesson,
        isCompleted: isComplete
      });
    });

    const modules = Object.keys(moduleMap).map(title => ({
      title,
      lessons: moduleMap[title]
    }));

    res.json({
      course,
      modules,
      totalLessons: lessons.length,
      completedLessonsCount: completedLessonIds.length,
      progressPercentage: lessons.length > 0 ? Math.round((completedLessonIds.length / lessons.length) * 100) : 0,
      isEnrolled: !!enrollment,
      enrollment
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/courses/:id/enroll - Enroll in a course
router.post('/:id/enroll', authenticateToken, (req, res, next) => {
  try {
    const courseId = parseInt(req.params.id);
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const course = db.get('SELECT * FROM courses WHERE id = ?', [courseId]);
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    db.run(
      `INSERT OR IGNORE INTO enrollments (student_id, course_id, status) VALUES (?, ?, 'in_progress')`,
      [student.id, courseId]
    );

    res.json({
      message: `Enrolled in "${course.title}".`,
      courseId
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/courses/:id/lessons/:lessonId/complete - Mark lesson complete
router.post('/:id/lessons/:lessonId/complete', authenticateToken, (req, res, next) => {
  try {
    const courseId = parseInt(req.params.id);
    const lessonId = parseInt(req.params.lessonId);
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const result = AutomationEngine.onCourseProgress(student.id, courseId, lessonId);

    res.json({
      message: result.isFinished ? 'Congratulations! You completed this entire course! 🎉' : 'Lesson marked as complete.',
      ...result
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
