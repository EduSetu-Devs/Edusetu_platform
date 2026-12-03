import apiClient from '../api';
import { requestWithResult, buildQueryString } from '../httpHelper';

export const getMyStudents = (params = {}) => {
  const search = params.search && params.search.trim() ? params.search.trim() : '';
  const qs = buildQueryString({ search });
  return requestWithResult(() => apiClient.get(`/teacher/students${qs}`), 'Failed to fetch assigned students');
};

export const getStudentDetails = (studentId) =>
  requestWithResult(() => apiClient.get(`/teacher/students/${studentId}`), 'Failed to fetch student details');

export const getStudentAttendanceSummary = (studentId) =>
  requestWithResult(() => apiClient.get(`/teacher/students/${studentId}/attendance`), 'Failed to fetch student attendance summary');

export const getStudentMarksSummary = (studentId) =>
  requestWithResult(() => apiClient.get(`/teacher/students/${studentId}/marks`), 'Failed to fetch student marks summary');

export const getStudentHomeworkSummary = (studentId) =>
  requestWithResult(() => apiClient.get(`/teacher/students/${studentId}/homework`), 'Failed to fetch student homework summary');
