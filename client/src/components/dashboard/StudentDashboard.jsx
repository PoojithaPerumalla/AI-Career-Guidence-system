import React, { useState } from 'react';
import {
  Sparkles,
  Flame,
  CheckCircle2,
  Circle,
  Clock,
  ArrowRight,
  TrendingUp,
  Target,
  FileText,
  Mic,
  Briefcase,
  Code2,
  BookOpen,
  Award,
  AlertTriangle,
  ChevronRight,
  Play,
  GraduationCap
} from 'lucide-react';
import { api } from '../../services/api';

export default function StudentDashboard({ dashboardData, onRefresh, setActiveTab }) {
  const [completingTaskId, setCompletingTaskId] = useState(null);

  if (!dashboardData || !dashboardData.student) {
    return (
      <div className="flex items-center justify-center p-16">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm font-semibold text-slate-600">Loading personalized student dashboard...</p>
        </div>
      </div>
    );
  }

  const {
    student,
    academics,
    career_readiness,
    daily_tasks = [],
    roadmap,
    recommendations,
    course_progress = [],
    coding_stats = {},
    aptitude_stats = {},
    placement_stats = {},
    skill_gap = {}
  } = dashboardData;

  const currentYearNum = Number(student.currentYear) || 3;
  const yearAdaptivePlans = {
    1: {
      stageTitle: '1st Year: Foundations & Exploration',
      tagline: 'Master programming syntax, problem-solving, and foundational engineering courses.',
      modules: [
        { title: 'Academic Performance', desc: 'Semester 1-1 & 1-2 credits and SGPA tracking', tab: 'academics', icon: '📊', tag: 'Core Metric' },
        { title: 'Programming Foundation', desc: 'Core syntax, loops, and logic building in ' + (student.programmingLanguage || 'Python'), tab: 'courses', icon: '💻', tag: 'Foundation' },
        { title: 'Basic Coding Practice', desc: 'Easy array, math, and string exercises', tab: 'coding', icon: '⚡', tag: 'Daily Habit' },
        { title: 'Beginner Aptitude', desc: 'Number systems, ratios, and logical reasoning', tab: 'aptitude', icon: '📐', tag: 'Cognitive' }
      ]
    },
    2: {
      stageTitle: '2nd Year: Core CS & Technical Skill Building',
      tagline: 'Master Data Structures, Algorithms, DBMS, Operating Systems, and Aptitude tests.',
      modules: [
        { title: 'Academic Performance', desc: 'Semester 2-1 & 2-2 core engineering subjects', tab: 'academics', icon: '📊', tag: 'Core Metric' },
        { title: 'Data Structures & Algorithms', desc: 'Trees, Graphs, Stacks, Queues, Recursion', tab: 'coding', icon: '🌳', tag: 'High Priority' },
        { title: 'Aptitude Preparation', desc: 'Quantitative speed math, analytical ability, puzzles', tab: 'aptitude', icon: '🧮', tag: 'Practice' },
        { title: 'Technical Skill Building', desc: 'DBMS, SQL, Operating Systems, Networks', tab: 'courses', icon: '⚙️', tag: 'Core CS' }
      ]
    },
    3: {
      stageTitle: '3rd Year: Placement Training & Projects',
      tagline: 'Intensive Placement DSA, technical interview prep, ATS resume building, and live projects.',
      modules: [
        { title: 'Academic Performance', desc: 'Cumulative CGPA 6.40, SGPA 5.70, zero backlogs', tab: 'academics', icon: '📊', tag: 'Verified' },
        { title: 'Placement DSA', desc: 'Dynamic programming, greedy patterns, LeetCode style drills', tab: 'coding', icon: '🎯', tag: 'High Priority' },
        { title: 'Technical Interview Preparation', desc: 'Mock technical evaluations, system design, core revisions', tab: 'mock-interview', icon: '🎙️', tag: 'Active' },
        { title: 'Resume Building', desc: 'ATS resume formatting, keyword matching, ATS scoring', tab: 'resume', icon: '📄', tag: 'Required' },
        { title: 'Projects', desc: 'Full-stack & AI/ML capstones demonstrating industry readiness', tab: 'roadmap', icon: '🚀', tag: 'Portfolio' }
      ]
    },
    4: {
      stageTitle: '4th Year: Job Preparation & Placements',
      tagline: 'Company-specific test practice, resume optimization, mock interviews, and active job applications.',
      modules: [
        { title: 'Academic Performance', desc: 'Final degree audit, clearance for campus eligibility', tab: 'academics', icon: '📊', tag: 'Final Clearance' },
        { title: 'Job Preparation', desc: 'Company test series (TCS, Infosys, Amazon, Microsoft)', tab: 'courses', icon: '🏢', tag: 'Drive Ready' },
        { title: 'Resume Optimization', desc: 'Role-customized ATS tuning and impact quantification', tab: 'resume', icon: '📝', tag: 'Critical' },
        { title: 'Mock Interview Practice', desc: 'AI-driven speech, technical, and HR simulation', tab: 'mock-interview', icon: '🎙️', tag: 'Daily Drill' },
        { title: 'Job Application Tracker', desc: 'Track on-campus drives, shortlists, and test schedules', tab: 'jobs', icon: '💼', tag: 'Active Pipeline' },
        { title: 'Company-specific Preparation', desc: 'Previous years campus recruitment coding archives', tab: 'coding', icon: '🎯', tag: 'Targeted' }
      ]
    }
  };

  const activeYearPlan = yearAdaptivePlans[currentYearNum] || yearAdaptivePlans[3];

  const handleCompleteTask = async (taskId) => {
    try {
      setCompletingTaskId(taskId);
      await api.completeTask(taskId);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setCompletingTaskId(null);
    }
  };

  const yearSuffix = student.currentYear === 1 ? '1st' : (student.currentYear === 2 ? '2nd' : (student.currentYear === 3 ? '3rd' : '4th'));

  // Get current greeting based on time of day
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : (hour < 18 ? 'Good Afternoon' : 'Good Evening');

  const hasAcademic = academics?.hasAcademicData !== false && ((academics?.totalSemesters && academics.totalSemesters > 0) || (academics?.semesters && academics.semesters.length > 0) || (academics?.cgpa && Number(academics.cgpa) > 0));
  const displayCgpa = hasAcademic ? Number(academics?.cgpa ?? student.cgpa).toFixed(2) : (student.cgpa && Number(student.cgpa) > 0 ? Number(student.cgpa).toFixed(2) : '—');
  const displayLatestSgpa = hasAcademic && academics?.latestSgpa != null && Number(academics.latestSgpa) > 0 ? Number(academics.latestSgpa).toFixed(2) : '—';
  const displayPassed = hasAcademic ? (academics?.passedSubjects ?? 0) : 0;
  const displayFailed = hasAcademic ? (academics?.failedSubjects ?? 0) : 0;
  const activeBacklogsCount = hasAcademic ? (academics?.activeBacklogs ?? (student.activeBacklogs || student.active_backlogs || 0)) : (student.activeBacklogs || student.active_backlogs || 0);
  const displayCredits = hasAcademic ? (academics?.totalGradedCredits ?? academics?.totalCreditsEarned ?? 0) : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Dynamic Personalized Header */}
      <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Subtle decorative background blur */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/15 text-xs font-semibold text-brand-300 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Dynamic Student Career Profile
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
              {greeting}, {student.fullName} 👋
            </h1>
            <p className="text-sm font-medium text-slate-300 flex flex-wrap items-center gap-2">
              <span className="text-brand-300 font-bold">{yearSuffix} Year</span>
              <span>•</span>
              <span className="text-white font-semibold">{student.department}</span>
              <span>•</span>
              <span className="text-amber-300 font-bold">{student.targetCareerRole}</span>
              <span>•</span>
              <span className="text-slate-400">Primary: {student.programmingLanguage}</span>
            </p>
          </div>

          {/* Overall Readiness Score Radial / Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 flex items-center gap-4 shrink-0 shadow-lg">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="5" className="text-white/20" fill="transparent" />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeDasharray={175.9}
                  strokeDashoffset={175.9 - (175.9 * Math.min(100, career_readiness)) / 100}
                  strokeLinecap="round"
                  className="text-amber-400 transition-all duration-1000 ease-out"
                  fill="transparent"
                />
              </svg>
              <span className="absolute text-lg font-black text-white">{career_readiness}%</span>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-200">Career Readiness</p>
              <p className="text-xs text-slate-300">
                {career_readiness >= 75 ? 'Placement Ready 🎯' : (career_readiness >= 50 ? 'Steady Progress 📈' : 'Building Foundations 🚀')}
              </p>
              <button
                onClick={() => setActiveTab('skill-gap')}
                className="text-[11px] font-semibold text-amber-300 hover:underline flex items-center gap-1 mt-1"
              >
                View Breakdown <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Dual Top Focus Row: Section 4 Academic Performance Card + Section 5 Year Stage Focus */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Section 4: Academic Performance Card */}
        <div className="bg-white border-2 border-brand-200 hover:border-brand-500 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xl">📊</span>
                <h3 className="text-sm font-black text-slate-900 tracking-tight">Academic Performance</h3>
              </div>
              <span
                className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full ${
                  activeBacklogsCount === 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {activeBacklogsCount === 0 ? '✓ 0 Backlogs' : `${activeBacklogsCount} Backlog(s)`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 py-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">CGPA</p>
                <p className="text-3xl font-black text-slate-900 mt-0.5">{displayCgpa}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Latest SGPA</p>
                <p className="text-3xl font-black text-brand-600 mt-0.5">{displayLatestSgpa}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 pt-3 pb-2 border-t border-slate-100 font-semibold">
              <span>Passed: <strong className="text-emerald-700 font-black">{displayPassed}</strong></span>
              <span>Failed: <strong className="text-rose-600 font-black">{displayFailed}</strong></span>
              <span className="text-slate-400 font-normal">Credits: {displayCredits}</span>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('academics')}
            className="mt-4 w-full py-2 px-4 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-600 hover:text-white rounded-xl border border-brand-200 hover:border-brand-600 transition-all flex items-center justify-center gap-1.5 shadow-sm group"
          >
            <span>View Academic Performance</span>
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Section 5: Dynamic Year-Adaptive Roadmap & Key Modules */}
        <div className="md:col-span-2 bg-gradient-to-br from-slate-900 to-brand-950 border border-brand-900 text-white rounded-2xl p-5 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-600/10 rounded-full blur-2xl pointer-events-none"></div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-black uppercase tracking-wider text-brand-300">
                  {activeYearPlan.stageTitle}
                </h3>
              </div>
              <button
                onClick={() => setActiveTab('roadmap')}
                className="text-[11px] font-bold text-amber-300 hover:underline flex items-center gap-1"
              >
                Full 4-Year Plan <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <p className="text-xs text-slate-300 font-medium mb-3">
              {activeYearPlan.tagline}
            </p>

            {/* Dynamic Year Modules Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {activeYearPlan.modules.map((m, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTab(m.tab)}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 hover:border-brand-400 transition-all text-left flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-base">{m.icon}</span>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-white/15 text-brand-200">
                        {m.tag}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-1">
                      {m.title}
                    </p>
                    <p className="text-[10px] text-slate-300 line-clamp-1 mt-0.5">
                      {m.desc}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-brand-300 mt-2">
                    Open <ChevronRight className="w-2.5 h-2.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
            <span>Student Roll No: <strong className="font-mono text-white">{student.studentIdNumber}</strong></span>
            <span>Department: <strong className="text-brand-300">{student.department}</strong></span>
            <button
              onClick={() => setActiveTab('results')}
              className="text-amber-300 hover:underline font-bold flex items-center gap-1"
            >
              Original PDFs <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Main Grid: Left Column (Tasks & Courses) + Right Column (Readiness & Gaps) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Daily Learning Tasks */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                  <Flame className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Today's Daily Learning Tasks</h3>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {daily_tasks.filter(t => t.completed).length} of {daily_tasks.length} completed
              </span>
            </div>

            <div className="space-y-2.5">
              {daily_tasks.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">No tasks assigned today.</p>
              ) : (
                daily_tasks.map(task => (
                  <div
                    key={task.id}
                    className={`p-3 rounded-lg border transition-all flex items-start justify-between gap-3 ${
                      task.completed
                        ? 'bg-slate-50 border-slate-200 opacity-75'
                        : 'bg-white border-slate-200 hover:border-brand-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <button
                        onClick={() => !task.completed && handleCompleteTask(task.id)}
                        disabled={task.completed || completingTaskId === task.id}
                        className="mt-0.5 text-slate-400 hover:text-emerald-600 transition"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 hover:text-brand-500" />
                        )}
                      </button>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className={`text-xs font-bold ${task.completed ? 'line-through text-slate-500' : 'text-slate-800'}`}>
                            {task.title}
                          </p>
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-50 text-amber-700 border border-amber-200">
                            +{task.xp_reward} XP
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{task.description}</p>
                      </div>
                    </div>

                    {!task.completed && (
                      <button
                        onClick={() => handleCompleteTask(task.id)}
                        disabled={completingTaskId === task.id}
                        className="px-2.5 py-1 text-[11px] font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded border border-brand-200 transition shrink-0"
                      >
                        {completingTaskId === task.id ? 'Saving...' : 'Mark Done'}
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Enrolled In-Progress Courses */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Course Progress</h3>
              </div>
              <button
                onClick={() => setActiveTab('courses')}
                className="text-xs font-semibold text-brand-600 hover:underline flex items-center gap-1"
              >
                Browse Catalog <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {course_progress.length === 0 ? (
                <div className="col-span-2 text-center py-6 text-xs text-slate-500">
                  <p>Not enrolled in any courses yet.</p>
                  <button
                    onClick={() => setActiveTab('courses')}
                    className="mt-2 text-brand-600 font-bold hover:underline"
                  >
                    Enroll in 1st Course
                  </button>
                </div>
              ) : (
                course_progress.map(cp => (
                  <div key={cp.enrollment_id} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          Year {cp.target_year}
                        </span>
                        <span className="text-xs font-bold text-brand-600">{cp.progress_percentage}%</span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-xs line-clamp-1">{cp.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {cp.completed_lessons} of {cp.total_lessons} lessons completed
                      </p>
                    </div>

                    <div className="mt-3">
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden mb-3">
                        <div
                          className="bg-brand-600 h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${cp.progress_percentage}%` }}
                        ></div>
                      </div>
                      <button
                        onClick={() => setActiveTab('my-learning')}
                        className="w-full py-1.5 text-center text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition flex items-center justify-center gap-1"
                      >
                        <Play className="w-3 h-3 text-slate-700" /> Continue
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Actionable AI Recommendations */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Actionable AI Recommendations</h3>
              </div>
              <span className="text-[11px] text-purple-700 font-semibold bg-purple-50 px-2 py-0.5 rounded-full">
                Tailored for {student.targetCareerRole}
              </span>
            </div>

            <div className="space-y-3">
              {recommendations?.actionableCards?.map((rec, i) => (
                <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-white border border-slate-200 text-brand-600 shrink-0">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{rec.title}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5">{rec.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (rec.actionUrl.includes('coding')) setActiveTab('coding');
                      else if (rec.actionUrl.includes('aptitude')) setActiveTab('aptitude');
                      else if (rec.actionUrl.includes('resume')) setActiveTab('resume');
                      else if (rec.actionUrl.includes('jobs')) setActiveTab('jobs');
                      else setActiveTab('courses');
                    }}
                    className="px-3 py-1.5 text-xs font-bold bg-white text-brand-700 border border-brand-200 rounded-lg hover:bg-brand-50 transition shrink-0 self-start sm:self-auto"
                  >
                    {rec.actionText}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Practice Stats & Placement Readiness */}
        <div className="space-y-6">
          {/* Practice Summary (Coding & Aptitude) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Code2 className="w-4 h-4 text-brand-600" /> Practice Calibration
            </h3>

            {/* Coding stats widget */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800">Algorithmic Problems</span>
                <span className="text-xs font-black text-brand-600">{coding_stats.totalSolved || 0} Solved</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <span className="block font-bold text-emerald-600">{coding_stats.easySolved || 0}</span>
                  <span className="text-slate-500 text-[10px]">Easy</span>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <span className="block font-bold text-amber-600">{coding_stats.mediumSolved || 0}</span>
                  <span className="text-slate-500 text-[10px]">Medium</span>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <span className="block font-bold text-rose-600">{coding_stats.hardSolved || 0}</span>
                  <span className="text-slate-500 text-[10px]">Hard</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('coding')}
                className="w-full mt-3 py-1.5 text-center text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded-lg border border-brand-200 transition"
              >
                Launch Coding Arena
              </button>
            </div>

            {/* Aptitude stats widget */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800">Aptitude & Tests</span>
                <span className="text-xs font-black text-purple-600">{aptitude_stats.accuracyRate}</span>
              </div>
              <p className="text-[11px] text-slate-500">
                {aptitude_stats.testsAttempted} full assessments completed
              </p>
              <button
                onClick={() => setActiveTab('aptitude')}
                className="w-full mt-3 py-1.5 text-center text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg border border-purple-200 transition"
              >
                Take Aptitude Quiz
              </button>
            </div>
          </div>

          {/* Placement Preparedness Widget */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-brand-600" /> Placement Preparedness
            </h3>

            <div className="space-y-3">
              {/* Resume score */}
              <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-slate-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-800">ATS Resume Score</p>
                    <p className="text-[11px] text-slate-500">
                      {placement_stats.resumeScore ? 'Optimized for campus filters' : 'No resume uploaded yet'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-brand-600">
                    {placement_stats.resumeScore ? `${placement_stats.resumeScore}/100` : '—'}
                  </span>
                  <button
                    onClick={() => setActiveTab('resume')}
                    className="block text-[10px] font-bold text-brand-600 hover:underline"
                  >
                    Scan
                  </button>
                </div>
              </div>

              {/* Mock Interview */}
              <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200">
                <div className="flex items-center gap-2.5">
                  <Mic className="w-4 h-4 text-slate-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-800">Mock Interview</p>
                    <p className="text-[11px] text-slate-500">AI Simulated Evaluation</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-purple-600">
                    {placement_stats.mockInterviewScore ? `${placement_stats.mockInterviewScore}/100` : '—'}
                  </span>
                  <button
                    onClick={() => setActiveTab('mock-interview')}
                    className="block text-[10px] font-bold text-purple-600 hover:underline"
                  >
                    Practice
                  </button>
                </div>
              </div>

              {/* Eligible Jobs */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-50/60 border border-emerald-200">
                <div>
                  <p className="text-xs font-bold text-emerald-900">Job Pipeline</p>
                  <p className="text-[11px] text-emerald-700">
                    {placement_stats.applications?.applied || 0} Applied • {placement_stats.applications?.interviews || 0} Interviews
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('jobs')}
                  className="px-2.5 py-1 text-xs font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                >
                  View Jobs
                </button>
              </div>
            </div>
          </div>

          {/* Top Skill Gaps Quick Widget */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm">Top Skill Gaps</h3>
              <button
                onClick={() => setActiveTab('skill-gap')}
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                All Skills
              </button>
            </div>
            <div className="space-y-3">
              {skill_gap?.skills?.slice(0, 3).map((sk, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-800">{sk.skillName}</span>
                    <span className={`text-[11px] font-bold ${sk.status === 'Missing' ? 'text-rose-600' : 'text-amber-600'}`}>
                      {sk.currentLevel}% / {sk.targetBenchmark}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full ${sk.status === 'Missing' ? 'bg-rose-500' : 'bg-amber-500'}`}
                      style={{ width: `${sk.percentageOfTarget}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
