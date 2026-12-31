const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const SkillGapEngine = require('../services/SkillGapEngine');

const router = express.Router();

// GET /api/skills - All master skills
router.get('/', authenticateToken, (req, res, next) => {
  try {
    const skills = db.all('SELECT * FROM skills ORDER BY category, name');
    res.json(skills);
  } catch (err) {
    next(err);
  }
});

// GET /api/skills/my-skills - Student's specific skill inventory
router.get('/my-skills', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    const skills = db.all(
      `SELECT s.id as skill_id, s.name, s.category, s.description, s.target_benchmark,
              ss.proficiency_level, ss.verified_by_assessment, ss.updated_at
       FROM student_skills ss
       JOIN skills s ON s.id = ss.skill_id
       WHERE ss.student_id = ?
       ORDER BY ss.proficiency_level DESC`,
      [student.id]
    );
    res.json(skills);
  } catch (err) {
    next(err);
  }
});

// GET /api/skill-gap - Precision gap analysis vs target role
router.get('/gap', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    const studentSkills = db.all(
      `SELECT s.id as skill_id, s.name, s.category, s.target_benchmark, ss.proficiency_level, ss.verified_by_assessment
       FROM student_skills ss
       JOIN skills s ON s.id = ss.skill_id
       WHERE ss.student_id = ?`,
      [student.id]
    );

    const gap = SkillGapEngine.analyzeSkillGap(student, studentSkills);
    res.json(gap);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
