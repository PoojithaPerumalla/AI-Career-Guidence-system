const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const SkillGapEngine = require('../services/SkillGapEngine');
const RecommendationEngine = require('../services/RecommendationEngine');
const ProfileAnalyzer = require('../services/ProfileAnalyzer');
const ReadinessCalculator = require('../services/ReadinessCalculator');
const AcademicsEngine = require('../services/AcademicsEngine');

const router = express.Router();

// GET /api/student/dashboard - Primary unified dynamic dashboard endpoint
router.get('/dashboard', authenticateToken, (req, res, next) => {
  try {
    const student = req.student;
    if (!student) {
      return res.status(404).json({ error: 'Student profile not found.' });
    }

    // 1. Fetch department details
    const department = db.get('SELECT code, name FROM departments WHERE id = ?', [student.department_id]);

    // 2. Fetch student skills with benchmarks
    const studentSkills = db.all(
      `SELECT s.id as skill_id, s.name, s.category, s.target_benchmark, ss.proficiency_level, ss.verified_by_assessment
       FROM student_skills ss
       JOIN skills s ON s.id = ss.skill_id
       WHERE ss.student_id = ?
       ORDER BY ss.proficiency_level DESC`,
      [student.id]
    );

    // 3. Run Skill Gap Engine
    const gapAnalysis = SkillGapEngine.analyzeSkillGap(student, studentSkills);

    // 4. Fetch Daily Tasks for today
    let dailyTasks = db.all(
      `SELECT * FROM daily_tasks WHERE student_id = ? ORDER BY completed ASC, id ASC`,
      [student.id]
    );

    // 5. Fetch Roadmap & Current Milestone
    const roadmap = db.get('SELECT * FROM roadmaps WHERE student_id = ?', [student.id]);
    const roadmapItems = roadmap
      ? db.all('SELECT * FROM roadmap_items WHERE roadmap_id = ? ORDER BY order_index ASC', [roadmap.id]).map(item => ({
          ...item,
          resources: item.resources_json ? JSON.parse(item.resources_json) : []
        }))
      : [];

    // 6. Fetch Enrolled Courses & Progress
    const enrollments = db.all(
      `SELECT e.id as enrollment_id, e.status, e.enrolled_at, e.completed_at,
              c.id as course_id, c.title, c.slug, c.category, c.level, c.target_year, c.icon_name, c.estimated_hours,
              COUNT(l.id) as total_lessons,
              COUNT(cp.id) as completed_lessons
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       LEFT JOIN lessons l ON l.course_id = c.id
       LEFT JOIN course_progress cp ON cp.enrollment_id = e.id AND cp.lesson_id = l.id
       WHERE e.student_id = ?
       GROUP BY e.id`,
      [student.id]
    );

    const courseProgress = enrollments.map(en => {
      const percentage = en.total_lessons > 0 ? Math.round((en.completed_lessons / en.total_lessons) * 100) : 0;
      return {
        ...en,
        progress_percentage: percentage
      };
    });

    // 7. Coding Stats
    const codingSubmissions = db.all(
      `SELECT cs.status, cp.difficulty, COUNT(*) as count
       FROM coding_submissions cs
       JOIN coding_problems cp ON cp.id = cs.problem_id
       WHERE cs.student_id = ?
       GROUP BY cs.status, cp.difficulty`,
      [student.id]
    );

    const distinctSolved = db.get(
      `SELECT COUNT(DISTINCT problem_id) as count FROM coding_submissions WHERE student_id = ? AND status = 'Accepted'`,
      [student.id]
    )?.count || 0;

    const easySolved = db.get(
      `SELECT COUNT(DISTINCT cs.problem_id) as count FROM coding_submissions cs
       JOIN coding_problems cp ON cp.id = cs.problem_id
       WHERE cs.student_id = ? AND cs.status = 'Accepted' AND cp.difficulty = 'Easy'`,
      [student.id]
    )?.count || 0;

    const mediumSolved = db.get(
      `SELECT COUNT(DISTINCT cs.problem_id) as count FROM coding_submissions cs
       JOIN coding_problems cp ON cp.id = cs.problem_id
       WHERE cs.student_id = ? AND cs.status = 'Accepted' AND cp.difficulty = 'Medium'`,
      [student.id]
    )?.count || 0;

    const hardSolved = db.get(
      `SELECT COUNT(DISTINCT cs.problem_id) as count FROM coding_submissions cs
       JOIN coding_problems cp ON cp.id = cs.problem_id
       WHERE cs.student_id = ? AND cs.status = 'Accepted' AND cp.difficulty = 'Hard'`,
      [student.id]
    )?.count || 0;

    const codingStats = {
      totalSolved: distinctSolved,
      easySolved,
      mediumSolved,
      hardSolved,
      streakDays: student.streak_days || 1,
      targetSolved: student.current_year <= 2 ? 8 : 15
    };

    // 8. Aptitude Stats
    const aptitudeAttempts = db.all(
      `SELECT aa.score, aa.total_marks, aa.percentage, aa.passed, a.category, aa.completed_at
       FROM assessment_attempts aa
       JOIN assessments a ON a.id = aa.assessment_id
       WHERE aa.student_id = ?`,
      [student.id]
    );

    const avgAptitude = aptitudeAttempts.length > 0
      ? Math.round(aptitudeAttempts.reduce((acc, cur) => acc + cur.percentage, 0) / aptitudeAttempts.length)
      : 0;

    const aptitudeStats = {
      testsAttempted: aptitudeAttempts.length,
      averageScore: avgAptitude,
      accuracyRate: avgAptitude > 0 ? `${avgAptitude}%` : 'Not tested yet',
      recentAttempts: aptitudeAttempts.slice(-3)
    };

    // 9. Placement & Job Stats
    const latestResume = db.get('SELECT ats_score, uploaded_at FROM resumes WHERE student_id = ? ORDER BY id DESC LIMIT 1', [student.id]);
    const latestInterview = db.get(
      `SELECT ir.overall_score, ir.technical_score, ir.communication_score
       FROM interview_results ir
       JOIN interviews i ON i.id = ir.interview_id
       WHERE i.student_id = ? ORDER BY ir.id DESC LIMIT 1`,
      [student.id]
    );

    const applications = db.all(
      `SELECT ja.status, COUNT(*) as count FROM job_applications ja WHERE ja.student_id = ? GROUP BY ja.status`,
      [student.id]
    );

    const appCounts = { Applied: 0, Assessment: 0, Interview: 0, Selected: 0, Rejected: 0 };
    applications.forEach(a => {
      if (appCounts[a.status] !== undefined) appCounts[a.status] = a.count;
    });

    const eligibleJobsCount = db.get(
      `SELECT COUNT(*) as count FROM jobs WHERE is_active = 1`,
      []
    )?.count || 0;

    const placementStats = {
      resumeScore: latestResume?.ats_score || null,
      mockInterviewScore: latestInterview?.overall_score || null,
      eligibleJobsCount,
      applications: {
        applied: appCounts.Applied + appCounts.Assessment + appCounts.Interview + appCounts.Selected + appCounts.Rejected,
        tests: appCounts.Assessment,
        interviews: appCounts.Interview,
        selected: appCounts.Selected
      }
    };

    // 10. Notifications
    const notifications = db.all(
      `SELECT * FROM notifications WHERE student_id = ? ORDER BY id DESC LIMIT 8`,
      [student.id]
    );

    // 11. Recommendations
    const allCourses = db.all('SELECT * FROM courses WHERE is_published = 1');
    const allProblems = db.all('SELECT * FROM coding_problems');
    const weakSkills = gapAnalysis.skills.filter(s => s.status === 'Missing' || s.status === 'Critical Gap');

    const generatedRecs = RecommendationEngine.generateRecommendations({
      student,
      weakSkills,
      courses: allCourses,
      codingProblems: allProblems
    });

    // 12. Year-wise Stage Details
    const stageInfo = ProfileAnalyzer.getYearStageDetails(student.current_year);

    // 13. JNTUK Academic Performance Summary
    const academicSummary = AcademicsEngine.getAcademicSummary(student.id);

    // Build complete unified response
    res.json({
      student: {
        id: student.id,
        fullName: student.full_name,
        studentIdNumber: student.student_id_number,
        email: req.user.email,
        department: department?.code || 'CSE',
        departmentName: department?.name || 'Computer Science & Engineering',
        currentYear: student.current_year,
        currentSemester: student.current_semester,
        programmingLanguage: student.programming_language,
        targetCareerRole: student.target_career_role,
        careerGoal: student.career_goal,
        cgpa: academicSummary?.cgpa ?? student.cgpa ?? 0.0,
        activeBacklogs: academicSummary?.activeBacklogs ?? student.active_backlogs ?? 0,
        streakDays: student.streak_days,
        avatarUrl: student.avatar_url,
        stageFocus: stageInfo
      },
      academics: academicSummary,
      career_readiness: student.career_readiness_score || 0,
      skills: studentSkills,
      skill_gap: gapAnalysis,
      daily_tasks: dailyTasks,
      roadmap: {
        info: roadmap,
        items: roadmapItems
      },
      recommendations: generatedRecs,
      course_progress: courseProgress,
      coding_stats: codingStats,
      aptitude_stats: aptitudeStats,
      placement_stats: placementStats,
      notifications: notifications
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
