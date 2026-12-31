import React, { useState } from 'react';
import {
  GraduationCap,
  Flame,
  Bell,
  CheckCircle,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  Compass,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ activeTab, setActiveTab, dashboardData, onOpenAuthModal }) {
  const { user, student, logout, demoUsers, switchDemoUser } = useAuth();
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const notifications = dashboardData?.notifications || [];
  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleSelectDemo = async (email, password) => {
    setShowDemoMenu(false);
    await switchDemoUser(email, password);
  };

  const getYearBadgeColor = (year) => {
    switch (year) {
      case 1: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 2: return 'bg-blue-50 text-blue-700 border-blue-200';
      case 3: return 'bg-purple-50 text-purple-700 border-purple-200';
      case 4: return 'bg-amber-50 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                Campus<span className="text-brand-600">2</span>Career
              </span>
              <span className="hidden md:inline-flex px-2 py-0.5 text-[11px] font-semibold bg-brand-50 text-brand-700 border border-brand-200 rounded-full">
                AI Powered
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-slate-500 font-medium">
              Learn. Build. Prepare. Get Hired.
            </p>
          </div>
        </div>

        {/* Center / Role Badge if logged in */}
        {student && (
          <div className="hidden lg:flex items-center gap-2.5">
            <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getYearBadgeColor(student.current_year)} shadow-sm flex items-center gap-1.5`}>
              <Compass className="w-3.5 h-3.5" />
              {student.current_year === 1 ? '1st Year' : (student.current_year === 2 ? '2nd Year' : (student.current_year === 3 ? '3rd Year' : '4th Year'))}
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
              {dashboardData?.student?.department || 'CSE'}
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-xs font-bold text-brand-700 bg-brand-50 px-3 py-1 rounded-full border border-brand-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              {student.target_career_role}
            </span>
          </div>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Quick Demo Switcher Button */}
          <div className="relative">
            <button
              onClick={() => setShowDemoMenu(!showDemoMenu)}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold bg-gradient-to-r from-amber-50 to-orange-50 text-amber-900 border border-amber-200 rounded-lg hover:bg-amber-100/80 transition-all shadow-sm"
              title="Switch demo student profiles to test personalization"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden sm:inline">Demo Switcher</span>
              <ChevronDown className="w-3.5 h-3.5 text-amber-700" />
            </button>

            {showDemoMenu && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 p-2 z-50 text-slate-800 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900">Switch Persona (Test Personalization)</p>
                  <p className="text-[11px] text-slate-500">Notice how dashboard completely changes per year & role!</p>
                </div>
                <div className="max-h-72 overflow-y-auto py-1 divide-y divide-slate-100 text-xs">
                  {demoUsers?.students?.map(s => (
                    <button
                      key={s.student_id}
                      onClick={() => handleSelectDemo(s.email, 'Student@123')}
                      className={`w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center justify-between transition-colors ${
                        student?.id === s.student_id ? 'bg-brand-50 font-semibold text-brand-700' : ''
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-slate-800">{s.full_name}</p>
                        <p className="text-[11px] text-slate-500">
                          {s.current_year === 1 ? '1st' : (s.current_year === 2 ? '2nd' : (s.current_year === 3 ? '3rd' : '4th'))} Yr • {s.department} • {s.target_career_role}
                        </p>
                      </div>
                      <span className="text-[11px] font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                        {s.career_readiness_score}%
                      </span>
                    </button>
                  ))}
                  {demoUsers?.admin && (
                    <button
                      onClick={() => handleSelectDemo(demoUsers.admin.email, 'Admin@123')}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center justify-between transition-colors text-purple-700 font-semibold"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-purple-600" />
                        <div>
                          <p>College Administrator</p>
                          <p className="text-[11px] text-slate-500">Manage courses, jobs & students</p>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="p-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setShowDemoMenu(false);
                      onOpenAuthModal('register');
                    }}
                    className="w-full py-1.5 text-center text-xs font-semibold bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition"
                  >
                    + Register New Student
                  </button>
                </div>
              </div>
            )}
          </div>

          {student && (
            <>
              {/* Learning Streak */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 text-orange-700 border border-orange-200 text-xs font-bold" title="Current Daily Learning Streak">
                <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
                <span>{student.streak_days || 1} Days</span>
              </div>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifMenu(!showNotifMenu)}
                  className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white"></span>
                  )}
                </button>

                {showNotifMenu && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 p-2 z-50 text-slate-800">
                    <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="font-bold text-xs">Notifications</span>
                      <button
                        onClick={() => {
                          setShowNotifMenu(false);
                          setActiveTab('notifications');
                        }}
                        className="text-[11px] text-brand-600 hover:underline"
                      >
                        View All
                      </button>
                    </div>
                    <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 text-xs py-1">
                      {notifications.length === 0 ? (
                        <p className="p-3 text-center text-slate-400">No notifications yet.</p>
                      ) : (
                        notifications.slice(0, 4).map(n => (
                          <div key={n.id} className="p-2.5 hover:bg-slate-50 transition">
                            <p className="font-semibold text-slate-800 text-[12px]">{n.title}</p>
                            <p className="text-[11px] text-slate-600 line-clamp-2">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Avatar & Logout */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <img
                  src={student.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${student.full_name}`}
                  alt={student.full_name}
                  className="w-8 h-8 rounded-full border border-slate-200 bg-slate-100 object-cover"
                />
                <button
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          )}

          {user && !student && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Admin
              </span>
              <button
                onClick={logout}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          {!user && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuthModal('login')}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-brand-600 transition"
              >
                Log In
              </button>
              <button
                onClick={() => onOpenAuthModal('register')}
                className="px-4 py-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition shadow-sm"
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
