import apiClient from '../api';
import { requestWithResult } from '../httpHelper';

export const getTeacherProfile = () =>
  requestWithResult(() => apiClient.get('/teacher/profile'), 'Failed to fetch teacher profile');

export const updateTeacherProfile = (profileData) =>
  requestWithResult(() => apiClient.put('/teacher/profile', profileData), 'Failed to update teacher profile');

export const getTeacherDashboard = () =>
  requestWithResult(() => apiClient.get('/teacher/dashboard'), 'Failed to fetch teacher dashboard');

export const getTeacherStudentAIInsights = (studentId) =>
  requestWithResult(() => apiClient.get(`/teacher/ai/students/${studentId}`), 'Failed to generate insights');

export const getTeacherClassAIInsights = (sessionId) =>
  requestWithResult(() => apiClient.get(`/teacher/ai/classes/${sessionId}`), 'Failed to generate class insights');
