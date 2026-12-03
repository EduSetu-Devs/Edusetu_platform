import { useCallback, useEffect, useState } from 'react';
import {
  getMyShortlist,
  getRecommendedTutors,
  getTutorAssignmentEligibility,
  searchTutors
} from '../../../services/tutorService';

const EMPTY_PAGINATION = { total: 0, page: 1, limit: 12, totalPages: 1 };

export function useTutorDiscoveryData({ filters, isAuthenticated, role, preferredLanguage, recommendationStudentId }) {
  const [tutors, setTutors] = useState([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [isLoading, setIsLoading] = useState(true);
  const [shortlistedMap, setShortlistedMap] = useState({});
  const [assignmentEligibility, setAssignmentEligibility] = useState(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityError, setEligibilityError] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [recommendationError, setRecommendationError] = useState('');
  const [recommendationsLoaded, setRecommendationsLoaded] = useState(false);

  const refreshAssignmentEligibility = useCallback(async () => {
    setEligibilityLoading(true);
    const result = await getTutorAssignmentEligibility();
    if (result.success) {
      setAssignmentEligibility(result.data);
      setEligibilityError('');
    } else {
      setEligibilityError(result.error);
    }
    setEligibilityLoading(false);
    return result;
  }, []);

  const fetchTutors = useCallback(async () => {
    setIsLoading(true);
    const result = await searchTutors({
      ...filters,
      subject: filters.subject || undefined,
      city: filters.city || undefined,
      area: filters.area || undefined,
      qualification: filters.qualification || undefined,
      availability: filters.availability || undefined,
      teachingMode: filters.teachingMode || undefined,
      minRate: filters.minRate || undefined,
      maxRate: filters.maxRate || undefined,
      minExperience: filters.minExperience || undefined,
      minRating: filters.minRating || undefined,
      verifiedOnly: filters.verifiedOnly ? 'true' : undefined,
      limit: 12
    });
    if (result.success && result.data) {
      setTutors(result.data.tutors || []);
      setPagination(result.data.pagination || EMPTY_PAGINATION);
    }
    setIsLoading(false);
  }, [filters]);

  useEffect(() => {
    fetchTutors();
  }, [fetchTutors]);

  useEffect(() => {
    if (!isAuthenticated || !['student', 'parent'].includes(role)) {
      setAssignmentEligibility(null);
      setEligibilityError('');
      return;
    }
    void refreshAssignmentEligibility();
  }, [isAuthenticated, refreshAssignmentEligibility, role]);

  useEffect(() => {
    if (!isAuthenticated || !['student', 'parent', 'school'].includes(role)) {
      setShortlistedMap({});
      return;
    }
    getMyShortlist().then((result) => {
      if (result.success) setShortlistedMap(Object.fromEntries((result.data || []).map((item) => [item.tutor?.id, true])));
    });
  }, [isAuthenticated, role]);

  const fetchRecommendations = useCallback(async () => {
    if (!isAuthenticated || !['student', 'parent'].includes(role)) return;
    setRecommendationLoading(true);
    setRecommendationError('');
    const children = assignmentEligibility?.children || [];
    const result = await getRecommendedTutors({
      subject: filters.subject || undefined,
      city: filters.city || undefined,
      area: filters.area || undefined,
      teachingMode: filters.teachingMode || undefined,
      budget: filters.maxRate || undefined,
      language: preferredLanguage || undefined,
      availability: filters.availability || undefined,
      studentProfileId: role === 'parent' ? (recommendationStudentId || children[0]?.studentProfileId) : undefined
    });
    if (result.success) {
      setRecommendations(result.data?.recommendations || []);
      setRecommendationsLoaded(true);
    } else {
      setRecommendationError(result.error?.toLowerCase().includes('not eligible') ? '' : result.error);
      setRecommendations([]);
      setRecommendationsLoaded(false);
    }
    setRecommendationLoading(false);
  }, [assignmentEligibility, filters, isAuthenticated, preferredLanguage, recommendationStudentId, role]);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  return {
    tutors, pagination, isLoading, shortlistedMap, setShortlistedMap,
    assignmentEligibility, eligibilityLoading, eligibilityError, refreshAssignmentEligibility,
    recommendations, recommendationLoading, recommendationError,
    recommendationsLoaded, fetchTutors, fetchRecommendations
  };
}
