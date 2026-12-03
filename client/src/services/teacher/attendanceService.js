import apiClient from '../api';
import { requestWithResult, buildQueryString } from '../httpHelper';

export const getClassAttendance = (filters = {}) => {
  const qs = buildQueryString({ date: filters.date, subject: filters.subject });
  return requestWithResult(() => apiClient.get(`/teacher/attendance${qs}`), 'Failed to fetch class attendance');
};

export const markAttendance = (data) =>
  requestWithResult(() => apiClient.post('/teacher/attendance', data), 'Failed to mark attendance');

export const bulkMarkAttendance = (data) =>
  requestWithResult(() => apiClient.post('/teacher/attendance/bulk', data), 'Failed to save bulk attendance');

export const updateAttendance = (id, data) =>
  requestWithResult(() => apiClient.put(`/teacher/attendance/${id}`, data), 'Failed to update attendance');

export const getClassAttendanceSummary = (filters = {}) => {
  const qs = buildQueryString({ date: filters.date, subject: filters.subject });
  return requestWithResult(() => apiClient.get(`/teacher/attendance/summary${qs}`), 'Failed to fetch attendance summary');
};

export const getStudentAttendance = (studentId) =>
  requestWithResult(() => apiClient.get(`/teacher/attendance/student/${studentId}`), 'Failed to fetch student attendance');
