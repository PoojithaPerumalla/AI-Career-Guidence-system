-- =========================================================
-- Campus2Career Relational Database Schema
-- Compatible with PostgreSQL and SQLite
-- =========================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student', -- 'student', 'admin'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 2. Departments Table
CREATE TABLE IF NOT EXISTS departments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL, -- CSE, IT, AI & DS, ECE, EEE, Mechanical, Civil
  name TEXT NOT NULL,
  description TEXT
);

-- 3. Students Table
CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE NOT NULL,
  student_id_number TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  department_id INTEGER NOT NULL,
  current_year INTEGER NOT NULL, -- 1, 2, 3, 4
  current_semester INTEGER NOT NULL, -- 1 to 8
  programming_language TEXT NOT NULL, -- Python, Java, C++, C, JavaScript, Go
  target_career_role TEXT NOT NULL, -- Software Developer, Full Stack Developer, Data Analyst, AI/ML Engineer, Cloud/DevOps Engineer, Cybersecurity Analyst
  career_goal TEXT,
  existing_skills_text TEXT,
  career_readiness_score INTEGER DEFAULT 0,
  cgpa REAL DEFAULT 7.8,
  active_backlogs INTEGER DEFAULT 0,
  streak_days INTEGER DEFAULT 1,
  last_active_date DATE DEFAULT CURRENT_DATE,
  avatar_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_students_year ON students(current_year);
CREATE INDEX IF NOT EXISTS idx_students_role ON students(target_career_role);

-- 4. Skills Master Table
CREATE TABLE IF NOT EXISTS skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL, -- 'programming', 'core_cs', 'aptitude', 'web', 'data', 'cloud', 'soft'
  description TEXT,
  target_benchmark INTEGER DEFAULT 80
);
CREATE INDEX IF NOT EXISTS idx_skills_name ON skills(name);

-- 5. Student Skills Table
CREATE TABLE IF NOT EXISTS student_skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  skill_id INTEGER NOT NULL,
  proficiency_level INTEGER DEFAULT 0, -- 0 to 100
  verified_by_assessment INTEGER DEFAULT 0, -- 0 or 1
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
  UNIQUE(student_id, skill_id)
);
CREATE INDEX IF NOT EXISTS idx_student_skills ON student_skills(student_id, skill_id);

-- 6. Courses Table
CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'beginner', -- 'beginner', 'intermediate', 'advanced'
  target_year INTEGER NOT NULL DEFAULT 1, -- 1, 2, 3, 4
  icon_name TEXT DEFAULT 'BookOpen',
  estimated_hours INTEGER DEFAULT 10,
  thumbnail_url TEXT,
  is_published INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 7. Lessons Table
CREATE TABLE IF NOT EXISTS lessons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL,
  module_title TEXT NOT NULL,
  title TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 1,
  content TEXT,
  duration_minutes INTEGER DEFAULT 15,
  video_url TEXT,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_lessons_course_order ON lessons(course_id, order_index);

-- 8. Enrollments Table
CREATE TABLE IF NOT EXISTS enrollments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  course_id INTEGER NOT NULL,
  status TEXT DEFAULT 'in_progress', -- 'enrolled', 'in_progress', 'completed'
  enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE(student_id, course_id)
);

-- 9. Course Progress (Completed Lessons) Table
CREATE TABLE IF NOT EXISTS course_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  enrollment_id INTEGER NOT NULL,
  lesson_id INTEGER NOT NULL,
  completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
  UNIQUE(enrollment_id, lesson_id)
);

-- 10. Assessments Table
CREATE TABLE IF NOT EXISTS assessments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL, -- 'technical', 'aptitude', 'coding', 'role_readiness'
  target_role TEXT,
  target_year INTEGER DEFAULT 1,
  duration_minutes INTEGER DEFAULT 30,
  total_questions INTEGER DEFAULT 10,
  passing_score INTEGER DEFAULT 60,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 11. Questions Table
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assessment_id INTEGER,
  skill_id INTEGER,
  category TEXT NOT NULL DEFAULT 'aptitude', -- 'aptitude', 'technical'
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option TEXT NOT NULL, -- 'A', 'B', 'C', 'D'
  explanation TEXT,
  difficulty TEXT DEFAULT 'medium', -- 'easy', 'medium', 'hard'
  FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE SET NULL,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE SET NULL
);

-- 12. Assessment Attempts Table
CREATE TABLE IF NOT EXISTS assessment_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  assessment_id INTEGER NOT NULL,
  score INTEGER NOT NULL,
  total_marks INTEGER NOT NULL,
  percentage INTEGER NOT NULL,
  passed INTEGER NOT NULL,
  weak_topics_json TEXT, -- JSON array of topic strings
  completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE
);

-- 13. Coding Problems Table
CREATE TABLE IF NOT EXISTS coding_problems (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  difficulty TEXT NOT NULL, -- 'Easy', 'Medium', 'Hard'
  category TEXT NOT NULL, -- 'Arrays', 'Strings', 'Linked Lists', 'Trees', 'DP', 'SQL'
  description TEXT NOT NULL,
  input_format TEXT,
  output_format TEXT,
  constraints TEXT,
  sample_input TEXT,
  sample_output TEXT,
  starter_code_json TEXT, -- JSON map: {"python": "...", "java": "...", "javascript": "...", "cpp": "..."}
  test_cases_json TEXT, -- JSON array of [{input, expected_output}]
  points INTEGER DEFAULT 20
);

-- 14. Coding Submissions Table
CREATE TABLE IF NOT EXISTS coding_submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  problem_id INTEGER NOT NULL,
  language TEXT NOT NULL,
  code TEXT NOT NULL,
  status TEXT NOT NULL, -- 'Accepted', 'Wrong Answer', 'Compile Error', 'Runtime Error'
  test_cases_passed INTEGER DEFAULT 0,
  total_test_cases INTEGER DEFAULT 0,
  runtime_ms INTEGER DEFAULT 45,
  memory_kb INTEGER DEFAULT 12400,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (problem_id) REFERENCES coding_problems(id) ON DELETE CASCADE
);

-- 15. Roadmaps Table
CREATE TABLE IF NOT EXISTS roadmaps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER UNIQUE NOT NULL,
  title TEXT NOT NULL,
  target_role TEXT NOT NULL,
  current_stage TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 16. Roadmap Items Table
CREATE TABLE IF NOT EXISTS roadmap_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  roadmap_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL, -- 'Foundation', 'Core CS', 'Placement Prep', 'Company Prep'
  year_stage INTEGER NOT NULL, -- 1, 2, 3, 4
  order_index INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'completed', 'in_progress', 'pending', 'locked'
  resources_json TEXT, -- JSON array of links/course IDs
  FOREIGN KEY (roadmap_id) REFERENCES roadmaps(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_roadmap_items ON roadmap_items(roadmap_id, order_index);

-- 17. Daily Tasks Table
CREATE TABLE IF NOT EXISTS daily_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL, -- 'coding', 'course', 'aptitude', 'resume', 'interview'
  target_url TEXT,
  xp_reward INTEGER DEFAULT 50,
  completed INTEGER DEFAULT 0,
  completed_at DATETIME,
  task_date DATE DEFAULT CURRENT_DATE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_daily_tasks_student ON daily_tasks(student_id, task_date);

-- 18. Resumes Table
CREATE TABLE IF NOT EXISTS resumes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  resume_text TEXT NOT NULL,
  parsed_skills_json TEXT,
  missing_skills_json TEXT,
  ats_score INTEGER DEFAULT 0,
  strengths_json TEXT,
  suggestions_json TEXT,
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 19. Interviews Table
CREATE TABLE IF NOT EXISTS interviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  role_category TEXT NOT NULL,
  status TEXT DEFAULT 'completed', -- 'scheduled', 'in_progress', 'completed'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 20. Interview Results Table
CREATE TABLE IF NOT EXISTS interview_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  interview_id INTEGER UNIQUE NOT NULL,
  overall_score INTEGER NOT NULL,
  technical_score INTEGER NOT NULL,
  communication_score INTEGER NOT NULL,
  problem_solving_score INTEGER NOT NULL,
  strengths_json TEXT,
  improvement_areas_json TEXT,
  feedback_text TEXT,
  evaluated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (interview_id) REFERENCES interviews(id) ON DELETE CASCADE
);

-- 21. Jobs Table
CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_name TEXT NOT NULL,
  company_logo TEXT,
  role_title TEXT NOT NULL,
  location TEXT NOT NULL,
  job_type TEXT DEFAULT 'Full-Time', -- 'Full-Time', 'Internship'
  min_cgpa REAL DEFAULT 6.5,
  eligible_departments_json TEXT, -- JSON array e.g. ["CSE", "IT", "AI & DS"]
  eligible_years_json TEXT, -- JSON array e.g. [3, 4]
  required_skills_json TEXT, -- JSON array
  package_lpa REAL DEFAULT 8.0,
  application_deadline DATE,
  description TEXT,
  is_active INTEGER DEFAULT 1
);

-- 22. Job Applications Table
CREATE TABLE IF NOT EXISTS job_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  job_id INTEGER NOT NULL,
  status TEXT DEFAULT 'Applied', -- 'Saved', 'Applied', 'Assessment', 'Interview', 'Selected', 'Rejected'
  applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  UNIQUE(student_id, job_id)
);
CREATE INDEX IF NOT EXISTS idx_job_applications ON job_applications(student_id, status);

-- 23. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL, -- 'task', 'recommendation', 'assessment', 'gap_alert', 'job', 'streak'
  link TEXT,
  is_read INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_notifications_student ON notifications(student_id, is_read);

-- 24. Achievements Table
CREATE TABLE IF NOT EXISTS achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  badge_key TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  unlocked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  UNIQUE(student_id, badge_key)
);

-- 25. Semester Results (Marks Memo Summary)
CREATE TABLE IF NOT EXISTS semester_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  semester_number INTEGER NOT NULL, -- 1 to 8
  academic_year TEXT NOT NULL, -- e.g. '2024-2025'
  exam_session TEXT NOT NULL, -- e.g. 'Nov/Dec 2024', 'Apr/May 2025'
  sgpa REAL NOT NULL DEFAULT 0.0,
  total_credits_registered INTEGER NOT NULL DEFAULT 20,
  total_credits_earned INTEGER NOT NULL DEFAULT 20,
  result_status TEXT NOT NULL DEFAULT 'PASSED', -- 'PASSED', 'PROMOTED', 'FAILED'
  remarks TEXT,
  published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  UNIQUE(student_id, semester_number)
);
CREATE INDEX IF NOT EXISTS idx_semester_results_student ON semester_results(student_id, semester_number);

-- 26. Student Marks (Subject-wise Breakdown for Memo)
CREATE TABLE IF NOT EXISTS student_marks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  semester_result_id INTEGER NOT NULL,
  student_id INTEGER NOT NULL,
  subject_code TEXT NOT NULL, -- e.g. 'CS301'
  subject_name TEXT NOT NULL, -- e.g. 'Data Structures & Algorithms'
  subject_type TEXT NOT NULL DEFAULT 'Theory', -- 'Theory', 'Practical Lab', 'Project', 'Seminar'
  internal_marks INTEGER NOT NULL DEFAULT 25,
  external_marks INTEGER NOT NULL DEFAULT 60,
  total_marks INTEGER NOT NULL DEFAULT 85,
  grade TEXT NOT NULL DEFAULT 'A+', -- 'O', 'A+', 'A', 'B+', 'B', 'C', 'F'
  grade_point INTEGER NOT NULL DEFAULT 9, -- 10, 9, 8, 7, 6, 5, 0
  credits INTEGER NOT NULL DEFAULT 4,
  status TEXT NOT NULL DEFAULT 'PASS', -- 'PASS', 'FAIL'
  FOREIGN KEY (semester_result_id) REFERENCES semester_results(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_student_marks_memo ON student_marks(semester_result_id, student_id);

-- 27. Academic Semesters (Extracted from official JNTUK PDFs)
CREATE TABLE IF NOT EXISTS academic_semesters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  semester_code TEXT NOT NULL, -- '1-1', '1-2', '2-1', '2-2', '3-1', '3-2'
  exam_title TEXT,
  sgpa REAL NOT NULL DEFAULT 0.0,
  total_credits REAL NOT NULL DEFAULT 0.0,
  earned_credits REAL NOT NULL DEFAULT 0.0,
  graded_credits REAL NOT NULL DEFAULT 0.0,
  weighted_points REAL NOT NULL DEFAULT 0.0,
  backlogs INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'PASSED',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  UNIQUE(student_id, semester_code)
);
CREATE INDEX IF NOT EXISTS idx_academic_semesters_student ON academic_semesters(student_id, semester_code);

-- 28. Student Subject Results (With Source PDF tracking & supply info)
CREATE TABLE IF NOT EXISTS student_subject_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  semester_code TEXT NOT NULL,
  subject_code TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  internal_marks TEXT DEFAULT 'N/A',
  grade TEXT NOT NULL,
  grade_point REAL NOT NULL DEFAULT 0.0,
  credits REAL NOT NULL DEFAULT 0.0,
  is_supply INTEGER DEFAULT 0,
  is_passed INTEGER DEFAULT 1,
  source_pdf TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_sub_res_student ON student_subject_results(student_id, semester_code);


