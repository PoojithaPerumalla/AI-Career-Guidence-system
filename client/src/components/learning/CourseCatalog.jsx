import React, { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, Clock, Play, Search, Filter } from 'lucide-react';
import { api } from '../../services/api';

export default function CourseCatalog({ onEnrollSuccess, onOpenCourse }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [enrollingId, setEnrollingId] = useState(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const data = await api.getCourses();
      setCourses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleEnroll = async (courseId) => {
    try {
      setEnrollingId(courseId);
      await api.enrollCourse(courseId);
      await fetchCourses();
      if (onEnrollSuccess) onEnrollSuccess();
    } catch (err) {
      alert(err.message);
    } finally {
      setEnrollingId(null);
    }
  };

  const filtered = courses.filter(c => {
    const matchYear = selectedYear === 'all' || c.target_year === parseInt(selectedYear);
    const matchSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        c.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchYear && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Curated Engineering Courses</h2>
          <p className="text-xs text-slate-500 mt-1">
            Industry-aligned curriculum structured across 1st Year (Foundations) to 4th Year (Placement Acceleration).
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search topics, skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 w-44 sm:w-56"
            />
          </div>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
          >
            <option value="all">All Years</option>
            <option value="1">1st Year (Foundations)</option>
            <option value="2">2nd Year (Core CS & Aptitude)</option>
            <option value="3">3rd Year (Advanced & Projects)</option>
            <option value="4">4th Year (Company Prep)</option>
          </select>
        </div>
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-xs text-slate-500">Loading catalog...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-semibold">No courses match your filter criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(course => (
            <div
              key={course.id}
              className="bg-white rounded-xl border border-slate-200 hover:border-brand-300 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    Year {course.target_year}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" /> {course.estimated_hours}h
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-sm mb-2">{course.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {course.description}
                </p>

                <div className="mt-4 flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded border border-brand-100">
                    {course.category}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded capitalize">
                    {course.level}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                {course.isEnrolled ? (
                  <button
                    onClick={() => onOpenCourse(course.id)}
                    className="w-full py-2 text-xs font-bold text-brand-700 bg-brand-100 hover:bg-brand-200 rounded-lg transition flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" /> Continue Learning
                  </button>
                ) : (
                  <button
                    onClick={() => handleEnroll(course.id)}
                    disabled={enrollingId === course.id}
                    className="w-full py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition shadow-sm disabled:opacity-50"
                  >
                    {enrollingId === course.id ? 'Enrolling...' : 'Enroll in Course'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
