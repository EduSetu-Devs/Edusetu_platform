import apiClient from './api';
import { requestWithResult } from './httpHelper';

// Public Tutor Search & Profiles
export const searchTutors = (params = {}) =>
  requestWithResult(() => apiClient.get('/tutors', { params }), 'Failed to search tutors');

export const getRecommendedTutors = (params = {}) =>
  requestWithResult(() => apiClient.get('/tutors/recommended', { params }), 'Failed to load teacher recommendations');

export const getTutorById = (id) =>
  requestWithResult(() => apiClient.get(`/tutors/${id}`), 'Failed to load tutor details');

export const compareTutors = (tutorIds) =>
  requestWithResult(() => apiClient.post('/tutors/compare', { tutorIds }), 'Failed to compare tutors');

// Teacher Tutor Profile Management
export const getMyTutorProfile = () =>
  requestWithResult(() => apiClient.get('/tutor/my-profile'), 'Failed to fetch tutor profile');

export const saveTutorProfile = (profileData) =>
  requestWithResult(() => apiClient.post('/tutor/profile', profileData), 'Failed to save tutor profile');

export const saveTutorSubjects = (subjects) =>
  requestWithResult(() => apiClient.post('/tutor/subjects', { subjects }), 'Failed to save subjects');

export const saveTutorAvailability = (availabilities) =>
  requestWithResult(() => apiClient.post('/tutor/availability', { availabilities }), 'Failed to save availability schedule');

export const submitTutorVerification = (verificationData) =>
  requestWithResult(() => apiClient.post('/tutor/submit-verification', verificationData), 'Failed to submit for verification');

// Tutor Hiring Requests
export const getTutorAssignmentEligibility = () =>
  requestWithResult(() => apiClient.get('/tutor/assignment-eligibility'), 'Failed to check tutor assignment eligibility');

export const sendTutorRequest = (requestData) =>
  requestWithResult(() => apiClient.post('/tutor/requests', requestData), 'Failed to send tutor request');

export const getMyRequests = () =>
  requestWithResult(() => apiClient.get('/tutor/my-requests'), 'Failed to fetch your tutor requests');

export const getIncomingRequests = () =>
  requestWithResult(() => apiClient.get('/tutor/incoming-requests'), 'Failed to fetch incoming requests');

export const acceptTutorRequest = (requestId, responseMessage) =>
  requestWithResult(() => apiClient.put(`/tutor/requests/${requestId}/accept`, { responseMessage }), 'Failed to accept tutor request');

export const rejectTutorRequest = (requestId, responseMessage) =>
  requestWithResult(() => apiClient.put(`/tutor/requests/${requestId}/reject`, { responseMessage }), 'Failed to decline tutor request');

export const cancelTutorRequest = (requestId) =>
  requestWithResult(() => apiClient.put(`/tutor/requests/${requestId}/cancel`), 'Failed to cancel tutor request');

// Tutor Bookings
export const getTutorBookingSlots = (requestId, params) =>
  requestWithResult(() => apiClient.get(`/tutor/requests/${requestId}/available-slots`, { params }), 'Failed to load available slots');

export const createTutorBooking = (bookingData) =>
  requestWithResult(() => apiClient.post('/tutor/bookings', bookingData), 'Failed to request class booking');

export const getTutorBookings = () =>
  requestWithResult(() => apiClient.get('/tutor/bookings'), 'Failed to load class bookings');

export const confirmTutorBooking = (bookingId) =>
  requestWithResult(() => apiClient.patch(`/tutor/bookings/${bookingId}/confirm`), 'Failed to confirm class booking');

export const rejectTutorBooking = (bookingId, reason) =>
  requestWithResult(() => apiClient.patch(`/tutor/bookings/${bookingId}/reject`, { reason }), 'Failed to decline class booking');

export const rescheduleTutorBooking = (bookingId, schedule) =>
  requestWithResult(() => apiClient.patch(`/tutor/bookings/${bookingId}/reschedule`, schedule), 'Failed to request reschedule');

export const cancelTutorBooking = (bookingId, reason) =>
  requestWithResult(() => apiClient.patch(`/tutor/bookings/${bookingId}/cancel`, { reason }), 'Failed to cancel class booking');

export const reportTutorBooking = (bookingId, report) =>
  requestWithResult(() => apiClient.post(`/tutor/bookings/${bookingId}/reports`, report), 'Failed to report booking issue');

// Reviews & Ratings
export const getTutorReviews = (tutorProfileId) =>
  requestWithResult(() => apiClient.get(`/tutors/${tutorProfileId}/reviews`), 'Failed to fetch reviews');

export const getReviewableTutorSessions = (tutorProfileId) =>
  requestWithResult(() => apiClient.get(`/tutors/${tutorProfileId}/reviewable-sessions`), 'Failed to load completed sessions');

export const submitTutorReview = (tutorProfileId, reviewData) =>
  requestWithResult(() => apiClient.post(`/tutors/${tutorProfileId}/reviews`, reviewData), 'Failed to submit review');

// Shortlisting
export const toggleTutorShortlist = async (tutorProfileId, notes = '') => {
  try {
    const response = await apiClient.post(`/tutors/${tutorProfileId}/shortlist`, { notes });
    return { success: true, isShortlisted: response.data.isShortlisted, message: response.data.message };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || error.message || 'Failed to update shortlist'
    };
  }
};

export const getMyShortlist = () =>
  requestWithResult(() => apiClient.get('/tutors/my-shortlist'), 'Failed to fetch shortlist');

// Admin Tutor Verification
export const getPendingVerifications = (status = 'pending_verification') =>
  requestWithResult(() => apiClient.get('/admin/tutors/pending', { params: { status } }), 'Failed to fetch verifications');

export const verifyTutorAdmin = (tutorProfileId, notes = '') =>
  requestWithResult(() => apiClient.put(`/admin/tutors/${tutorProfileId}/verify`, { notes }), 'Failed to verify tutor');

export const rejectTutorAdmin = (tutorProfileId, reason = '') =>
  requestWithResult(() => apiClient.put(`/admin/tutors/${tutorProfileId}/reject`, { reason }), 'Failed to reject verification');
