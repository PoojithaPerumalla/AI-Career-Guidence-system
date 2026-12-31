const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const AutomationEngine = require('../services/AutomationEngine');

const router = express.Router();

// GET /api/student/profile
router.get('/profile', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const department = db.get('SELECT * FROM departments WHERE id = ?', [student.department_id]);
    res.json({
      ...student,
      department: department?.code || 'CSE',
      departmentName: department?.name || 'Computer Science'
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/student/profile - Updating profile automatically re-analyzes roadmap and readiness!
router.put('/profile', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const {
      fullName,
      currentYear,
      currentSemester,
      programmingLanguage,
      targetCareerRole,
      careerGoal,
      existingSkillsText,
      avatarUrl
    } = req.body;

    const yearInt = parseInt(currentYear) || student.current_year;
    const semInt = parseInt(currentSemester) || student.current_semester;
    const lang = programmingLanguage || student.programming_language;
    const role = targetCareerRole || student.target_career_role;

    db.run(
      `UPDATE students SET
        full_name = COALESCE(?, full_name),
        current_year = ?,
        current_semester = ?,
        programming_language = ?,
        target_career_role = ?,
        career_goal = COALESCE(?, career_goal),
        existing_skills_text = COALESCE(?, existing_skills_text),
        avatar_url = COALESCE(?, avatar_url),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        fullName,
        yearInt,
        semInt,
        lang,
        role,
        careerGoal,
        existingSkillsText,
        avatarUrl,
        student.id
      ]
    );

    // If year or target role changed, re-generate roadmap and recalculate readiness!
    if (yearInt !== student.current_year || role !== student.target_career_role) {
      AutomationEngine.onRegistration(student.id);
    } else {
      AutomationEngine.recalculateOverallReadiness(student.id);
    }

    const updated = db.get('SELECT * FROM students WHERE id = ?', [student.id]);
    res.json({
      message: 'Profile updated successfully and dashboard recalibrated.',
      student: updated
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/student/tasks/:id/complete - Mark daily task complete & update streak
router.post('/tasks/:id/complete', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    const taskId = parseInt(req.params.id);

    const task = db.get('SELECT * FROM daily_tasks WHERE id = ? AND student_id = ?', [taskId, student.id]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found or unauthorized.' });
    }

    if (task.completed) {
      return res.json({ message: 'Task already completed.', task });
    }

    db.run(
      `UPDATE daily_tasks SET completed = 1, completed_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [taskId]
    );

    // Increment streak and update active date
    db.run(
      `UPDATE students SET streak_days = streak_days + 1, last_active_date = CURRENT_DATE WHERE id = ?`,
      [student.id]
    );

    // Recalculate readiness
    AutomationEngine.recalculateOverallReadiness(student.id);

    const updatedTask = db.get('SELECT * FROM daily_tasks WHERE id = ?', [taskId]);
    const updatedStudent = db.get('SELECT streak_days, career_readiness_score FROM students WHERE id = ?', [student.id]);

    res.json({
      message: `Task completed! +${task.xp_reward} XP awarded. Streak updated to ${updatedStudent.streak_days} days!`,
      task: updatedTask,
      streakDays: updatedStudent.streak_days,
      careerReadinessScore: updatedStudent.career_readiness_score
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
