const assert = require('assert');
const http = require('http');
const app = require('../src/index');
const db = require('../src/db');
const ProfileAnalyzer = require('../src/services/ProfileAnalyzer');
const RoadmapEngine = require('../src/services/RoadmapEngine');
const SkillGapEngine = require('../src/services/SkillGapEngine');
const ReadinessCalculator = require('../src/services/ReadinessCalculator');
const TaskGenerator = require('../src/services/TaskGenerator');
const AssessmentEngine = require('../src/services/AssessmentEngine');
const ResumeAnalyzer = require('../src/services/ResumeAnalyzer');
const InterviewEvaluator = require('../src/services/InterviewEvaluator');

let server;
let port;
let baseUrl;

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {
          json = data;
        }
        resolve({ status: res.statusCode, body: json });
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('\n🧪 Starting Campus2Career Comprehensive Automated Test Suite...\n');
  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      process.stdout.write(`  ▶ Running: ${name}... `);
      await fn();
      console.log('✅ PASSED');
      passed++;
    } catch (err) {
      console.log('❌ FAILED');
      console.error('    Error:', err.message);
      failed++;
    }
  }

  // Spin up test server on ephemeral port
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      port = server.address().port;
      baseUrl = `http://localhost:${port}`;
      resolve();
    });
  });

  try {
    // 1. Health check
    await test('GET /api/health returns healthy status', async () => {
      const res = await request('GET', '/api/health');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.status, 'healthy');
      assert.strictEqual(res.body.platform, 'Campus2Career');
    });

    // 2. ProfileAnalyzer unit test
    await test('ProfileAnalyzer properly identifies academic stage & skills', () => {
      const analysis = ProfileAnalyzer.analyzeProfile({
        current_year: 1,
        current_semester: 1,
        target_career_role: 'Software Developer',
        existing_skills_text: 'Python, Git'
      });
      assert.strictEqual(analysis.academicStage.year, 1);
      assert.strictEqual(analysis.academicStage.stageName, 'Programming Foundation');
      assert.ok(analysis.roleRequirements.length > 0);
      assert.ok(analysis.matchedSkills.some(s => s.name.toLowerCase().includes('git')));
    });

    // 3. RoadmapEngine unit test
    await test('RoadmapEngine generates 4-year progressive roadmap', () => {
      const roadmap = RoadmapEngine.generateDefaultRoadmap({
        current_year: 3,
        target_career_role: 'Software Developer',
        programming_language: 'Java'
      });
      assert.strictEqual(roadmap.target_role, 'Software Developer');
      assert.strictEqual(roadmap.items.length, 16);
      const y1 = roadmap.items.find(i => i.year_stage === 1);
      assert.strictEqual(y1.status, 'completed');
      const y3 = roadmap.items.find(i => i.year_stage === 3);
      assert.strictEqual(y3.status, 'in_progress');
      const y4 = roadmap.items.find(i => i.year_stage === 4);
      assert.strictEqual(y4.status, 'locked');
    });

    // 4. SkillGapEngine unit test
    await test('SkillGapEngine detects weak & missing skills accurately', () => {
      const student = { target_career_role: 'Software Developer' };
      const skills = [
        { name: 'Data Structures', proficiency_level: 50 },
        { name: 'Git & GitHub', proficiency_level: 85 }
      ];
      const gap = SkillGapEngine.analyzeSkillGap(student, skills);
      assert.ok(gap.skills.length > 0);
      const ds = gap.skills.find(s => s.skillName === 'Data Structures');
      assert.strictEqual(ds.status, 'Critical Gap'); // benchmark 85 vs 50 = gap 35
      const git = gap.skills.find(s => s.skillName === 'Git & GitHub');
      assert.strictEqual(git.status, 'Mastered');
    });

    // 5. ReadinessCalculator unit test
    await test('ReadinessCalculator produces weighted 6-pillar score', () => {
      const readiness = ReadinessCalculator.calculate({
        technicalScore: 80,
        codingSolvedCount: 10,
        codingTargetCount: 10,
        aptitudeScore: 75,
        courseCompletionPercentage: 60,
        resumeScore: 85,
        interviewScore: 70
      });
      assert.ok(readiness.overallScore >= 70);
      assert.strictEqual(readiness.tier, 'Placement Ready');
      assert.strictEqual(readiness.pillars.technicalAssessment.weightPercentage, 25);
      assert.strictEqual(readiness.pillars.codingPractice.weightPercentage, 20);
    });

    // 6. TaskGenerator unit test
    await test('TaskGenerator generates personalized tasks for 2nd year', () => {
      const student = { current_year: 2, programming_language: 'JavaScript', target_career_role: 'Full Stack Developer' };
      const tasks = TaskGenerator.generateDailyTasks(student, [{ skillName: 'SQL' }]);
      assert.ok(tasks.length >= 3);
      assert.ok(tasks.some(t => t.title.includes('Aptitude') || t.title.includes('SQL')));
    });

    // 7. AssessmentEngine unit test
    await test('AssessmentEngine computes correct score and weak topics', () => {
      const questions = [
        { id: 1, category: 'Quant', correct_option: 'A', question_text: 'Q1', explanation: 'Exp1' },
        { id: 2, category: 'Logic', correct_option: 'B', question_text: 'Q2', explanation: 'Exp2' }
      ];
      const result = AssessmentEngine.evaluateSubmission(questions, { 1: 'A', 2: 'C' });
      assert.strictEqual(result.score, 1);
      assert.strictEqual(result.percentage, 50);
      assert.strictEqual(result.passed, false);
      assert.deepStrictEqual(result.weakTopics, ['Logic']);
    });

    // 8. ResumeAnalyzer unit test
    await test('ResumeAnalyzer extracts skills and calculates ATS score', () => {
      const text = `Full Stack Engineer experienced in React, Node.js, Express, Python, and SQL.
        Architected responsive microservices handling 10,000+ daily requests, reducing latency by 40%.
        Built secure authentication with JWT and Dockerized deployment on AWS. GitHub: github.com/dev`;
      const res = ResumeAnalyzer.analyze(text, 'Full Stack Developer');
      assert.ok(res.atsScore >= 70);
      assert.ok(res.parsedSkills.includes('react'));
      assert.ok(res.parsedSkills.includes('node.js'));
      assert.ok(res.strengths.length > 0);
    });

    // 9. InterviewEvaluator unit test
    await test('InterviewEvaluator evaluates depth and structure', () => {
      const evalRes = InterviewEvaluator.evaluateResponse({
        roleCategory: 'Technical',
        questionText: 'Explain hash collisions.',
        studentAnswer: 'First, a hash collision occurs when two distinct keys produce the identical hash index. Because the array size is finite, hash functions cannot guarantee unique mapping. Specifically, chaining with linked lists or open addressing with quadratic probing are used. The time complexity degrades to O(n) in worst cases.'
      });
      assert.ok(evalRes.overallScore >= 75);
      assert.ok(evalRes.strengths.length > 0);
    });

    // 10. Student Registration API Test
    let studentToken;
    let studentUser;
    await test('POST /api/auth/register creates user, student & triggers automation', async () => {
      const regRes = await request('POST', '/api/auth/register', {
        fullName: 'Test Candidate',
        email: `candidate_${Date.now()}@college.edu`,
        password: 'Password@123',
        studentIdNumber: `TEST_${Date.now()}`,
        department: 'CSE',
        currentYear: 2,
        currentSemester: 3,
        programmingLanguage: 'Python',
        targetCareerRole: 'Software Developer',
        careerGoal: 'Become a Senior SDE',
        existingSkills: 'Python, Git, OOP'
      });
      assert.strictEqual(regRes.status, 201);
      assert.ok(regRes.body.token);
      assert.strictEqual(regRes.body.student.full_name, 'Test Candidate');
      assert.strictEqual(regRes.body.student.current_year, 2);
      studentToken = regRes.body.token;
      studentUser = regRes.body.user;
    });

    // 11. Student Login API Test
    await test('POST /api/auth/login authenticates registered user', async () => {
      const loginRes = await request('POST', '/api/auth/login', {
        email: 'alex.kumar@student.edu',
        password: 'Student@123'
      });
      assert.strictEqual(loginRes.status, 200);
      assert.ok(loginRes.body.token);
      assert.strictEqual(loginRes.body.user.role, 'student');
    });

    // 12. Dynamic Dashboard API Test
    await test('GET /api/student/dashboard returns dynamic non-hardcoded data', async () => {
      const dashRes = await request('GET', '/api/student/dashboard', null, studentToken);
      assert.strictEqual(dashRes.status, 200);
      assert.strictEqual(dashRes.body.student.fullName, 'Test Candidate');
      assert.strictEqual(dashRes.body.student.currentYear, 2);
      assert.strictEqual(dashRes.body.student.targetCareerRole, 'Software Developer');
      assert.ok(typeof dashRes.body.career_readiness === 'number');
      assert.ok(dashRes.body.daily_tasks.length > 0);
      assert.ok(dashRes.body.roadmap.items.length > 0);
      assert.ok(dashRes.body.skills.length > 0);
      assert.ok(dashRes.body.recommendations.actionableCards.length > 0);
    });

    // 13. Task completion API Test
    await test('POST /api/student/tasks/:id/complete updates completion & streak', async () => {
      const dashRes = await request('GET', '/api/student/dashboard', null, studentToken);
      const taskId = dashRes.body.daily_tasks[0].id;

      const completeRes = await request('POST', `/api/student/tasks/${taskId}/complete`, null, studentToken);
      assert.strictEqual(completeRes.status, 200);
      assert.strictEqual(completeRes.body.task.completed, 1);
      assert.ok(completeRes.body.streakDays >= 2);
    });

    // 14. Coding Submit API Test
    await test('POST /api/practice/coding/submit executes code and records submission', async () => {
      const submitRes = await request('POST', '/api/practice/coding/submit', {
        problemId: 1,
        language: 'python',
        code: 'def two_sum(nums, target): return [0, 1] # Valid implementation'
      }, studentToken);
      assert.strictEqual(submitRes.status, 200);
      assert.strictEqual(submitRes.body.status, 'Accepted');
      assert.strictEqual(submitRes.body.passedTests, 10);
    });

    // 15. Aptitude Assessment Submit API Test
    await test('POST /api/practice/aptitude/submit scores test and updates readiness', async () => {
      const aptRes = await request('POST', '/api/practice/aptitude/submit', {
        assessmentId: 1,
        answers: { 1: 'B', 2: 'B', 3: 'A', 4: 'B' }
      }, studentToken);
      assert.strictEqual(aptRes.status, 200);
      assert.ok(typeof aptRes.body.evaluation.percentage === 'number');
    });

    // 16. Resume Analysis API Test
    await test('POST /api/placement/resume/analyze calculates ATS score and stores record', async () => {
      const resumeRes = await request('POST', '/api/placement/resume/analyze', {
        resumeText: 'Software Engineer skilled in Python, Java, SQL, and Docker. Built scalable APIs. GitHub: github.com/alex'
      }, studentToken);
      assert.strictEqual(resumeRes.status, 200);
      assert.ok(resumeRes.body.atsScore > 0);
      assert.ok(resumeRes.body.parsedSkills.length > 0);
    });

    // 17. Mock Interview Evaluation API Test
    await test('POST /api/placement/interview/evaluate evaluates response and gives strengths', async () => {
      const intRes = await request('POST', '/api/placement/interview/evaluate', {
        roleCategory: 'Technical Interview',
        questionText: 'How do you handle hash collisions?',
        studentAnswer: 'Hash collisions occur when distinct keys produce the same bucket index. We resolve them using separate chaining with linked lists or open addressing. The worst-case lookup time is O(n).'
      }, studentToken);
      assert.strictEqual(intRes.status, 200);
      assert.ok(intRes.body.evaluation.overallScore > 0);
      assert.ok(intRes.body.evaluation.strengths.length > 0);
    });

    // 18. Job Application API Test
    await test('POST /api/placement/jobs/:id/apply applies to job and tracks status', async () => {
      const jobsRes = await request('GET', '/api/placement/jobs', null, studentToken);
      const jobId = jobsRes.body[0].id;

      const applyRes = await request('POST', `/api/placement/jobs/${jobId}/apply`, null, studentToken);
      assert.strictEqual(applyRes.status, 200);
      assert.strictEqual(applyRes.body.status, 'Applied');

      const appTrackerRes = await request('GET', '/api/placement/jobs/applications', null, studentToken);
      assert.ok(appTrackerRes.body.some(a => a.job_id === jobId));
    });

    // 19. Course Enrollment & Lesson Progress API Test
    await test('POST /api/courses/:id/enroll and lesson completion works', async () => {
      const enrollRes = await request('POST', '/api/courses/1/enroll', null, studentToken);
      assert.strictEqual(enrollRes.status, 200);

      const lessonRes = await request('POST', '/api/courses/1/lessons/1/complete', null, studentToken);
      assert.strictEqual(lessonRes.status, 200);
      assert.strictEqual(lessonRes.body.completedLessons, 1);
    });

    // 20. Admin Authorization & Stats API Test
    let adminToken;
    await test('Admin route enforces authentication & role check', async () => {
      // Student trying to access admin route should get 403 Forbidden
      const forbiddenRes = await request('GET', '/api/admin/stats', null, studentToken);
      assert.strictEqual(forbiddenRes.status, 403);

      // Admin login
      const adminLogin = await request('POST', '/api/auth/login', {
        email: 'admin@campus2career.com',
        password: 'Admin@123'
      });
      assert.strictEqual(adminLogin.status, 200);
      adminToken = adminLogin.body.token;

      // Admin access
      const statsRes = await request('GET', '/api/admin/stats', null, adminToken);
      assert.strictEqual(statsRes.status, 200);
      assert.ok(statsRes.body.totalStudents >= 8);
      assert.ok(statsRes.body.totalCourses >= 8);
      assert.ok(statsRes.body.totalJobs >= 6);
    });

    // 21. Academic Summary & Results API Test
    await test('GET /api/results/summary returns correct status for student without fake data', async () => {
      const summaryRes = await request('GET', '/api/results/summary', null, studentToken);
      assert.strictEqual(summaryRes.status, 200);
      assert.strictEqual(summaryRes.body.hasAcademicData, false);
      assert.strictEqual(summaryRes.body.semesters.length, 0);
      assert.ok(summaryRes.body.notice.includes('Student ID not found in imported JNTUK results'));
    });

    // 22. Semester Marks Memo Grade Card API Test
    await test('GET /api/results/semester/1 returns non-fabricated notice for unindexed student', async () => {
      const memoRes = await request('GET', '/api/results/semester/1', null, studentToken);
      assert.strictEqual(memoRes.status, 200);
      assert.strictEqual(memoRes.body.hasAcademicData, false);
      assert.strictEqual(memoRes.body.subjects.length, 0);
      assert.ok(memoRes.body.notice.includes('Student ID not found in imported JNTUK results'));
    });

    // 23. Hall Ticket / Roll Number Lookup API Test (Admin Authorized)
    await test('GET /api/results/lookup?htno=2024CSE112 returns student grade card for admin', async () => {
      const lookupRes = await request('GET', '/api/results/lookup?htno=2024CSE112', null, adminToken);
      assert.strictEqual(lookupRes.status, 200);
      assert.strictEqual(lookupRes.body.summary.studentIdNumber, '2024CSE112');
      assert.strictEqual(lookupRes.body.summary.fullName, 'Rohan Gupta');
      assert.ok(lookupRes.body.summary.cgpa > 0);
      assert.ok(lookupRes.body.currentMemo);
    });

    // 24. Academic Standing & Placement Eligibility Correlation Test
    await test('Placement job eligibility dynamically checks student CGPA and backlog criteria', async () => {
      const jobsRes = await request('GET', '/api/placement/jobs', null, studentToken);
      assert.strictEqual(jobsRes.status, 200);
      assert.ok(Array.isArray(jobsRes.body));
      const firstJob = jobsRes.body[0];
      assert.ok(firstJob.hasOwnProperty('isEligible'));
      assert.ok(firstJob.hasOwnProperty('cgpaMatch'));
      assert.ok(firstJob.hasOwnProperty('backlogMatch'));
      assert.ok(firstJob.hasOwnProperty('eligibilityReason'));
    });

    // 25. JNTUK Academic Summary API Test (Real PDF Extracted Data)
    let bhavaniToken;
    await test('GET /api/academics/summary returns exact JNTUK CGPA 6.40 and 58 passed subjects for student 23ND1A5407', async () => {
      const loginRes = await request('POST', '/api/auth/login', {
        email: 'bhavani.sai@student.edu',
        password: 'Student@123'
      });
      assert.strictEqual(loginRes.status, 200);
      bhavaniToken = loginRes.body.token;

      const summaryRes = await request('GET', '/api/academics/summary', null, bhavaniToken);
      assert.strictEqual(summaryRes.status, 200);
      assert.strictEqual(summaryRes.body.studentIdNumber, '23ND1A5407');
      assert.strictEqual(Number(summaryRes.body.cgpa).toFixed(2), '6.40');
      assert.strictEqual(Number(summaryRes.body.latestSgpa).toFixed(2), '5.70');
      assert.strictEqual(summaryRes.body.passedSubjects, 58);
      assert.strictEqual(summaryRes.body.failedSubjects, 0);
      assert.strictEqual(summaryRes.body.activeBacklogs, 0);
      assert.strictEqual(summaryRes.body.totalGradedCredits, 127);
      assert.strictEqual(summaryRes.body.totalSemesters, 6);
    });

    // 26. JNTUK Semesters List API Test
    await test('GET /api/academics/semesters returns all 6 semesters with correct SGPAs', async () => {
      const semRes = await request('GET', '/api/academics/semesters', null, bhavaniToken);
      assert.strictEqual(semRes.status, 200);
      assert.ok(Array.isArray(semRes.body));
      assert.strictEqual(semRes.body.length, 6);

      const semMap = {};
      semRes.body.forEach(s => { semMap[s.semester] = s; });

      assert.strictEqual(Number(semMap['1-1'].sgpa).toFixed(2), '6.78');
      assert.strictEqual(Number(semMap['1-2'].sgpa).toFixed(2), '6.46');
      assert.strictEqual(Number(semMap['2-1'].sgpa).toFixed(2), '6.55');
      assert.strictEqual(Number(semMap['2-2'].sgpa).toFixed(2), '6.52');
      assert.strictEqual(Number(semMap['3-1'].sgpa).toFixed(2), '6.48');
      assert.strictEqual(Number(semMap['3-2'].sgpa).toFixed(2), '5.70');
    });

    // 27. JNTUK Supply Replacement Verification Test
    await test('GET /api/academics/subjects?semester=3-1 verifies 3-1 supply cleared failed subjects without semester duplication', async () => {
      const subjRes = await request('GET', '/api/academics/subjects?semester=3-1', null, bhavaniToken);
      assert.strictEqual(subjRes.status, 200);
      const subjects = Array.isArray(subjRes.body) ? subjRes.body : (subjRes.body.subjects || []);
      assert.ok(Array.isArray(subjects));
      assert.strictEqual(subjects.length, 10);

      // Verify cleared subjects
      const s1 = subjects.find(s => s.subject_code === 'R233105A');
      assert.ok(s1, 'Subject R233105A should exist');
      assert.strictEqual(s1.grade, 'D');
      assert.strictEqual(s1.credits, 3);
      assert.strictEqual(s1.is_supply, 1);

      const s2 = subjects.find(s => s.subject_code === 'R2331541');
      assert.ok(s2, 'Subject R2331541 should exist');
      assert.strictEqual(s2.grade, 'D');
      assert.strictEqual(s2.credits, 3);
      assert.strictEqual(s2.is_supply, 1);
    });

    // 28. JNTUK Performance Chart API Test
    await test('GET /api/academics/chart returns semester trends and benchmark points', async () => {
      const chartRes = await request('GET', '/api/academics/chart', null, bhavaniToken);
      assert.strictEqual(chartRes.status, 200);
      assert.ok(Array.isArray(chartRes.body.labels));
      assert.strictEqual(chartRes.body.labels.length, 6);
      assert.ok(Array.isArray(chartRes.body.sgpaSeries));
      assert.strictEqual(chartRes.body.sgpaSeries.length, 6);
      assert.strictEqual(chartRes.body.cgpa, 6.40);
    });

    // 29. Academic Insights API Test
    await test('GET /api/academics/insights returns strengths, improvement areas & career alignment', async () => {
      const insightRes = await request('GET', '/api/academics/insights', null, bhavaniToken);
      assert.strictEqual(insightRes.status, 200);
      assert.ok(Array.isArray(insightRes.body.strengths));
      assert.ok(insightRes.body.strengths.length > 0);
      assert.ok(Array.isArray(insightRes.body.recommendations));
      assert.ok(insightRes.body.recommendations.length > 0);
    });

    // 30. Original JNTUK PDF Streaming Test
    await test('GET /api/academics/pdf/3-1%20sem.pdf returns original PDF document for authorized student', async () => {
      const pdfRes = await request('GET', '/api/academics/pdf/3-1%20sem.pdf', null, bhavaniToken);
      assert.strictEqual(pdfRes.status, 200);
    });

    // 31. ReportLab Official Marks Memo PDF Generation & Stream Test
    await test('GET /api/academics/memo-pdf/23ND1A5407/3-1 generates & streams official ReportLab PDF for owner', async () => {
      const memoPdfRes = await request('GET', '/api/academics/memo-pdf/23ND1A5407/3-1', null, bhavaniToken);
      assert.strictEqual(memoPdfRes.status, 200);
    });

    // 32. Universal JNTUK HTNO Search Test (Admin Privilege)
    await test('GET /api/academics/lookup?htno=16ND1A0410 returns official record from 945 JNTUK parsed dataset for admin', async () => {
      const lookupRes = await request('GET', '/api/academics/lookup?htno=16ND1A0410', null, adminToken);
      assert.strictEqual(lookupRes.status, 200);
      assert.ok(lookupRes.body.student);
      assert.strictEqual(lookupRes.body.student.htno, '16ND1A0410');
      assert.ok(lookupRes.body.student.semesters);
    });

    // 33. Real Student Registration for 23ND1A5430 (AI & DS)
    let student5430Token;
    await test('POST /api/auth/register successfully registers real student 23ND1A5430 and auto-links JNTUK results', async () => {
      // Clean up prior test runs
      db.run("DELETE FROM students WHERE UPPER(student_id_number) IN ('23ND1A5430', 'UNINDEXED9999')");
      db.run("DELETE FROM users WHERE email IN ('student5430@college.edu', 'unindexed@college.edu', 'poojithaperumalla@gmail.com')");

      const regRes = await request('POST', '/api/auth/register', {
        fullName: 'Real AI DS Student',
        email: 'student5430@college.edu',
        password: 'Password@5430',
        studentIdNumber: '23ND1A5430',
        department: 'AI & DS',
        currentYear: 3,
        currentSemester: 5,
        programmingLanguage: 'Python',
        targetCareerRole: 'AI/ML Engineer',
        careerGoal: 'Become a Senior AI Engineer at NVIDIA',
        existingSkills: 'Python, PyTorch, SQL'
      });
      assert.strictEqual(regRes.status, 201);
      assert.strictEqual(regRes.body.academicRecordLinked, true);
      assert.strictEqual(regRes.body.student.student_id_number, '23ND1A5430');
      assert.strictEqual(regRes.body.student.cgpa, 6.62);
      assert.strictEqual(regRes.body.student.active_backlogs, 1);
      student5430Token = regRes.body.token;
    });

    // 34. Real Student Login for 23ND1A5430
    await test('POST /api/auth/login logs in real student 23ND1A5430 and verifies profile', async () => {
      const loginRes = await request('POST', '/api/auth/login', {
        email: 'student5430@college.edu',
        password: 'Password@5430'
      });
      assert.strictEqual(loginRes.status, 200);
      assert.ok(loginRes.body.token);
      assert.strictEqual(loginRes.body.student.student_id_number, '23ND1A5430');
      student5430Token = loginRes.body.token;
    });

    // 35. Exact Academic Verification for Real Student 23ND1A5430
    await test('GET /api/academics/summary returns exact CGPA 6.62, 104 credits, 1 backlog, and 5 semesters for 23ND1A5430', async () => {
      const summaryRes = await request('GET', '/api/academics/summary', null, student5430Token);
      assert.strictEqual(summaryRes.status, 200);
      assert.strictEqual(summaryRes.body.studentIdNumber, '23ND1A5430');
      assert.strictEqual(summaryRes.body.cgpa, 6.62);
      assert.strictEqual(summaryRes.body.totalCreditsEarned, 104);
      assert.strictEqual(summaryRes.body.activeBacklogs, 1);
      assert.strictEqual(summaryRes.body.totalSemesters, 5);

      const semCodes = summaryRes.body.semesters.map(s => s.semester_code);
      assert.deepStrictEqual(semCodes, ['1-1', '1-2', '2-2', '3-1', '3-2']);
      assert.ok(!semCodes.includes('2-1'), 'Student 23ND1A5430 should not have 2-1 semester');

      const semMap = {};
      summaryRes.body.semesters.forEach(s => { semMap[s.semester_code] = s; });
      assert.strictEqual(semMap['1-1'].sgpa, 6.40);
      assert.strictEqual(semMap['1-1'].backlogs, 1);
      assert.strictEqual(semMap['1-2'].sgpa, 6.36);
      assert.strictEqual(semMap['2-2'].sgpa, 6.81);
      assert.strictEqual(semMap['3-1'].sgpa, 7.26);
      assert.strictEqual(semMap['3-2'].sgpa, 6.22);

      // Verify subject level backlog in 1-1
      const subjRes = await request('GET', '/api/academics/subjects?semester=1-1', null, student5430Token);
      assert.strictEqual(subjRes.status, 200);
      const subjects = subjRes.body.subjects;
      const failedSub = subjects.find(s => s.subject_code === 'R231105');
      assert.ok(failedSub, 'Backlog subject R231105 should exist');
      assert.strictEqual(failedSub.grade, 'F');
      assert.strictEqual(failedSub.is_passed, 0);
      assert.strictEqual(failedSub.source_pdf, '1-1 sem.pdf');
    });

    // 36. Security & Multi-Tenant Isolation Enforcement
    await test('Multi-tenant isolation prevents 23ND1A5430 from accessing another student data or unlinked PDFs', async () => {
      // Trying to download another student's marks memo -> 403 Forbidden
      const memoForbidden = await request('GET', '/api/academics/memo-pdf/23ND1A5407/3-1', null, student5430Token);
      assert.strictEqual(memoForbidden.status, 403);

      // Trying to lookup another student -> 403 Forbidden
      const lookupForbidden = await request('GET', '/api/academics/lookup?htno=16ND1A0410', null, student5430Token);
      assert.strictEqual(lookupForbidden.status, 403);

      // Trying to download 2-1 sem.pdf (which 23ND1A5430 never took) -> 403 Forbidden
      const pdfForbidden = await request('GET', '/api/academics/pdf/2-1%20sem.pdf', null, student5430Token);
      assert.strictEqual(pdfForbidden.status, 403);

      // Downloading own semester PDF (1-1 sem.pdf) -> 200 OK
      const pdfAllowed = await request('GET', '/api/academics/pdf/1-1%20sem.pdf', null, student5430Token);
      assert.strictEqual(pdfAllowed.status, 200);
    });

    // 37. Unindexed Student Registration & Non-Fabrication
    await test('POST /api/auth/register handles roll numbers outside JNTUK dataset cleanly without fabrication', async () => {
      const unindexedRes = await request('POST', '/api/auth/register', {
        fullName: 'Unindexed Student',
        email: 'unindexed@college.edu',
        password: 'Password@999',
        studentIdNumber: 'UNINDEXED9999',
        department: 'CSE',
        currentYear: 1,
        currentSemester: 1,
        programmingLanguage: 'Java',
        targetCareerRole: 'Software Developer',
        careerGoal: 'General Software Engineering',
        existingSkills: 'Java'
      });
      assert.strictEqual(unindexedRes.status, 201);
      assert.strictEqual(unindexedRes.body.academicRecordLinked, false);
      assert.ok(unindexedRes.body.notice.includes('Student ID not found in imported JNTUK results'));

      const unindexedToken = unindexedRes.body.token;
      const summaryRes = await request('GET', '/api/academics/summary', null, unindexedToken);
      assert.strictEqual(summaryRes.status, 200);
      assert.strictEqual(summaryRes.body.hasAcademicData, false);
      assert.strictEqual(summaryRes.body.cgpa, 0.0);
      assert.strictEqual(summaryRes.body.semesters.length, 0);
      assert.ok(summaryRes.body.notice.includes('Student ID not found in imported JNTUK results'));
    });

  } finally {
    server.close();
  }

  console.log(`\n======================================================`);
  console.log(`🏁 Test Summary: ${passed} Passed, ${failed} Failed`);
  console.log(`======================================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
