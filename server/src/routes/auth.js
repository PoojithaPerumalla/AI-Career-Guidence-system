const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { JWT_SECRET, authenticateToken } = require('../middleware/auth');
const AutomationEngine = require('../services/AutomationEngine');
const AcademicsEngine = require('../services/AcademicsEngine');

const router = express.Router();

const VALID_DEPARTMENTS = ['CSE', 'IT', 'AI & DS', 'ECE', 'EEE', 'Mechanical', 'Civil'];
const VALID_ROLES = [
  'Software Developer',
  'Full Stack Developer',
  'Data Analyst',
  'AI/ML Engineer',
  'Cloud/DevOps Engineer',
  'Cybersecurity Analyst',
  'Other'
];
const VALID_LANGUAGES = ['Python', 'Java', 'C++', 'C', 'JavaScript', 'Go'];

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      password,
      studentIdNumber,
      department,
      currentYear,
      currentSemester,
      programmingLanguage,
      targetCareerRole,
      careerGoal,
      existingSkills
    } = req.body;

    // Validation
    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    if (!studentIdNumber || !studentIdNumber.trim()) {
      return res.status(400).json({ error: 'Student ID / Roll Number is required.' });
    }
    if (!department || !VALID_DEPARTMENTS.includes(department)) {
      return res.status(400).json({ error: `Department must be one of: ${VALID_DEPARTMENTS.join(', ')}.` });
    }
    const yearInt = parseInt(currentYear);
    if (!yearInt || yearInt < 1 || yearInt > 4) {
      return res.status(400).json({ error: 'Current Year must be between 1 and 4.' });
    }
    const semInt = parseInt(currentSemester);
    if (!semInt || semInt < 1 || semInt > 8) {
      return res.status(400).json({ error: 'Current Semester must be between 1 and 8.' });
    }
    if (!programmingLanguage || !VALID_LANGUAGES.includes(programmingLanguage)) {
      return res.status(400).json({ error: `Programming language must be one of: ${VALID_LANGUAGES.join(', ')}.` });
    }
    if (!targetCareerRole || !VALID_ROLES.includes(targetCareerRole)) {
      return res.status(400).json({ error: `Target career role must be one of: ${VALID_ROLES.join(', ')}.` });
    }

    // Check unique email and student ID
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedHtno = studentIdNumber.trim().toUpperCase();

    const existingUser = db.get('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
    }

    const existingStudentId = db.get('SELECT id FROM students WHERE UPPER(student_id_number) = ?', [normalizedHtno]);
    if (existingStudentId) {
      return res.status(409).json({ error: 'This Student ID / Roll Number is already registered.' });
    }

    const deptRecord = db.get('SELECT id FROM departments WHERE code = ?', [department]);
    const deptId = deptRecord ? deptRecord.id : 1;

    // Check if real JNTUK academic results exist for this roll number
    const jntukLookup = AcademicsEngine.lookupStudentByHtno(normalizedHtno);
    const isJntukFound = !!jntukLookup;
    const initialCgpa = isJntukFound ? (jntukLookup.student.cgpa || 0.0) : 0.0;
    const initialBacklogs = isJntukFound ? (jntukLookup.student.total_backlogs || 0) : 0;

    // Hash password
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    // Insert user
    const userRes = db.run(
      "INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'student')",
      [normalizedEmail, passwordHash]
    );
    const userId = userRes.lastInsertRowid;

    // Insert student profile with normalized roll number and actual academic baseline
    const defaultAvatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(fullName.trim())}`;
    const studentRes = db.run(
      `INSERT INTO students (
        user_id, student_id_number, full_name, department_id, current_year,
        current_semester, programming_language, target_career_role, career_goal,
        existing_skills_text, avatar_url, cgpa, active_backlogs
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        normalizedHtno,
        fullName.trim(),
        deptId,
        yearInt,
        semInt,
        programmingLanguage,
        targetCareerRole,
        careerGoal ? careerGoal.trim() : `Succeed as a ${targetCareerRole}`,
        existingSkills ? existingSkills.trim() : programmingLanguage,
        defaultAvatar,
        initialCgpa,
        initialBacklogs
      ]
    );

    const studentId = studentRes.lastInsertRowid;

    // Trigger complete backend automation pipeline
    AutomationEngine.onRegistration(studentId);

    // Sync real JNTUK semester breakdown and subjects into SQLite if record exists
    if (isJntukFound) {
      AcademicsEngine.syncStudentAcademicData(studentId, normalizedHtno);
    }

    const user = { id: userId, email: normalizedEmail, role: 'student' };
    const student = db.get(`
      SELECT s.*, d.code as department, d.name as department_name 
      FROM students s
      LEFT JOIN departments d ON d.id = s.department_id
      WHERE s.id = ?
    `, [studentId]);

    const token = jwt.sign({ userId, role: 'student' }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: isJntukFound
        ? 'Registration successful. Academic results linked from JNTUK portal.'
        : 'Registration successful. Student ID not found in imported JNTUK results; profile created without academic records.',
      token,
      user,
      student,
      academicRecordLinked: isJntukFound,
      notice: isJntukFound
        ? null
        : 'Student ID not found in imported JNTUK results. You can continue your profile, but academic results are unavailable until valid result data is imported.'
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = db.get('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    let student = null;
    if (user.role === 'student') {
      student = db.get(`
        SELECT s.*, d.code as department, d.name as department_name 
        FROM students s
        LEFT JOIN departments d ON d.id = s.department_id
        WHERE s.user_id = ?
      `, [user.id]);

      // Automatically sync or verify academic records are populated for this student
      if (student && student.student_id_number) {
        AcademicsEngine.syncStudentAcademicData(student.id, student.student_id_number);
        student = db.get(`
          SELECT s.*, d.code as department, d.name as department_name 
          FROM students s
          LEFT JOIN departments d ON d.id = s.department_id
          WHERE s.id = ?
        `, [student.id]);
      }
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful.',
      token,
      user: { id: user.id, email: user.email, role: user.role },
      student
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
  res.json({
    user: req.user,
    student: req.student || null
  });
});

// GET /api/auth/demo-users
router.get('/demo-users', (req, res) => {
  const students = db.all(
    `SELECT s.id as student_id, u.id as user_id, u.email, s.full_name, s.current_year, s.current_semester,
            d.code as department, s.programming_language, s.target_career_role, s.career_readiness_score, s.avatar_url
     FROM students s
     JOIN users u ON u.id = s.user_id
     JOIN departments d ON d.id = s.department_id
     ORDER BY s.current_year ASC, s.id ASC`
  );

  const admin = db.get("SELECT id, email, role FROM users WHERE role = 'admin'");

  res.json({
    students,
    admin,
    defaultPassword: 'Student@123',
    adminPassword: 'Admin@123'
  });
});

module.exports = router;
