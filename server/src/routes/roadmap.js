const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const AutomationEngine = require('../services/AutomationEngine');

const router = express.Router();

// GET /api/roadmap - Returns student's personalized roadmap & items
router.get('/', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    let roadmap = db.get('SELECT * FROM roadmaps WHERE student_id = ?', [student.id]);
    if (!roadmap) {
      AutomationEngine.onRegistration(student.id);
      roadmap = db.get('SELECT * FROM roadmaps WHERE student_id = ?', [student.id]);
    }

    const items = db.all(
      'SELECT * FROM roadmap_items WHERE roadmap_id = ? ORDER BY year_stage ASC, order_index ASC',
      [roadmap.id]
    ).map(it => ({
      ...it,
      resources: it.resources_json ? JSON.parse(it.resources_json) : []
    }));

    res.json({
      roadmap,
      items
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/roadmap/items/:id/status - Update an item's status
router.put('/items/:id/status', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    const itemId = parseInt(req.params.id);
    const { status } = req.body;

    const validStatuses = ['completed', 'in_progress', 'pending', 'locked'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}.` });
    }

    const roadmap = db.get('SELECT id FROM roadmaps WHERE student_id = ?', [student.id]);
    if (!roadmap) return res.status(404).json({ error: 'Roadmap not found.' });

    const item = db.get('SELECT * FROM roadmap_items WHERE id = ? AND roadmap_id = ?', [itemId, roadmap.id]);
    if (!item) return res.status(404).json({ error: 'Roadmap milestone not found.' });

    db.run('UPDATE roadmap_items SET status = ? WHERE id = ?', [status, itemId]);

    // Recalculate readiness
    AutomationEngine.recalculateOverallReadiness(student.id);

    const updated = db.get('SELECT * FROM roadmap_items WHERE id = ?', [itemId]);
    res.json({
      message: 'Roadmap milestone status updated.',
      item: {
        ...updated,
        resources: updated.resources_json ? JSON.parse(updated.resources_json) : []
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
