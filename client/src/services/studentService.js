import apiClient from './api';
import { requestWithResult, buildQueryString } from './httpHelper';

const trimValue = (value) => (typeof value === 'string' && value.trim() ? value.trim() : '');

const normalizeSubmission = (submission) => {
  if (!submission) return submission;
  return {
    ...submission,
    attachments: Array.isArray(submission.attachments) ? submission.attachments : []
  };
};

// Sessions & Learning History
export const getStudentSessions = (params = {}) =>
  requestWithResult(() => apiClient.get('/student/sessions', { params }), 'Failed to fetch classes');

export const getStudentSession = (id) =>
  requestWithResult(() => apiClient.get(`/student/sessions/${encodeURIComponent(id)}`), 'Failed to fetch class');

export const joinStudentSession = (id) =>
  requestWithResult(() => apiClient.post(`/student/sessions/${encodeURIComponent(id)}/join`), 'Failed to join class');

export const getStudentClassResources = (sessionId) =>
  requestWithResult(() => apiClient.get(`/student/sessions/${encodeURIComponent(sessionId)}/resources`), 'Failed to fetch resources');

export const getStudentClassSummary = (sessionId) =>
  requestWithResult(() => apiClient.get(`/student/sessions/${encodeURIComponent(sessionId)}/summary`), 'Failed to fetch class summary');

export const getStudentLearningHistory = () =>
  requestWithResult(() => apiClient.get('/student/learning-history'), 'Failed to fetch learning history');

// AI Learning Assistant
export const getStudentAIPerformance = (params) =>
  requestWithResult(() => apiClient.get('/student/ai/performance', { params }), 'AI request failed');

export const getStudentAIRecommendations = (params) =>
  requestWithResult(() => apiClient.get('/student/ai/recommendations', { params }), 'AI request failed');

export const createStudentStudyPlan = (data) =>
  requestWithResult(() => apiClient.post('/student/ai/study-plan', data), 'AI request failed');

export const askStudentAI = (payload) => {
  const data = typeof payload === 'string' ? { question: payload } : payload;
  return requestWithResult(() => apiClient.post('/student/ai/doubt', data), 'AI request failed');
};

export const getStudentAIHistory = (conversationId) => {
  const qs = buildQueryString({ conversationId });
  return requestWithResult(() => apiClient.get(`/student/ai/history${qs}`), 'AI request failed');
};

export const generateStudentPractice = (data) =>
  requestWithResult(() => apiClient.post('/student/ai/practice', data), 'AI request failed');

export const generateStudentQuiz = (data) =>
  requestWithResult(() => apiClient.post('/student/ai/quiz', data), 'AI request failed');

// Profile & Dashboard
export const getStudentProfile = () =>
  requestWithResult(() => apiClient.get('/student/profile'), 'Failed to fetch student profile');

export const updateStudentProfile = (profileData) =>
  requestWithResult(() => apiClient.put('/student/profile', profileData), 'Failed to update profile');

export const getStudentDashboard = () =>
  requestWithResult(() => apiClient.get('/student/dashboard'), 'Failed to fetch student dashboard');

// Attendance
export const getStudentAttendance = (filters = {}) => {
  const qs = buildQueryString({
    subject: trimValue(filters.subject),
    startDate: filters.startDate,
    endDate: filters.endDate
  });
  return requestWithResult(() => apiClient.get(`/student/attendance${qs}`), 'Failed to fetch attendance records');
};

export const getStudentAttendanceSummary = (filters = {}) => {
  const qs = buildQueryString({
    subject: trimValue(filters.subject),
    startDate: filters.startDate,
    endDate: filters.endDate
  });
  return requestWithResult(() => apiClient.get(`/student/attendance/summary${qs}`), 'Failed to fetch attendance summary');
};

// Homework & Submissions
export const getStudentHomework = async (filters = {}) => {
  const qs = buildQueryString({
    subject: trimValue(filters.subject),
    status: filters.status && filters.status !== 'all' ? filters.status : '',
    search: trimValue(filters.search),
    startDate: filters.startDate,
    endDate: filters.endDate
  });
  const res = await requestWithResult(() => apiClient.get(`/student/homework${qs}`), 'Failed to fetch homework list');
  return res.success ? { success: true, data: Array.isArray(res.data) ? res.data : [] } : res;
};

export const getHomeworkById = async (id) => {
  const res = await requestWithResult(
    () => apiClient.get(`/student/homework/${encodeURIComponent(id)}`),
    'Failed to fetch homework details'
  );
  if (!res.success) return res;
  return {
    success: true,
    data: { ...res.data, submission: normalizeSubmission(res.data?.submission) }
  };
};

export const getStudentSubmission = async (id) => {
  const res = await requestWithResult(
    () => apiClient.get(`/student/homework/${encodeURIComponent(id)}/submission`),
    'Failed to fetch submission'
  );
  if (!res.success) return res;
  return {
    success: true,
    data: { ...res.data, submission: normalizeSubmission(res.data?.submission) }
  };
};

export const submitHomework = async (id, submissionData) => {
  const formData = new FormData();
  if (submissionData.submissionText) formData.append('submissionText', submissionData.submissionText);
  if (submissionData.attachmentUrl) formData.append('attachmentUrl', submissionData.attachmentUrl);
  (submissionData.files || []).forEach((file) => formData.append('attachments', file));

  const res = await requestWithResult(
    () => apiClient.post(`/student/homework/${encodeURIComponent(id)}/submit`, formData),
    'Failed to submit homework'
  );
  if (!res.success) return res;
  const responseData = res.data || {};
  return {
    success: true,
    data: { ...responseData, attachments: Array.isArray(responseData.attachments) ? responseData.attachments : [] }
  };
};

// Marks & Performance
export const getStudentMarks = (filters = {}) => {
  const qs = buildQueryString({
    subject: trimValue(filters.subject),
    examType: filters.examType && filters.examType !== 'all' ? filters.examType : '',
    examName: trimValue(filters.examName),
    search: trimValue(filters.search),
    startDate: filters.startDate,
    endDate: filters.endDate
  });
  return requestWithResult(() => apiClient.get(`/student/marks${qs}`), 'Failed to fetch marks');
};

export const getMarkById = (id) =>
  requestWithResult(() => apiClient.get(`/student/marks/${encodeURIComponent(id)}`), 'Failed to fetch mark details');

export const getStudentPerformance = () =>
  requestWithResult(() => apiClient.get('/student/performance'), 'Failed to fetch academic performance');
