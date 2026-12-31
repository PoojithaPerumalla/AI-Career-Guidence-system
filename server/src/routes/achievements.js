const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/achievements
router.get('/', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const unlocked = db.all('SELECT * FROM achievements WHERE student_id = ? ORDER BY id DESC', [student.id]);
    const unlockedKeys = new Set(unlocked.map(a => a.badge_key));

    const ALL_BADGES = [
      { badge_key: 'welcome_badge', title: 'Future Engineer 🚀', description: 'Initiated your personalized 4-year engineering roadmap.', icon: 'Rocket' },
      { badge_key: 'first_accepted', title: 'First Blood ⚔️', description: 'Solved your first algorithmic coding challenge.', icon: 'Zap' },
      { badge_key: 'ten_solved', title: 'Problem Solver 💻', description: 'Solved 10 algorithmic problems across Data Structures.', icon: 'Code' },
      { badge_key: 'assessment_ace', title: 'Assessment Ace 🏆', description: 'Scored 80%+ on an official aptitude or technical test.', icon: 'Award' },
      { badge_key: 'course_complete_1', title: 'Foundation Master 📚', description: 'Finished all modules in Programming Foundations.', icon: 'CheckCircle2' },
      { badge_key: 'placement_ready', title: 'Placement Ready 🎯', description: 'Achieved a Career Readiness score of 70% or higher.', icon: 'Target' }
    ];

    const badges = ALL_BADGES.map(b => {
      const match = unlocked.find(u => u.badge_key === b.badge_key);
      return {
        ...b,
        isUnlocked: unlockedKeys.has(b.badge_key),
        unlockedAt: match ? match.unlocked_at : null
      };
    });

    res.json({
      unlockedCount: unlocked.length,
      totalCount: ALL_BADGES.length,
      badges
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
