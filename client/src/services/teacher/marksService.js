import apiClient from '../api';
import { requestWithResult, buildQueryString } from '../httpHelper';

export const getClassMarks = (filters = {}) => {
  const qs = buildQueryString({
    subject: filters.subject,
    examType: filters.examType,
    examName: filters.examName
  });
  return requestWithResult(() => apiClient.get(`/teacher/marks${qs}`), 'Failed to fetch class marks');
};

export const createMarks = (data) =>
  requestWithResult(() => apiClient.post('/teacher/marks', data), 'Failed to record student marks');

export const bulkCreateMarks = (data) =>
  requestWithResult(() => apiClient.post('/teacher/marks/bulk', data), 'Failed to record bulk marks');

export const updateMarks = (id, data) =>
  requestWithResult(() => apiClient.put(`/teacher/marks/${id}`, data), 'Failed to update marks');

export const getStudentMarks = (studentId) =>
  requestWithResult(() => apiClient.get(`/teacher/marks/student/${studentId}`), 'Failed to fetch student marks');

export const getStudentResult = (studentId) =>
  requestWithResult(() => apiClient.get(`/teacher/marks/student/${studentId}/result`), 'Failed to calculate student result');

export const getClassResultSummary = (filters = {}) => {
  const qs = buildQueryString({
    subject: filters.subject,
    examType: filters.examType,
    examName: filters.examName
  });
  return requestWithResult(() => apiClient.get(`/teacher/marks/summary${qs}`), 'Failed to fetch class result summary');
};
