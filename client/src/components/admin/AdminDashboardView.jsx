import React, { useState, useEffect } from 'react';
import { ShieldCheck, Users, BookOpen, Briefcase, Award, Plus, CheckCircle2, TrendingUp, Search } from 'lucide-react';
import { api } from '../../services/api';

export default function AdminDashboardView() {
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('students'); // 'students', 'add-course', 'add-job'
  const [search, setSearch] = useState('');

  // Course form states
  const [newCourse, setNewCourse] = useState({
    title: '',
    slug: '',
    description: '',
    category: 'Core Computer Science',
    targetYear: 1,
    estimatedHours: 15
  });

  // Job form states
  const [newJob, setNewJob] = useState({
    companyName: '',
    roleTitle: '',
    location: 'Bangalore, India',
    packageLpa: 12.0,
    minCgpa: 7.0,
    description: ''
  });

  const [formMsg, setFormMsg] = useState(null);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsData, studentsData] = await Promise.all([
        api.getAdminStats(),
        api.getAdminStudents()
      ]);
      setStats(statsData);
      setStudents(studentsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await api.createAdminCourse(newCourse);
      setFormMsg('Course published successfully to engineering catalog!');
      setNewCourse({
        title: '',
        slug: '',
        description: '',
        category: 'Core Computer Science',
        targetYear: 1,
        estimatedHours: 15
      });
      fetchAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      await api.createAdminJob(newJob);
      setFormMsg('Job opening posted successfully to campus recruitment portal!');
      setNewJob({
        companyName: '',
        roleTitle: '',
        location: 'Bangalore, India',
        packageLpa: 12.0,
        minCgpa: 7.0,
        description: ''
      });
      fetchAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-xs text-slate-500">Loading College Placement Administration Console...</p>
      </div>
    );
  }

  const filteredStudents = students.filter(s =>
    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    s.student_id_number.toLowerCase().includes(search.toLowerCase()) ||
    s.target_career_role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-950 rounded-2xl p-6 text-white shadow-xl flex items-center justify-between">
        <div>
          <span className="px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold border border-white/15 flex items-center gap-1.5 w-fit mb-2">
            <ShieldCheck className="w-4 h-4 text-purple-400" /> College Administrator Panel
          </span>
          <h1 className="text-2xl font-black">Campus Placement & Training Command</h1>
          <p className="text-xs text-slate-300 mt-1">
            Real-time macro analytics on student readiness, course enrollments, and recruitment drive pipeline.
          </p>
        </div>
      </div>

      {/* 6 Required Core Metrics (Requirement 21) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
          <p className="text-2xl font-black text-slate-900">{stats?.totalStudents || 0}</p>
          <p className="text-[11px] font-bold text-slate-500 uppercase mt-0.5">Total Students</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
          <p className="text-2xl font-black text-brand-600">{stats?.activeStudents || 0}</p>
          <p className="text-[11px] font-bold text-slate-500 uppercase mt-0.5">Active Students</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
          <p className="text-2xl font-black text-purple-600">{stats?.totalCourses || 0}</p>
          <p className="text-[11px] font-bold text-slate-500 uppercase mt-0.5">Courses</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
          <p className="text-2xl font-black text-amber-600">{stats?.totalAssessments || 0}</p>
          <p className="text-[11px] font-bold text-slate-500 uppercase mt-0.5">Assessments</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
          <p className="text-2xl font-black text-emerald-600">{stats?.placementReady || 0}</p>
          <p className="text-[11px] font-bold text-slate-500 uppercase mt-0.5">Placement Ready</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
          <p className="text-2xl font-black text-emerald-700">{stats?.studentsPlaced || 0}</p>
          <p className="text-[11px] font-bold text-slate-500 uppercase mt-0.5">Students Placed 🎉</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2 rounded-xl transition ${
            activeTab === 'students' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Students & Readiness ({students.length})
        </button>
        <button
          onClick={() => { setActiveTab('add-course'); setFormMsg(null); }}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 ${
            activeTab === 'add-course' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Plus className="w-3.5 h-3.5" /> Add Course
        </button>
        <button
          onClick={() => { setActiveTab('add-job'); setFormMsg(null); }}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 ${
            activeTab === 'add-job' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Plus className="w-3.5 h-3.5" /> Post Job Opening
        </button>
      </div>

      {formMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{formMsg}</span>
        </div>
      )}

      {/* Tab Contents */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between gap-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Registered Students Directory</h3>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search students, roll no., roles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 w-56 sm:w-72"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Dept & Year</th>
                  <th className="px-4 py-3">Target Career Role</th>
                  <th className="px-4 py-3">Language</th>
                  <th className="px-4 py-3">Streak</th>
                  <th className="px-4 py-3 text-right">Readiness Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map(st => (
                  <tr key={st.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{st.full_name}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{st.student_id_number} • {st.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-slate-700">{st.department}</span>
                      <span className="text-slate-400 text-[11px] block">Year {st.current_year} (Sem {st.current_semester})</span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{st.target_career_role}</td>
                    <td className="px-4 py-3 text-slate-600">{st.programming_language}</td>
                    <td className="px-4 py-3 text-orange-600 font-bold">🔥 {st.streak_days}d</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`px-2.5 py-1 text-xs font-black rounded-lg border ${
                        st.career_readiness_score >= 70
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {st.career_readiness_score}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Course Form */}
      {activeTab === 'add-course' && (
        <form onSubmit={handleCreateCourse} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 max-w-2xl">
          <h3 className="text-sm font-bold text-slate-900">Add New Engineering Course</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Course Title *</label>
              <input
                type="text"
                required
                value={newCourse.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setNewCourse(prev => ({
                    ...prev,
                    title,
                    slug: title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
                  }));
                }}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Slug *</label>
              <input
                type="text"
                required
                value={newCourse.slug}
                onChange={(e) => setNewCourse(prev => ({ ...prev, slug: e.target.value }))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <input
                type="text"
                value={newCourse.category}
                onChange={(e) => setNewCourse(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Year</label>
              <select
                value={newCourse.targetYear}
                onChange={(e) => setNewCourse(prev => ({ ...prev, targetYear: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Est. Hours</label>
              <input
                type="number"
                value={newCourse.estimatedHours}
                onChange={(e) => setNewCourse(prev => ({ ...prev, estimatedHours: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={newCourse.description}
              onChange={(e) => setNewCourse(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition shadow-md"
          >
            Publish Course
          </button>
        </form>
      )}

      {/* Post Job Form */}
      {activeTab === 'add-job' && (
        <form onSubmit={handleCreateJob} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 max-w-2xl">
          <h3 className="text-sm font-bold text-slate-900">Post New Campus Recruitment Drive</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Company Name *</label>
              <input
                type="text"
                required
                value={newJob.companyName}
                onChange={(e) => setNewJob(prev => ({ ...prev, companyName: e.target.value }))}
                placeholder="e.g. Cisco Systems"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Role Title *</label>
              <input
                type="text"
                required
                value={newJob.roleTitle}
                onChange={(e) => setNewJob(prev => ({ ...prev, roleTitle: e.target.value }))}
                placeholder="e.g. Software Engineer"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
              <input
                type="text"
                value={newJob.location}
                onChange={(e) => setNewJob(prev => ({ ...prev, location: e.target.value }))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Package (LPA)</label>
              <input
                type="number"
                step="0.5"
                value={newJob.packageLpa}
                onChange={(e) => setNewJob(prev => ({ ...prev, packageLpa: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Min CGPA</label>
              <input
                type="number"
                step="0.1"
                value={newJob.minCgpa}
                onChange={(e) => setNewJob(prev => ({ ...prev, minCgpa: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Job Description</label>
            <textarea
              rows={3}
              value={newJob.description}
              onChange={(e) => setNewJob(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Responsibilities, interview rounds, and required stack..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition shadow-md"
          >
            Publish Job Listing
          </button>
        </form>
      )}
    </div>
  );
}
