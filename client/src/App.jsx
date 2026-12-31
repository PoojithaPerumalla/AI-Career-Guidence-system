import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { api } from './services/api';

// Layout
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import AuthModal from './components/auth/AuthModal';

// Views
import StudentDashboard from './components/dashboard/StudentDashboard';
import CourseCatalog from './components/learning/CourseCatalog';
import MyLearning from './components/learning/MyLearning';
import Certificates from './components/learning/Certificates';
import MarksMemoView from './components/learning/MarksMemoView';
import AcademicsView from './components/academics/AcademicsView';
import CodingArena from './components/practice/CodingArena';
import AptitudeQuiz from './components/practice/AptitudeQuiz';
import RoadmapTimeline from './components/career/RoadmapTimeline';
import SkillGapVisualizer from './components/career/SkillGapVisualizer';
import CareerRecommendations from './components/career/CareerRecommendations';
import ResumeAnalyzerView from './components/placement/ResumeAnalyzerView';
import MockInterviewView from './components/placement/MockInterviewView';
import JobTrackerView from './components/placement/JobTrackerView';
import AchievementsView from './components/achievements/AchievementsView';
import NotificationsView from './components/notifications/NotificationsView';
import ProfileEditor from './components/profile/ProfileEditor';
import AdminDashboardView from './components/admin/AdminDashboardView';

export default function App() {
  const { user, student, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [targetCourseId, setTargetCourseId] = useState(null);

  const fetchDashboardData = async () => {
    if (!student) {
      setDashboardData(null);
      return;
    }
    try {
      setDashboardLoading(true);
      const data = await api.getDashboard();
      setDashboardData(data);
    } catch (err) {
      console.warn('Dashboard fetch notice:', err.message);
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [student?.id]);

  const handleOpenAuthModal = (mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleOpenCourse = (courseId) => {
    setTargetCourseId(courseId);
    setActiveTab('my-learning');
  };

  const handleNavigateFromUrl = (url) => {
    if (url.includes('coding')) setActiveTab('coding');
    else if (url.includes('aptitude')) setActiveTab('aptitude');
    else if (url.includes('resume')) setActiveTab('resume');
    else if (url.includes('mock-interview')) setActiveTab('mock-interview');
    else if (url.includes('jobs')) setActiveTab('jobs');
    else if (url.includes('skill-gap')) setActiveTab('skill-gap');
    else if (url.includes('roadmap')) setActiveTab('roadmap');
    else if (url.includes('courses')) setActiveTab('courses');
    else if (url.includes('academic')) setActiveTab('academics');
    else if (url.includes('results') || url.includes('marks')) setActiveTab('results');
    else setActiveTab('dashboard');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-bold text-slate-700 tracking-wide uppercase">Launching Campus2Career...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        dashboardData={dashboardData}
        onOpenAuthModal={handleOpenAuthModal}
      />

      {/* Main Body */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          unreadNotificationsCount={dashboardData?.notifications?.filter(n => !n.is_read)?.length || 0}
        />

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-full">
          {activeTab === 'dashboard' && (
            <StudentDashboard
              dashboardData={dashboardData}
              onRefresh={fetchDashboardData}
              setActiveTab={setActiveTab}
            />
          )}

          {(activeTab === 'academics' || activeTab === 'semester-performance') && (
            <AcademicsView />
          )}

          {activeTab === 'courses' && (
            <CourseCatalog
              onEnrollSuccess={fetchDashboardData}
              onOpenCourse={handleOpenCourse}
            />
          )}

          {activeTab === 'my-learning' && (
            <MyLearning
              initialCourseId={targetCourseId}
              onOpenCertificates={() => setActiveTab('certificates')}
            />
          )}

          {(activeTab === 'results' || activeTab === 'marks-memo-pdfs') && (
            <MarksMemoView />
          )}

          {activeTab === 'certificates' && (
            <Certificates
              onExploreCourses={() => setActiveTab('courses')}
            />
          )}

          {activeTab === 'coding' && (
            <CodingArena
              onSolvedSuccess={fetchDashboardData}
            />
          )}

          {activeTab === 'aptitude' && (
            <AptitudeQuiz
              onCompletedSuccess={fetchDashboardData}
            />
          )}

          {activeTab === 'roadmap' && (
            <RoadmapTimeline
              onStatusChange={fetchDashboardData}
            />
          )}

          {activeTab === 'skill-gap' && (
            <SkillGapVisualizer
              onActionClick={() => setActiveTab('coding')}
            />
          )}

          {activeTab === 'recommendations' && (
            <CareerRecommendations
              dashboardData={dashboardData}
              onNavigate={handleNavigateFromUrl}
            />
          )}

          {activeTab === 'resume' && (
            <ResumeAnalyzerView
              onScanSuccess={fetchDashboardData}
            />
          )}

          {activeTab === 'mock-interview' && (
            <MockInterviewView
              onEvaluateSuccess={fetchDashboardData}
            />
          )}

          {activeTab === 'jobs' && (
            <JobTrackerView
              onApplySuccess={fetchDashboardData}
            />
          )}

          {activeTab === 'achievements' && (
            <AchievementsView />
          )}

          {activeTab === 'notifications' && (
            <NotificationsView
              onRefresh={fetchDashboardData}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileEditor
              onProfileUpdated={fetchDashboardData}
            />
          )}

          {activeTab === 'admin' && (
            <AdminDashboardView />
          )}
        </main>
      </div>

      {/* Authentication Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          fetchDashboardData();
        }}
        initialMode={authModalMode}
      />
    </div>
  );
}
