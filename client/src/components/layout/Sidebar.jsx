import React from 'react';
import {
  Home,
  BookOpen,
  GraduationCap,
  Award,
  Code2,
  Calculator,
  Compass,
  GitPullRequest,
  Sparkles,
  FileText,
  Mic,
  Briefcase,
  Trophy,
  Bell,
  Settings,
  ShieldCheck,
  ChevronRight,
  LineChart,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ activeTab, setActiveTab, unreadNotificationsCount = 0 }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const navSections = [
    {
      title: null,
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: Home }
      ]
    },
    {
      title: '📊 Academics',
      icon: GraduationCap,
      items: [
        { id: 'academics', label: 'Marks & Results', icon: GraduationCap },
        { id: 'semester-performance', label: 'Semester Performance', icon: LineChart },
        { id: 'results', label: 'Marks Memo PDFs', icon: FileSpreadsheet }
      ]
    },
    {
      title: 'Learning',
      icon: BookOpen,
      items: [
        { id: 'courses', label: 'Courses', icon: BookOpen },
        { id: 'my-learning', label: 'My Learning', icon: GraduationCap },
        { id: 'certificates', label: 'Certificates', icon: Award }
      ]
    },
    {
      title: 'Practice',
      icon: Code2,
      items: [
        { id: 'coding', label: 'Coding Arena', icon: Code2 },
        { id: 'aptitude', label: 'Aptitude Tests', icon: Calculator }
      ]
    },
    {
      title: 'Career',
      icon: Compass,
      items: [
        { id: 'roadmap', label: 'Career Roadmap', icon: Compass },
        { id: 'skill-gap', label: 'Skill Gap', icon: GitPullRequest },
        { id: 'recommendations', label: 'AI Recommendations', icon: Sparkles }
      ]
    },
    {
      title: 'Placement',
      icon: Briefcase,
      items: [
        { id: 'resume', label: 'Resume Analyzer', icon: FileText },
        { id: 'mock-interview', label: 'Mock Interview', icon: Mic },
        { id: 'jobs', label: 'Job Tracker', icon: Briefcase }
      ]
    },
    {
      title: null,
      items: [
        { id: 'achievements', label: 'Achievements', icon: Trophy },
        { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : null },
        { id: 'profile', label: 'Profile Settings', icon: Settings }
      ]
    }
  ];

  if (isAdmin) {
    navSections.push({
      title: 'Administration',
      icon: ShieldCheck,
      items: [
        { id: 'admin', label: 'Admin Portal', icon: ShieldCheck }
      ]
    });
  }

  return (
    <aside className="w-64 shrink-0 bg-white border-r border-slate-200 min-h-[calc(100vh-61px)] flex flex-col p-3 transition-all">
      <nav className="space-y-5 flex-1">
        {navSections.map((sec, idx) => (
          <div key={idx}>
            {sec.title && (
              <p className="px-3 text-[11px] font-bold tracking-wider text-slate-600 uppercase mb-1.5 flex items-center gap-1.5">
                {sec.title}
              </p>
            )}
            <div className="space-y-0.5">
              {sec.items.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-brand-50 text-brand-700 shadow-sm border border-brand-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Pro placement footer banner */}
      <div className="mt-4 p-3 bg-gradient-to-br from-brand-900 to-indigo-900 text-white rounded-xl shadow-md">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span className="text-xs font-bold text-white">Placement Guarantee</span>
        </div>
        <p className="text-[11px] text-brand-200 leading-relaxed mb-2">
          Achieve 80%+ readiness score to unlock priority referrals.
        </p>
        <button
          onClick={() => setActiveTab('skill-gap')}
          className="w-full py-1 text-center text-[11px] font-bold bg-white/10 hover:bg-white/20 rounded-md border border-white/20 transition flex items-center justify-center gap-1"
        >
          Audit Skill Gaps <ChevronRight className="w-3 h-3" />
        </button>
      </div>
    </aside>
  );
}
