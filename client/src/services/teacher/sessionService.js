import apiClient from '../api';
import { requestWithResult } from '../httpHelper';

export const getTeacherSessions = (params = {}) =>
  requestWithResult(() => apiClient.get('/teacher/sessions', { params }), 'Failed to fetch classes');

export const getTeachingSubjects = async () => {
  const res = await requestWithResult(() => apiClient.get('/teacher/subjects'), 'Failed to fetch subjects');
  return res.success ? { success: true, data: res.data || [] } : res;
};

export const createTeacherSession = (sessionData) =>
  requestWithResult(() => apiClient.post('/teacher/sessions', sessionData), 'Failed to schedule class');

export const startTeacherSession = (id) =>
  requestWithResult(() => apiClient.patch(`/teacher/sessions/${id}/start`), 'Failed to start class');

export const getTeacherSession = (id) =>
  requestWithResult(() => apiClient.get(`/teacher/sessions/${id}`), 'Failed to fetch class');

export const cancelTeacherSession = (id) =>
  requestWithResult(() => apiClient.patch(`/teacher/sessions/${id}/cancel`), 'Failed to cancel class');

export const completeTeacherSession = (id) =>
  requestWithResult(() => apiClient.patch(`/teacher/sessions/${id}/complete`), 'Failed to complete class');

export const getClassResources = (sessionId) =>
  requestWithResult(() => apiClient.get(`/teacher/sessions/${sessionId}/resources`), 'Failed to fetch resources');

export const uploadClassResource = (sessionId, file) => {
  const formData = new FormData();
  formData.append('resource', file);
  return requestWithResult(
    () => apiClient.post(`/teacher/sessions/${sessionId}/resources`, formData),
    'Failed to upload resource'
  );
};

export const saveClassNote = (sessionId, content) =>
  requestWithResult(() => apiClient.put(`/teacher/sessions/${sessionId}/notes`, { content }), 'Failed to save notes');

export const saveClassFeedback = (sessionId, data) =>
  requestWithResult(() => apiClient.put(`/teacher/sessions/${sessionId}/feedback`, data), 'Failed to save feedback');

export const getClassSummary = (sessionId) =>
  requestWithResult(() => apiClient.get(`/teacher/sessions/${sessionId}/summary`), 'Failed to fetch class summary');
