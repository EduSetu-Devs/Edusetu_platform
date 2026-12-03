import apiClient from '../api';
import { requestWithResult, buildQueryString } from '../httpHelper';

export const createHomework = (data) =>
  requestWithResult(() => apiClient.post('/teacher/homework', data), 'Failed to create homework assignment');

export const getMyHomework = (filters = {}) => {
  const qs = buildQueryString({
    search: filters.search,
    subject: filters.subject,
    status: filters.status,
    startDate: filters.startDate,
    endDate: filters.endDate
  });
  return requestWithResult(() => apiClient.get(`/teacher/homework${qs}`), 'Failed to fetch homework assignments');
};

export const getHomeworkDetails = (id) =>
  requestWithResult(() => apiClient.get(`/teacher/homework/${id}`), 'Failed to fetch homework details');

export const updateHomework = (id, data) =>
  requestWithResult(() => apiClient.put(`/teacher/homework/${id}`, data), 'Failed to update homework assignment');

export const deleteHomework = (id) =>
  requestWithResult(() => apiClient.delete(`/teacher/homework/${id}`), 'Failed to delete homework assignment');

export const getAttachmentViewUrl = (attachmentId) => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || `${window.location.origin}/api`;
  return `${baseUrl}/submission-attachments/${attachmentId}`;
};

export const getAttachmentDownloadUrl = (attachmentId) => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || `${window.location.origin}/api`;
  return `${baseUrl}/submission-attachments/${attachmentId}?download=1`;
};

const normalizeAttachment = (attachment) => ({
  ...attachment,
  viewUrl: getAttachmentViewUrl(attachment.id),
  downloadUrl: getAttachmentDownloadUrl(attachment.id)
});

export const downloadAttachmentFile = async (attachmentId, filename) => {
  try {
    const response = await apiClient.get(`/submission-attachments/${attachmentId}?download=1`, {
      responseType: 'blob'
    });
    const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', filename || 'attachment');
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
    return { success: true };
  } catch (error) {
    console.error('Download attachment error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to download attachment'
    };
  }
};

export const getHomeworkSubmissions = async (id) => {
  const res = await requestWithResult(
    () => apiClient.get(`/teacher/homework/${id}/submissions`),
    'Failed to fetch homework submissions'
  );
  if (!res.success) return res;

  const data = res.data || {};
  return {
    success: true,
    data: {
      ...data,
      homework: data.homework || data.assignment || {},
      assignment: data.assignment || data.homework || {},
      stats: data.stats || { totalStudents: 0, submitted: 0, late: 0, pending: 0 },
      students: Array.isArray(data.students)
        ? data.students.map((student) => ({
            ...student,
            attachments: Array.isArray(student.attachments)
              ? student.attachments.map(normalizeAttachment)
              : []
          }))
        : [],
      submissions: Array.isArray(data.submissions)
        ? data.submissions.map((submission) => ({
            ...submission,
            attachments: Array.isArray(submission.attachments)
              ? submission.attachments.map(normalizeAttachment)
              : []
          }))
        : []
    }
  };
};

export const getSubmissionDetails = async (homeworkId, studentId) => {
  const res = await requestWithResult(
    () => apiClient.get(`/teacher/homework/${homeworkId}/submissions/${studentId}`),
    'Failed to fetch submission details'
  );
  if (!res.success) return res;

  const data = res.data || {};
  const submission = data.submission || {};
  return {
    success: true,
    data: {
      ...data,
      homework: data.homework || data.assignment || {},
      assignment: data.assignment || data.homework || {},
      submission: {
        ...submission,
        attachments: Array.isArray(submission.attachments)
          ? submission.attachments.map(normalizeAttachment)
          : []
      }
    }
  };
};

export const gradeSubmission = (homeworkId, submissionId, gradingData) =>
  requestWithResult(
    () => apiClient.patch(`/teacher/homework/${homeworkId}/submissions/${submissionId}/grade`, gradingData),
    'Failed to save submission grade'
  );
