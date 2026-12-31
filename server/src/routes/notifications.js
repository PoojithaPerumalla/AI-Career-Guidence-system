const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/notifications
router.get('/', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const notifications = db.all(
      `SELECT * FROM notifications WHERE student_id = ? ORDER BY id DESC LIMIT 20`,
      [student.id]
    );

    res.json(notifications);
  } catch (err) {
    next(err);
  }
});

// PUT /api/notifications/:id/read
router.put('/:id/read', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    const notifId = parseInt(req.params.id);

    db.run(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND student_id = ?',
      [notifId, student.id]
    );

    res.json({ message: 'Notification marked as read.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/notifications/read-all
router.post('/read-all', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    db.run(
      'UPDATE notifications SET is_read = 1 WHERE student_id = ?',
      [student.id]
    );
    res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
