import React, { useState, useEffect } from 'react';
import { Settings, Save, Sparkles, CheckCircle2, User, BookOpen } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const YEARS = [
  { value: 1, label: '1st Year' },
  { value: 2, label: '2nd Year' },
  { value: 3, label: '3rd Year' },
  { value: 4, label: '4th Year' }
];
const LANGUAGES = ['Python', 'Java', 'C++', 'C', 'JavaScript', 'Go'];
const ROLES = [
  'Software Developer',
  'Full Stack Developer',
  'Data Analyst',
  'AI/ML Engineer',
  'Cloud/DevOps Engineer',
  'Cybersecurity Analyst',
  'Other'
];

export default function ProfileEditor({ onProfileUpdated }) {
  const { student, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(student?.full_name || '');
  const [currentYear, setCurrentYear] = useState(student?.current_year || 1);
  const [currentSemester, setCurrentSemester] = useState(student?.current_semester || 1);
  const [programmingLanguage, setProgrammingLanguage] = useState(student?.programming_language || 'Python');
  const [targetCareerRole, setTargetCareerRole] = useState(student?.target_career_role || 'Software Developer');
  const [careerGoal, setCareerGoal] = useState(student?.career_goal || '');
  const [existingSkillsText, setExistingSkillsText] = useState(student?.existing_skills_text || '');
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    if (student) {
      setFullName(student.full_name || '');
      setCurrentYear(student.current_year || 1);
      setCurrentSemester(student.current_semester || 1);
      setProgrammingLanguage(student.programming_language || 'Python');
      setTargetCareerRole(student.target_career_role || 'Software Developer');
      setCareerGoal(student.career_goal || '');
      setExistingSkillsText(student.existing_skills_text || '');
    }
  }, [student]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMessage(null);

    try {
      await api.updateProfile({
        fullName,
        currentYear: parseInt(currentYear),
        currentSemester: parseInt(currentSemester),
        programmingLanguage,
        targetCareerRole,
        careerGoal,
        existingSkillsText
      });

      await refreshProfile();
      setSuccessMessage('Profile saved! Roadmap and dashboard have been recalibrated automatically.');
      if (onProfileUpdated) onProfileUpdated();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Student Profile & Career Goals</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Updating your academic stage or target role automatically recalculates your roadmap, skill gaps, and daily learning tasks.
            </p>
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        {/* Full Name & Student ID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Student ID / Roll No.</label>
            <input
              type="text"
              disabled
              value={student?.student_id_number || ''}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
            />
          </div>
        </div>

        {/* Year, Semester & Language */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Current Academic Year</label>
            <select
              value={currentYear}
              onChange={(e) => {
                const y = parseInt(e.target.value);
                setCurrentYear(y);
                setCurrentSemester(y * 2 - 1);
              }}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
            >
              {YEARS.map(y => (
                <option key={y.value} value={y.value}>{y.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Current Semester</label>
            <select
              value={currentSemester}
              onChange={(e) => setCurrentSemester(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Primary Language</label>
            <select
              value={programmingLanguage}
              onChange={(e) => setProgrammingLanguage(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
            >
              {LANGUAGES.map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Target Career Role */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Target Career Role</label>
          <select
            value={targetCareerRole}
            onChange={(e) => setTargetCareerRole(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
          >
            {ROLES.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        {/* Career Goal */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Career Goal / Vision</label>
          <input
            type="text"
            value={careerGoal}
            onChange={(e) => setCareerGoal(e.target.value)}
            placeholder="e.g. Secure a software engineering placement at a Tier-1 firm."
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* Existing Skills */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Existing Skills (Comma Separated)</label>
          <textarea
            value={existingSkillsText}
            onChange={(e) => setExistingSkillsText(e.target.value)}
            rows={3}
            placeholder="e.g. Python, Git, HTML/CSS, SQL, Data Structures"
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition shadow-md flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving & Recalculating Dashboard...' : 'Save Changes & Update Dashboard'}
          </button>
        </div>
      </form>
    </div>
  );
}
