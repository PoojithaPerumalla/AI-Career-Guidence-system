require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
const seedDatabase = require('./db/seed');
const errorHandler = require('./middleware/errorHandler');

// Route modules
const authRouter = require('./routes/auth');
const dashboardRouter = require('./routes/dashboard');
const studentRouter = require('./routes/student');
const roadmapRouter = require('./routes/roadmap');
const skillsRouter = require('./routes/skills');
const coursesRouter = require('./routes/courses');
const practiceRouter = require('./routes/practice');
const placementRouter = require('./routes/placement');
const notificationsRouter = require('./routes/notifications');
const achievementsRouter = require('./routes/achievements');
const resultsRouter = require('./routes/results');
const academicsRouter = require('./routes/academics');
const adminRouter = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Database & Auto-seed if first run
try {
  db.initSchema();
  const userCount = db.get('SELECT COUNT(*) as count FROM users')?.count || 0;
  if (userCount === 0) {
    console.log('⚡ First boot detected. Automatically seeding realistic Campus2Career data...');
    seedDatabase();
  }
} catch (err) {
  console.error('Database initialization warning:', err.message);
}

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logger for development
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString().slice(11, 19)}] ${req.method} ${req.originalUrl}`);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    platform: 'Campus2Career',
    tagline: 'Learn. Build. Prepare. Get Hired.',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/student', dashboardRouter);
app.use('/api/student', studentRouter);
app.use('/api/roadmap', roadmapRouter);
app.use('/api/skills', skillsRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/practice', practiceRouter);
app.use('/api/placement', placementRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/achievements', achievementsRouter);
app.use('/api/results', resultsRouter);
app.use('/api/academics', academicsRouter);
app.use('/api/admin', adminRouter);

// Serve static frontend assets if built
const clientDistPath = path.join(__dirname, '..', '..', 'client', 'dist');
app.use(express.static(clientDistPath));

app.get('*', (req, res, next) => {
  if (req.originalUrl.startsWith('/api')) {
    return next();
  }
  const indexPath = path.join(clientDistPath, 'index.html');
  const fs = require('fs');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.json({
      platform: 'Campus2Career API Server',
      status: 'Online',
      endpoints: {
        health: '/api/health',
        auth: '/api/auth',
        dashboard: '/api/student/dashboard',
        courses: '/api/courses',
        practice: '/api/practice',
        placement: '/api/placement'
      }
    });
  }
});

// Global Error Handler
app.use(errorHandler);

// Start server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🚀 Campus2Career API Server running at http://localhost:${PORT}`);
    console.log(`   Tagline: "Learn. Build. Prepare. Get Hired."`);
    console.log(`   Health Check: http://localhost:${PORT}/api/health`);
    console.log(`======================================================\n`);
  });
}

module.exports = app;
