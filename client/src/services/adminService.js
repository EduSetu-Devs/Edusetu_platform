import apiClient from './api';
import { requestWithResult } from './httpHelper';

// 1. Dashboard & System Metrics
export const getAdminDashboard = () =>
  requestWithResult(() => apiClient.get('/admin/dashboard'), 'Failed to fetch admin dashboard metrics');

// 2. User Directory
export const getAdminUsers = (params = {}) =>
  requestWithResult(() => apiClient.get('/admin/users', { params }), 'Failed to fetch users');

export const updateUserStatus = (userId, status) =>
  requestWithResult(() => apiClient.patch(`/admin/users/${userId}/status`, { status }), 'Failed to update user status');

// 3. Teacher Management
export const getAdminTeachers = (params = {}) =>
  requestWithResult(() => apiClient.get('/admin/teachers', { params }), 'Failed to fetch teachers');

export const updateTeacherAssignment = (teacherId, assignmentData) =>
  requestWithResult(() => apiClient.put(`/admin/teachers/${teacherId}/assignment`, assignmentData), 'Failed to update teacher assignment');

// 4. Student Management
export const getAdminStudents = (params = {}) =>
  requestWithResult(() => apiClient.get('/admin/students', { params }), 'Failed to fetch students');

export const updateStudentAssignment = (studentId, assignmentData) =>
  requestWithResult(() => apiClient.put(`/admin/students/${studentId}/assignment`, assignmentData), 'Failed to update student assignment');

export const getAdminAgeVerificationRequests = () =>
  requestWithResult(() => apiClient.get('/admin/students/age-verification'), 'Failed to fetch student age-verification requests');

export const reviewAdminStudentAge = (studentProfileId, decision, reviewedDateOfBirth) =>
  requestWithResult(
    () => apiClient.put(`/admin/students/${studentProfileId}/age-verification`, {
      decision,
      reviewedDateOfBirth,
      independentlyReviewed: true
    }),
    'Failed to review student age eligibility'
  );

// 5. Parent Management & Child Linking
export const getAdminParents = (params = {}) =>
  requestWithResult(() => apiClient.get('/admin/parents', { params }), 'Failed to fetch parents');

export const linkParentChild = (parentId, studentId, relationship = 'Child') =>
  requestWithResult(
    () => apiClient.post(`/admin/parents/${parentId}/children`, { studentId, relationship }),
    'Failed to link parent and child'
  );

export const unlinkParentChild = (parentId, studentId) =>
  requestWithResult(() => apiClient.delete(`/admin/parents/${parentId}/children/${studentId}`), 'Failed to unlink parent and child');

// 6. Class Management
export const getAdminClasses = () =>
  requestWithResult(() => apiClient.get('/admin/classes'), 'Failed to fetch classes');

export const createAdminClass = (classData) =>
  requestWithResult(() => apiClient.post('/admin/classes', classData), 'Failed to create class');

export const updateAdminClass = (id, classData) =>
  requestWithResult(() => apiClient.put(`/admin/classes/${id}`, classData), 'Failed to update class');

export const deleteAdminClass = (id) =>
  requestWithResult(() => apiClient.delete(`/admin/classes/${id}`), 'Failed to delete class');

// 7. Section Management
export const getAdminSections = (classId = null) =>
  requestWithResult(
    () => apiClient.get('/admin/sections', { params: classId ? { classId } : {} }),
    'Failed to fetch sections'
  );

export const createAdminSection = (sectionData) =>
  requestWithResult(() => apiClient.post('/admin/sections', sectionData), 'Failed to create section');

export const updateAdminSection = (id, sectionData) =>
  requestWithResult(() => apiClient.put(`/admin/sections/${id}`, sectionData), 'Failed to update section');

export const deleteAdminSection = (id) =>
  requestWithResult(() => apiClient.delete(`/admin/sections/${id}`), 'Failed to delete section');

// 8. Subject Management
export const getAdminSubjects = () =>
  requestWithResult(() => apiClient.get('/admin/subjects'), 'Failed to fetch subjects');

export const createAdminSubject = (subjectData) =>
  requestWithResult(() => apiClient.post('/admin/subjects', subjectData), 'Failed to create subject');

export const updateAdminSubject = (id, subjectData) =>
  requestWithResult(() => apiClient.put(`/admin/subjects/${id}`, subjectData), 'Failed to update subject');

export const deleteAdminSubject = (id) =>
  requestWithResult(() => apiClient.delete(`/admin/subjects/${id}`), 'Failed to delete subject');

// 9. Marketplace Moderation
export const getAdminMarketplaceBookings = (params = {}) =>
  requestWithResult(() => apiClient.get('/admin/marketplace/bookings', { params }), 'Failed to fetch marketplace bookings');

export const getAdminMarketplaceReports = (params = {}) =>
  requestWithResult(() => apiClient.get('/admin/marketplace/reports', { params }), 'Failed to fetch marketplace reports');

export const updateAdminMarketplaceReport = (id, data) =>
  requestWithResult(() => apiClient.patch(`/admin/marketplace/reports/${id}`, data), 'Failed to update marketplace report');
