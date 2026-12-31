const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('c2c_token');
}

async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.error || data.message || `Request failed with status ${response.status}`;
    const err = new Error(errorMsg);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getMe: () => apiRequest('/auth/me'),
  getDemoUsers: () => apiRequest('/auth/demo-users'),

  // Student & Dashboard
  getDashboard: () => apiRequest('/student/dashboard'),
  getProfile: () => apiRequest('/student/profile'),
  updateProfile: (profile) => apiRequest('/student/profile', { method: 'PUT', body: JSON.stringify(profile) }),
  completeTask: (taskId) => apiRequest(`/student/tasks/${taskId}/complete`, { method: 'POST' }),

  // Career & Roadmap
  getRoadmap: () => apiRequest('/roadmap'),
  updateRoadmapItemStatus: (itemId, status) => apiRequest(`/roadmap/items/${itemId}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  getSkills: () => apiRequest('/skills'),
  getMySkills: () => apiRequest('/skills/my-skills'),
  getSkillGap: () => apiRequest('/skills/gap'),

  // Courses & Learning
  getCourses: () => apiRequest('/courses'),
  getMyLearning: () => apiRequest('/courses/my-learning'),
  getCertificates: () => apiRequest('/courses/certificates'),
  getCourseDetail: (courseId) => apiRequest(`/courses/${courseId}`),
  enrollCourse: (courseId) => apiRequest(`/courses/${courseId}/enroll`, { method: 'POST' }),
  completeLesson: (courseId, lessonId) => apiRequest(`/courses/${courseId}/lessons/${lessonId}/complete`, { method: 'POST' }),

  // Practice: Coding & Aptitude
  getCodingProblems: () => apiRequest('/practice/coding/problems'),
  getCodingProblemDetail: (id) => apiRequest(`/practice/coding/problems/${id}`),
  submitCode: (payload) => apiRequest('/practice/coding/submit', { method: 'POST', body: JSON.stringify(payload) }),
  getCodingSubmissions: () => apiRequest('/practice/coding/submissions'),

  getAptitudeQuestions: () => apiRequest('/practice/aptitude/questions'),
  submitAptitude: (payload) => apiRequest('/practice/aptitude/submit', { method: 'POST', body: JSON.stringify(payload) }),
  getAptitudeHistory: () => apiRequest('/practice/aptitude/history'),

  // Placement: Resume, Interview, Jobs
  analyzeResume: (resumeText) => apiRequest('/placement/resume/analyze', { method: 'POST', body: JSON.stringify({ resumeText }) }),
  getLatestResume: () => apiRequest('/placement/resume/latest'),

  getInterviewQuestions: () => apiRequest('/placement/interview/questions'),
  evaluateInterview: (payload) => apiRequest('/placement/interview/evaluate', { method: 'POST', body: JSON.stringify(payload) }),
  getInterviewHistory: () => apiRequest('/placement/interview/history'),

  getJobs: () => apiRequest('/placement/jobs'),
  applyJob: (jobId) => apiRequest(`/placement/jobs/${jobId}/apply`, { method: 'POST' }),
  getJobApplications: () => apiRequest('/placement/jobs/applications'),

  // Notifications & Achievements
  getNotifications: () => apiRequest('/notifications'),
  markNotificationRead: (id) => apiRequest(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => apiRequest('/notifications/read-all', { method: 'POST' }),
  getAchievements: () => apiRequest('/achievements'),

  // Results & Marks Memo
  getAcademicSummary: () => apiRequest('/results/summary'),
  getSemesterMemo: (sem) => apiRequest(`/results/semester/${sem}`),
  lookupAcademicMemo: (htno, sem) => apiRequest(`/results/lookup?htno=${encodeURIComponent(htno)}${sem ? `&sem=${sem}` : ''}`),
  regenerateResults: () => apiRequest('/results/regenerate', { method: 'POST' }),

  // Academics (JNTUK Real Results Engine)
  getAcademicsSummary: () => apiRequest('/academics/summary'),
  getAcademicsSemesters: () => apiRequest('/academics/semesters'),
  getAcademicsSubjects: (sem) => apiRequest(`/academics/subjects?semester=${sem}`),
  getAcademicsChart: () => apiRequest('/academics/chart'),
  getAcademicsInsights: () => apiRequest('/academics/insights'),
  lookupAcademicsStudent: (htno) => apiRequest(`/academics/lookup?htno=${encodeURIComponent(htno)}`),
  uploadAcademicsMemo: (payload) => apiRequest('/academics/upload-memo', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin
  getAdminStats: () => apiRequest('/admin/stats'),
  getAdminStudents: () => apiRequest('/admin/students'),
  createAdminCourse: (payload) => apiRequest('/admin/courses', { method: 'POST', body: JSON.stringify(payload) }),
  createAdminJob: (payload) => apiRequest('/admin/jobs', { method: 'POST', body: JSON.stringify(payload) }),
  createAdminProblem: (payload) => apiRequest('/admin/problems', { method: 'POST', body: JSON.stringify(payload) })
};
