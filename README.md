# Campus2Career 🎓
> **"Learn. Build. Prepare. Get Hired."**

Campus2Career is an enterprise-grade, personalized **Online Learning & Career Preparation Platform** designed specifically for engineering college students. It dynamically guides students across their entire 4-year undergraduate lifecycle:

$$\text{1st Year} \longrightarrow \text{2nd Year} \longrightarrow \text{3rd Year} \longrightarrow \text{4th Year} \longrightarrow \text{First Job 🎯}$$

All student dashboards, daily tasks, roadmaps, skill gaps, and recommendations are **100% dynamically generated** from the database and backend automation engines — **never hardcoded**.

---

## 🌟 Key Platform Features

### 1. Personalized Dynamic Student Dashboard
* **Dynamic Header**: Greeting, Full Name, Current Year, Department, and Target Career Role dynamically rendered from backend database APIs.
* **6-Pillar Career Readiness Score Gauge (0–100%)**:
  * Technical Assessment Performance (25%)
  * Coding Practice & Algorithmic Problem Solving (20%)
  * Aptitude Proficiency & Speed (15%)
  * Course & Curriculum Completion (15%)
  * ATS Resume Quality & Keyword Matching (15%)
  * AI Mock Technical Interview Performance (10%)
* **Year-Specific Focus Banner**:
  * **1st Year**: *Programming Foundation* (Syntax, Conditionals, Loops, Arrays, OOP, Git)
  * **2nd Year**: *Aptitude + Technical Core* (DSA, DBMS, SQL, OS, Computer Networks, Quantitative Reasoning)
  * **3rd Year**: *Placement Training* (Advanced DSA, Dynamic Programming, Projects, ATS Resume, System Design)
  * **4th Year**: *Job Preparation & Placement Drives* (Company Online Tests, Mock Technical Interviews, Job Tracking)
* **Daily Learning Tasks**: Personalized daily checklist generated automatically based on academic year and weak skills, with instant XP rewards and streak increments upon completion.
* **Practice Calibration Widgets**: Algorithmic problems solved by difficulty (Easy, Medium, Hard), accuracy rates, and learning streak tracker.
* **Placement Preparedness Widget**: Latest ATS resume scan score, AI mock interview rating, and active campus drives.

### 2. Automated Career Roadmap Engine
* Four-stage progressive milestones for the student's target role.
* Milestone statuses (`completed`, `in_progress`, `pending`, `locked`) adapted dynamically to student year and verified achievements.
* Direct interactive status toggling with instant readiness score recalculation.

### 3. Precision Skill Gap Engine
* Analyzes student verified proficiency against industry benchmarks for roles such as:
  * **Software Developer**
  * **Full Stack Developer**
  * **Data Analyst**
  * **AI/ML Engineer**
  * **Cloud/DevOps Engineer**
  * **Cybersecurity Analyst**
* Flags skills as **Mastered**, **Needs Practice**, **Critical Gap**, or **Missing**, paired with specific actionable study plans.

### 4. Interactive Practice Arenas
* **Algorithmic Coding Arena**: Multi-language editor supporting Python, JavaScript, Java, and C++, with starter templates, test case simulator, and execution metrics (runtime ms, memory usage).
* **Aptitude & Technical Diagnostic Arena**: Timed MCQ quiz with question navigator, real-time timer, category analytics, and step-by-step solution explanations.

### 5. Placement & Recruitment Suite
* **AI ATS Resume Analyzer**: Scans resume text, scores ATS compatibility (0–100), extracts technical keywords, pinpoints missing role requirements, and suggests quantifiable improvements.
* **AI Technical Mock Interview**: Simulates realistic company technical rounds, assesses depth and communication structure, and returns scores, key strengths, and targeted improvement areas.
* **Job Application Pipeline Tracker**: Displays campus and off-campus recruitment drives with department and year eligibility validation, 1-click applications, and pipeline status tracking (`Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`).

### 6. College Administration Console
* Dedicated Administrator role for placement officers.
* 6 macro-level placement metrics: Total Students, Active Students, Courses, Assessments, Placement Ready, Students Placed.
* Searchable student registry with live readiness ratings.
* Forms to publish new courses and post campus placement drives.

### 7. Instant Persona Switcher
* Built-in 1-click switcher in the top navigation bar to immediately experience the platform through the eyes of 1st, 2nd, 3rd, and 4th-year students across different engineering disciplines, or as an Admin.

---

## 🛠️ Architecture & Tech Stack

```text
campus2career/
├── client/                     # Modern React 18 + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/          # Administrator Console
│   │   │   ├── auth/           # Login & Comprehensive Student Registration Modal
│   │   │   ├── career/         # Roadmap, Skill Gap Visualizer, AI Recommendations
│   │   │   ├── dashboard/      # Unified Dynamic Student Dashboard
│   │   │   ├── layout/         # Top Navbar (Switcher) & Sidebar (Requirement 25)
│   │   │   ├── learning/       # Courses, My Learning (Player), Verified Certificates
│   │   │   ├── placement/      # Resume Scanner, Mock Interview, Job Tracker
│   │   │   ├── practice/       # Coding Arena & Timed Aptitude Quiz
│   │   │   ├── profile/        # Profile Settings with live recalibration
│   │   │   ├── achievements/   # Badges & Milestones
│   │   │   └── notifications/  # Smart Alerts & Activity Feed
│   │   ├── context/            # AuthContext & Session Management
│   │   └── services/           # REST API client
│   └── dist/                   # Production bundle served statically by Express
│
├── server/                     # Node.js + Express Backend
│   ├── src/
│   │   ├── db/                 # Relational database client (schema.sql, index.js, seed.js)
│   │   ├── middleware/         # JWT Auth, Role Enforcement, Error Handler
│   │   ├── routes/             # RESTful API Endpoints (Auth, Dashboard, Practice, etc.)
│   │   ├── services/           # Automation & Calculation Engines
│   │   │   ├── ProfileAnalyzer.js
│   │   │   ├── RoadmapEngine.js
│   │   │   ├── SkillGapEngine.js
│   │   │   ├── ReadinessCalculator.js
│   │   │   ├── TaskGenerator.js
│   │   │   ├── RecommendationEngine.js
│   │   │   ├── AssessmentEngine.js
│   │   │   ├── ResumeAnalyzer.js
│   │   │   ├── InterviewEvaluator.js
│   │   │   └── AutomationEngine.js
│   │   └── index.js            # Express server entry point
│   └── test/
│       └── api.test.js         # Comprehensive 20-point automated test suite
```

---

## 🚀 How to Run the Application

### Prerequisites
* **Node.js**: v18+ (tested and verified on Node.js v22.20.0)
* **npm**: v9+ (tested on npm 11.6.2)

### 1. Run Automated Test Suite
Verify all services, calculations, authentication, and endpoints with 100% pass rate:
```bash
npm test
```

### 2. Start Unified Production Server
Runs the backend API server and serves the built frontend on port `5000`:
```bash
npm start
```
Then visit: **`http://localhost:5000`** in your browser.

### 3. Run Development Mode
To run client with Vite Hot-Module-Replacement (HMR) and backend with auto-reload:

Terminal 1 (Backend):
```bash
npm run server:dev
```

Terminal 2 (Frontend):
```bash
npm run client
```
Visit: **`http://localhost:3000`** (Vite proxies all `/api` calls to `http://localhost:5000`).

---

## 🔑 Default Credentials & Demo Accounts

| Role / Year | Name | Email | Password | Target Role |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | College Admin | `admin@campus2career.com` | `Admin@123` | Placement Lead |
| **1st Year (CSE)** | Alex Kumar | `alex.kumar@student.edu` | `Student@123` | Software Developer |
| **1st Year (AI & DS)** | Priya Sharma | `priya.sharma@student.edu` | `Student@123` | AI/ML Engineer |
| **2nd Year (IT)** | Rahul Verma | `rahul.verma@student.edu` | `Student@123` | Full Stack Developer |
| **2nd Year (ECE)** | Ananya Patel | `ananya.patel@student.edu` | `Student@123` | Cloud/DevOps Engineer |
| **3rd Year (CSE)** | Rohan Gupta | `rohan.gupta@student.edu` | `Student@123` | Software Developer |
| **3rd Year (AI & DS)** | Sneha Reddy | `sneha.reddy@student.edu` | `Student@123` | Data Analyst |
| **4th Year (CSE)** | Vikram Singh | `vikram.singh@student.edu` | `Student@123` | Software Developer |
| **4th Year (IT)** | Meera Nair | `meera.nair@student.edu` | `Student@123` | Cybersecurity Analyst |

*(You can also use the **"Demo Switcher"** button in the top navigation bar to switch between any of these accounts in 1 click without typing).*

---

## 📊 Database Relational Models

The database strictly defines 24 distinct relational tables with foreign keys and indexes:
1. `users`: Authentication credentials and role definitions (`student`, `admin`).
2. `departments`: College academic departments (`CSE`, `IT`, `AI & DS`, `ECE`, `EEE`, `Mechanical`, `Civil`).
3. `students`: Academic stage, year, semester, target role, readiness score, and streaks.
4. `skills`: Master skills catalog with industry target benchmarks.
5. `student_skills`: Verified proficiency levels per student.
6. `courses`: Core and elective engineering courses.
7. `lessons`: Modular syllabus units with durations and topics.
8. `enrollments`: Course enrollment records and completion dates.
9. `course_progress`: Completed lesson tracking per student.
10. `assessments`: Structured tests across aptitude and technical domains.
11. `questions`: Questions with options, correct answers, and explanations.
12. `assessment_attempts`: Test scores, percentages, and detected weak topics.
13. `coding_problems`: Algorithmic problems with starter code, constraints, and XP.
14. `coding_submissions`: Problem submissions with test cases passed and execution statistics.
15. `roadmaps`: 4-year progressive roadmap metadata.
16. `roadmap_items`: Ordered milestones across Year 1, 2, 3, and 4.
17. `daily_tasks`: Daily actionable learning tasks.
18. `resumes`: Uploaded resumes, parsed technical keywords, and ATS scores.
19. `interviews`: Scheduled and completed mock interview sessions.
20. `interview_results`: Multi-pillar evaluations with strengths and improvements.
21. `jobs`: Verified company listings, eligibility criteria, and CTC packages.
22. `job_applications`: Application status pipeline per student.
23. `notifications`: Real-time alerts and recommendations.
24. `achievements`: Badges and milestone rewards.

---

## ⚡ Automation Engine Lifecycle

The `AutomationEngine` executes the following automatic workflows:
* **On Registration**: Analyzes student profile $\rightarrow$ determines academic stage $\rightarrow$ creates tailored 4-year roadmap $\rightarrow$ sets initial skills $\rightarrow$ assigns first daily tasks $\rightarrow$ awards welcome badge $\rightarrow$ calculates baseline readiness.
* **On Assessment Completion**: Evaluates answers $\rightarrow$ updates skill proficiency in `student_skills` $\rightarrow$ identifies weak topics $\rightarrow$ recalibrates 6-pillar readiness $\rightarrow$ dispatches targeted practice notifications.
* **On Course Progress**: Records lesson completions $\rightarrow$ if 100% completed: marks enrollment completed $\rightarrow$ generates verified certificate $\rightarrow$ increments core skill level (+15%) $\rightarrow$ updates readiness score.
* **On Coding Submission**: Evaluates code $\rightarrow$ records test cases passed $\rightarrow$ if accepted: increments streak, awards XP, unlocks problem solver badges $\rightarrow$ updates readiness.
* **On Resume Upload**: Extracts technical keywords $\rightarrow$ computes ATS score $\rightarrow$ detects missing requirements $\rightarrow$ updates placement readiness.
* **On Mock Interview**: Evaluates response depth, communication clarity, and reasoning $\rightarrow$ calculates interview score $\rightarrow$ returns strengths and improvements $\rightarrow$ updates readiness.
