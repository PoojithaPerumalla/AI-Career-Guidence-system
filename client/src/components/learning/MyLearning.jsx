import React, { useState, useEffect } from 'react';
import { BookOpen, CheckCircle2, Circle, Clock, Award, Play, ArrowLeft, ChevronRight, Check } from 'lucide-react';
import { api } from '../../services/api';

export default function MyLearning({ initialCourseId, onOpenCertificates }) {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [activeCourseId, setActiveCourseId] = useState(initialCourseId || null);
  const [courseDetail, setCourseDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeLesson, setActiveLesson] = useState(null);
  const [completingLessonId, setCompletingLessonId] = useState(null);

  const fetchEnrolled = async () => {
    try {
      setLoading(true);
      const data = await api.getMyLearning();
      setEnrolledCourses(data);
      if (initialCourseId) {
        loadCourseDetail(initialCourseId);
      } else if (data.length > 0 && !activeCourseId) {
        loadCourseDetail(data[0].course_id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadCourseDetail = async (courseId) => {
    try {
      setActiveCourseId(courseId);
      const detail = await api.getCourseDetail(courseId);
      setCourseDetail(detail);
      // Select first lesson
      if (detail.modules.length > 0 && detail.modules[0].lessons.length > 0) {
        setActiveLesson(detail.modules[0].lessons[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEnrolled();
  }, []);

  const handleMarkLessonComplete = async (lessonId) => {
    if (!activeCourseId) return;
    try {
      setCompletingLessonId(lessonId);
      const res = await api.completeLesson(activeCourseId, lessonId);
      await loadCourseDetail(activeCourseId);
      const data = await api.getMyLearning();
      setEnrolledCourses(data);
      if (res.isFinished) {
        alert(res.message);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setCompletingLessonId(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-xs text-slate-500">Loading your learning modules...</p>
      </div>
    );
  }

  if (enrolledCourses.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
        <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-800">No Enrolled Courses Yet</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
          Explore our engineering catalog and enroll in subjects tailored for your academic year.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Course Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {enrolledCourses.map(c => (
          <button
            key={c.course_id}
            onClick={() => loadCourseDetail(c.course_id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-2 border ${
              activeCourseId === c.course_id
                ? 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-500/20'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span>{c.title}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
              activeCourseId === c.course_id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
            }`}>
              {c.progressPercentage}%
            </span>
          </button>
        ))}
      </div>

      {/* Main Course Player View */}
      {courseDetail && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Active Lesson Viewer (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
                <div>
                  <span className="text-[11px] font-bold text-brand-600 uppercase tracking-wider">
                    {courseDetail.course.category} • Year {courseDetail.course.target_year}
                  </span>
                  <h2 className="text-xl font-black text-slate-900 mt-1">{activeLesson?.title || courseDetail.course.title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Module: {activeLesson?.module_title}</p>
                </div>

                {activeLesson?.isCompleted ? (
                  <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Completed
                  </span>
                ) : (
                  <button
                    onClick={() => handleMarkLessonComplete(activeLesson?.id)}
                    disabled={completingLessonId === activeLesson?.id}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  >
                    <Check className="w-4 h-4" />
                    {completingLessonId === activeLesson?.id ? 'Saving...' : 'Mark as Completed'}
                  </button>
                )}
              </div>

              {/* Lesson Video / Notes Placeholder */}
              <div className="bg-slate-900 rounded-xl p-8 text-center text-white relative overflow-hidden mb-6">
                <div className="w-14 h-14 rounded-full bg-brand-600/90 text-white flex items-center justify-center mx-auto mb-3 shadow-lg cursor-pointer hover:scale-105 transition">
                  <Play className="w-6 h-6 ml-0.5" />
                </div>
                <h3 className="font-bold text-sm text-white mb-1">Interactive Lesson Lecture</h3>
                <p className="text-xs text-slate-400">Duration: {activeLesson?.duration_minutes || 20} minutes • HD Video + Interactive Sandbox</p>
              </div>

              {/* Lesson Text Content */}
              <div className="prose prose-slate prose-sm max-w-none">
                <h4 className="font-bold text-slate-900 text-sm mb-2">Lesson Learning Objectives:</h4>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                  <li>Understand foundational theoretical principles and real-world system use cases.</li>
                  <li>Implement practical code demonstrations in modern environments.</li>
                  <li>Analyze asymptotic complexity, edge cases, and typical technical interview pitfalls.</li>
                </ul>

                <div className="mt-6 p-4 rounded-xl bg-brand-50/60 border border-brand-200">
                  <p className="text-xs font-bold text-brand-900">💡 Key Interview Takeaway:</p>
                  <p className="text-xs text-brand-700 mt-1">
                    When answering questions on {activeLesson?.title}, always begin by stating the definition, outline time/space trade-offs, and cite a production application.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Modules & Lessons Checklist (1 col) */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-900 text-sm">Course Modules</h3>
                <span className="text-xs font-black text-brand-600">
                  {courseDetail.completedLessonsCount} / {courseDetail.totalLessons}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden mb-4">
                <div
                  className="bg-brand-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${courseDetail.progressPercentage}%` }}
                ></div>
              </div>

              {courseDetail.progressPercentage === 100 && (
                <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                  <Award className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
                  <p className="text-xs font-bold text-emerald-900">Course 100% Completed!</p>
                  <button
                    onClick={onOpenCertificates}
                    className="mt-2 text-xs font-bold text-emerald-700 bg-white border border-emerald-300 px-3 py-1 rounded-md hover:bg-emerald-100 transition"
                  >
                    View Verified Certificate
                  </button>
                </div>
              )}

              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                {courseDetail.modules.map((mod, mIdx) => (
                  <div key={mIdx} className="space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                      {mod.title}
                    </p>
                    <div className="space-y-1">
                      {mod.lessons.map(lesson => {
                        const isCurrent = activeLesson?.id === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => setActiveLesson(lesson)}
                            className={`w-full text-left p-2.5 rounded-xl text-xs flex items-center justify-between transition ${
                              isCurrent
                                ? 'bg-brand-50 border border-brand-200 text-brand-800 font-bold'
                                : 'hover:bg-slate-50 border border-transparent text-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {lesson.isCompleted ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                              )}
                              <span className="line-clamp-1">{lesson.title}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 shrink-0">{lesson.duration_minutes}m</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
