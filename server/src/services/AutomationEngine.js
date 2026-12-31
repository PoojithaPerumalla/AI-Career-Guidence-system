// AutomationEngine: Core orchestrator automating student lifecycle events

const db = require('../db');
const ProfileAnalyzer = require('./ProfileAnalyzer');
const RoadmapEngine = require('./RoadmapEngine');
const SkillGapEngine = require('./SkillGapEngine');
const TaskGenerator = require('./TaskGenerator');
const ReadinessCalculator = require('./ReadinessCalculator');
const RecommendationEngine = require('./RecommendationEngine');
const ResumeAnalyzer = require('./ResumeAnalyzer');
const InterviewEvaluator = require('./InterviewEvaluator');

class AutomationEngine {
  // 1. Triggered immediately after student registration
  static onRegistration(studentId) {
    const student = db.get('SELECT * FROM students WHERE id = ?', [studentId]);
    if (!student) return null;

    // A. Profile Analysis
    const profileAnalysis = ProfileAnalyzer.analyzeProfile(student);

    // B. Assign initial skills
    const existingSkillsList = student.existing_skills_text
      ? student.existing_skills_text.split(/[,;\n]+/).map(s => s.trim().toLowerCase()).filter(Boolean)
      : [];

    const allSkills = db.all('SELECT * FROM skills');
    allSkills.forEach(skill => {
      const isKnown = existingSkillsList.some(k =>
        skill.name.toLowerCase().includes(k) || k.includes(skill.name.toLowerCase())
      );
      const initialProficiency = isKnown ? 50 : 15;

      db.run(
        `INSERT INTO student_skills (student_id, skill_id, proficiency_level, verified_by_assessment)
         VALUES (?, ?, ?, 0)
         ON CONFLICT(student_id, skill_id) DO UPDATE SET proficiency_level = excluded.proficiency_level`,
        [studentId, skill.id, initialProficiency]
      );
    });

    // C. Create Roadmap & Roadmap Items
    const generatedRoadmap = RoadmapEngine.generateDefaultRoadmap(student);
    const roadmapResult = db.run(
      `INSERT INTO roadmaps (student_id, title, target_role, current_stage)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(student_id) DO UPDATE SET title = excluded.title, current_stage = excluded.current_stage`,
      [studentId, generatedRoadmap.title, generatedRoadmap.target_role, generatedRoadmap.current_stage]
    );

    const roadmapRecord = db.get('SELECT id FROM roadmaps WHERE student_id = ?', [studentId]);
    const roadmapId = roadmapRecord ? roadmapRecord.id : roadmapResult.lastInsertRowid;

    // Delete existing items if any to rebuild cleanly
    db.run('DELETE FROM roadmap_items WHERE roadmap_id = ?', [roadmapId]);

    generatedRoadmap.items.forEach(item => {
      db.run(
        `INSERT INTO roadmap_items (roadmap_id, title, description, category, year_stage, order_index, status, resources_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          roadmapId,
          item.title,
          item.description,
          item.category,
          item.year_stage,
          item.order_index,
          item.status,
          JSON.stringify(item.resources)
        ]
      );
    });

    // D. Generate Daily Tasks
    const initialTasks = TaskGenerator.generateDailyTasks(student);
    initialTasks.forEach(task => {
      db.run(
        `INSERT INTO daily_tasks (student_id, title, description, category, target_url, xp_reward, completed)
         VALUES (?, ?, ?, ?, ?, ?, 0)`,
        [studentId, task.title, task.description, task.category, task.target_url, task.xp_reward]
      );
    });

    // E. Auto-enroll in 1st year foundation or relevant courses
    const relevantCourses = db.all('SELECT * FROM courses WHERE target_year <= ? LIMIT 2', [student.current_year]);
    relevantCourses.forEach(course => {
      db.run(
        `INSERT OR IGNORE INTO enrollments (student_id, course_id, status)
         VALUES (?, ?, 'in_progress')`,
        [studentId, course.id]
      );
    });

    // F. Award Initial "Journey Begun" Achievement
    db.run(
      `INSERT OR IGNORE INTO achievements (student_id, badge_key, title, description, icon)
       VALUES (?, 'welcome_badge', 'Future Engineer', 'Registered and initiated personalized career roadmap.', 'Rocket')`,
      [studentId]
    );

    // G. Create Welcome Notification
    const yearSuffix = student.current_year === 1 ? '1st' : (student.current_year === 2 ? '2nd' : (student.current_year === 3 ? '3rd' : '4th'));
    db.run(
      `INSERT INTO notifications (student_id, title, message, type, link)
       VALUES (?, 'Welcome to Campus2Career! 🎓', ?, 'task', '/dashboard')`,
      [
        studentId,
        `Your personalized ${yearSuffix} Year roadmap for "${student.target_career_role}" has been created. Start your daily tasks today!`
      ]
    );

    // H. Recalculate baseline readiness
    this.recalculateOverallReadiness(studentId);

    return { success: true, profileAnalysis, roadmapId };
  }

  // 2. Triggered on assessment completion
  static onAssessmentCompletion(studentId, assessmentId, result) {
    const student = db.get('SELECT * FROM students WHERE id = ?', [studentId]);
    if (!student) return null;

    // Record attempt
    db.run(
      `INSERT INTO assessment_attempts (student_id, assessment_id, score, total_marks, percentage, passed, weak_topics_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [studentId, assessmentId, result.score, result.totalMarks, result.percentage, result.passed ? 1 : 0, JSON.stringify(result.weakTopics)]
    );

    // Boost or calibrate skills verified by this assessment
    const assessment = db.get('SELECT * FROM assessments WHERE id = ?', [assessmentId]);
    if (assessment) {
      const skillsToUpdate = db.all(
        'SELECT DISTINCT skill_id FROM questions WHERE assessment_id = ? AND skill_id IS NOT NULL',
        [assessmentId]
      );

      skillsToUpdate.forEach(s => {
        db.run(
          `INSERT INTO student_skills (student_id, skill_id, proficiency_level, verified_by_assessment)
           VALUES (?, ?, ?, 1)
           ON CONFLICT(student_id, skill_id) DO UPDATE SET
             proficiency_level = MAX(proficiency_level, excluded.proficiency_level),
             verified_by_assessment = 1`,
          [studentId, s.skill_id, result.percentage]
        );
      });
    }

    // Award Achievement if passed with 80%+
    if (result.percentage >= 80) {
      db.run(
        `INSERT OR IGNORE INTO achievements (student_id, badge_key, title, description, icon)
         VALUES (?, 'assessment_ace', 'Assessment Ace', 'Scored 80%+ on an official aptitude/technical assessment.', 'Award')`,
        [studentId]
      );
    }

    // Alert notification
    if (result.weakTopics.length > 0) {
      db.run(
        `INSERT INTO notifications (student_id, title, message, type, link)
         VALUES (?, 'Skill Gap Alert', ?, 'gap_alert', '/career/skill-gap')`,
        [
          studentId,
          `Assessment detected weak areas in: ${result.weakTopics.join(', ')}. Practice exercises recommended.`
        ]
      );
    }

    this.recalculateOverallReadiness(studentId);
    return { success: true };
  }

  // 3. Triggered on course or lesson completion
  static onCourseProgress(studentId, courseId, lessonId) {
    // Get enrollment
    let enrollment = db.get('SELECT * FROM enrollments WHERE student_id = ? AND course_id = ?', [studentId, courseId]);
    if (!enrollment) {
      const ins = db.run("INSERT INTO enrollments (student_id, course_id, status) VALUES (?, ?, 'in_progress')", [studentId, courseId]);
      enrollment = { id: ins.lastInsertRowid };
    }

    // Mark lesson complete
    db.run(
      'INSERT OR IGNORE INTO course_progress (enrollment_id, lesson_id) VALUES (?, ?)',
      [enrollment.id, lessonId]
    );

    // Check if course fully completed
    const totalLessons = db.get('SELECT COUNT(*) as count FROM lessons WHERE course_id = ?', [courseId]).count || 1;
    const completedLessons = db.get(
      'SELECT COUNT(*) as count FROM course_progress WHERE enrollment_id = ?',
      [enrollment.id]
    ).count || 0;

    let isFinished = false;
    if (completedLessons >= totalLessons) {
      db.run(
        "UPDATE enrollments SET status = 'completed', completed_at = CURRENT_TIMESTAMP WHERE id = ?",
        [enrollment.id]
      );
      isFinished = true;

      // Award Certificate & Course Badge
      db.run(
        `INSERT OR IGNORE INTO achievements (student_id, badge_key, title, description, icon)
         VALUES (?, 'course_complete_' || ?, 'Course Master', 'Successfully finished all modules of an engineering course.', 'CheckCircle2')`,
        [studentId, courseId]
      );

      db.run(
        `INSERT INTO notifications (student_id, title, message, type, link)
         VALUES (?, 'Course Completed! 🎉', 'You finished the course and earned a verified Certificate of Completion.', 'recommendation', '/learning/certificates')`,
        [studentId]
      );
    }

    this.recalculateOverallReadiness(studentId);
    return { completedLessons, totalLessons, isFinished };
  }

  // 4. Triggered on coding submission
  static onCodingSubmission(studentId, problemId, submission) {
    const isAccepted = submission.status === 'Accepted';

    const ins = db.run(
      `INSERT INTO coding_submissions (student_id, problem_id, language, code, status, test_cases_passed, total_test_cases, runtime_ms, memory_kb)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId,
        problemId,
        submission.language,
        submission.code,
        submission.status,
        submission.test_cases_passed,
        submission.total_test_cases,
        submission.runtime_ms || 32,
        submission.memory_kb || 14200
      ]
    );

    if (isAccepted) {
      // Update streak
      db.run(
        `UPDATE students SET streak_days = streak_days + 1, last_active_date = CURRENT_DATE WHERE id = ?`,
        [studentId]
      );

      // Award badge if first solve or milestone
      const totalSolved = db.get(
        `SELECT COUNT(DISTINCT problem_id) as count FROM coding_submissions WHERE student_id = ? AND status = 'Accepted'`,
        [studentId]
      ).count || 0;

      if (totalSolved === 1) {
        db.run(
          `INSERT OR IGNORE INTO achievements (student_id, badge_key, title, description, icon)
           VALUES (?, 'first_accepted', 'First Blood ⚔️', 'Solved your first algorithmic challenge!', 'Zap')`,
          [studentId]
        );
      } else if (totalSolved >= 10) {
        db.run(
          `INSERT OR IGNORE INTO achievements (student_id, badge_key, title, description, icon)
           VALUES (?, 'ten_solved', 'Problem Solver 💻', 'Solved 10 algorithmic problems across Data Structures.', 'Code')`,
          [studentId]
        );
      }
    }

    this.recalculateOverallReadiness(studentId);
    return { submissionId: ins.lastInsertRowid, isAccepted };
  }

  // 5. Triggered on Resume Upload & Analysis
  static onResumeUpload(studentId, resumeText) {
    const student = db.get('SELECT * FROM students WHERE id = ?', [studentId]);
    if (!student) return null;

    const analysis = ResumeAnalyzer.analyze(resumeText, student.target_career_role);

    db.run(
      `INSERT INTO resumes (student_id, resume_text, parsed_skills_json, missing_skills_json, ats_score, strengths_json, suggestions_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId,
        resumeText,
        JSON.stringify(analysis.parsedSkills),
        JSON.stringify(analysis.missingSkills),
        analysis.atsScore,
        JSON.stringify(analysis.strengths),
        JSON.stringify(analysis.suggestions)
      ]
    );

    db.run(
      `INSERT INTO notifications (student_id, title, message, type, link)
       VALUES (?, 'Resume ATS Scan Complete 📄', ?, 'recommendation', '/placement/resume')`,
      [
        studentId,
        `Your resume scored ${analysis.atsScore}/100. Target role match: ${analysis.targetRoleMatchPercentage}%. View suggestions to improve.`
      ]
    );

    this.recalculateOverallReadiness(studentId);
    return analysis;
  }

  // 6. Triggered on Mock Interview
  static onMockInterview(studentId, interviewData) {
    const student = db.get('SELECT * FROM students WHERE id = ?', [studentId]);
    if (!student) return null;

    const evaluation = InterviewEvaluator.evaluateResponse(interviewData);

    const intResult = db.run(
      `INSERT INTO interviews (student_id, role_category, status)
       VALUES (?, ?, 'completed')`,
      [studentId, interviewData.roleCategory || 'Technical Interview']
    );

    const interviewId = intResult.lastInsertRowid;

    db.run(
      `INSERT INTO interview_results (interview_id, overall_score, technical_score, communication_score, problem_solving_score, strengths_json, improvement_areas_json, feedback_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        interviewId,
        evaluation.overallScore,
        evaluation.technicalScore,
        evaluation.communicationScore,
        evaluation.problemSolvingScore,
        JSON.stringify(evaluation.strengths),
        JSON.stringify(evaluation.improvementAreas),
        evaluation.feedbackText
      ]
    );

    db.run(
      `INSERT INTO notifications (student_id, title, message, type, link)
       VALUES (?, 'Mock Interview Evaluated 🎤', ?, 'assessment', '/placement/mock-interview')`,
      [
        studentId,
        `Your mock interview scored ${evaluation.overallScore}/100. Technical: ${evaluation.technicalScore}, Communication: ${evaluation.communicationScore}.`
      ]
    );

    this.recalculateOverallReadiness(studentId);
    return { interviewId, evaluation };
  }

  // 7. Dynamic 6-pillar Readiness Recalculation
  static recalculateOverallReadiness(studentId) {
    const student = db.get('SELECT * FROM students WHERE id = ?', [studentId]);
    if (!student) return 0;

    // Technical Assessment average
    const techAttempt = db.get(
      `SELECT AVG(percentage) as avg_score FROM assessment_attempts aa
       JOIN assessments a ON a.id = aa.assessment_id
       WHERE aa.student_id = ? AND a.category IN ('technical', 'role_readiness')`,
      [studentId]
    );
    const technicalScore = Math.round(techAttempt?.avg_score || 50);

    // Coding solved count
    const codingSolved = db.get(
      `SELECT COUNT(DISTINCT problem_id) as count FROM coding_submissions WHERE student_id = ? AND status = 'Accepted'`,
      [studentId]
    );
    const codingSolvedCount = codingSolved?.count || 0;

    // Aptitude average
    const aptAttempt = db.get(
      `SELECT AVG(percentage) as avg_score FROM assessment_attempts aa
       JOIN assessments a ON a.id = aa.assessment_id
       WHERE aa.student_id = ? AND a.category = 'aptitude'`,
      [studentId]
    );
    const aptitudeScore = Math.round(aptAttempt?.avg_score || 55);

    // Course completion percentage
    const enrollments = db.all(
      `SELECT e.id, e.status, COUNT(l.id) as total_lessons, COUNT(cp.id) as completed_lessons
       FROM enrollments e
       JOIN lessons l ON l.course_id = e.course_id
       LEFT JOIN course_progress cp ON cp.enrollment_id = e.id AND cp.lesson_id = l.id
       WHERE e.student_id = ?
       GROUP BY e.id`,
      [studentId]
    );

    let totalLessonsCount = 0;
    let completedLessonsCount = 0;
    enrollments.forEach(en => {
      totalLessonsCount += en.total_lessons || 0;
      completedLessonsCount += en.completed_lessons || 0;
    });

    const courseCompletionPercentage = totalLessonsCount > 0
      ? Math.round((completedLessonsCount / totalLessonsCount) * 100)
      : 30;

    // Latest Resume Score
    const latestResume = db.get(
      `SELECT ats_score FROM resumes WHERE student_id = ? ORDER BY id DESC LIMIT 1`,
      [studentId]
    );
    const resumeScore = latestResume?.ats_score || 45;

    // Latest Interview Score
    const latestInterview = db.get(
      `SELECT ir.overall_score FROM interview_results ir
       JOIN interviews i ON i.id = ir.interview_id
       WHERE i.student_id = ? ORDER BY ir.id DESC LIMIT 1`,
      [studentId]
    );
    const interviewScore = latestInterview?.overall_score || 50;

    // Execute Readiness Calculator
    const readiness = ReadinessCalculator.calculate({
      technicalScore,
      codingSolvedCount,
      codingTargetCount: student.current_year <= 2 ? 8 : 15,
      aptitudeScore,
      courseCompletionPercentage,
      resumeScore,
      interviewScore
    });

    // Save updated score in database
    db.run(
      'UPDATE students SET career_readiness_score = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [readiness.overallScore, studentId]
    );

    return readiness;
  }
}

module.exports = AutomationEngine;
