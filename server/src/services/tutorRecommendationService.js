const defaultRepository = require('../repositories/tutorRecommendationRepository');
const { scoreTutorRecommendations } = require('../utils/tutorRecommendationScoring');

const WEEKDAYS = new Set(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']);
const validationError = (message) => Object.assign(new Error(message), { statusCode: 400 });

const validatePreferences = ({ subject, budget, language, availability, city, area, teachingMode }) => {
  if ([subject, language, availability, city, area, teachingMode].some((value) => value !== undefined && typeof value !== 'string')) {
    throw validationError('Recommendation preferences must be text values');
  }
  if (subject?.trim().length > 100 || language?.trim().length > 50) {
    throw validationError('Subject or language preference is too long');
  }
  if (budget !== undefined && (!Number.isFinite(Number(budget)) || Number(budget) < 0)) {
    throw validationError('Budget must be a non-negative number');
  }

  const day = availability?.trim().toLowerCase();
  if (day && !WEEKDAYS.has(day)) throw validationError('Availability must be a weekday name');
  return day;
};

const resolveStudentProfile = async (user, studentProfileId, repository) => {
  if (user.role === 'student') return repository.findStudentProfileForUser(user.id);
  if (user.role === 'parent') return repository.findLinkedStudentProfile(user.id, studentProfileId);
  return null;
};

const getTutorRecommendations = async (query, user, repository = defaultRepository) => {
  const { subject, budget, language, availability, studentProfileId, city, area, teachingMode } = query;
  const day = validatePreferences({ subject, budget, language, availability, city, area, teachingMode });
  const [student, tutors] = await Promise.all([
    resolveStudentProfile(user, studentProfileId, repository),
    repository.findRecommendationCandidates()
  ]);

  const recommendations = scoreTutorRecommendations(
    tutors.map((tutor) => tutor.get({ plain: true })),
    {
      subject: subject?.trim() || '',
      city: city?.trim() || '',
      area: area?.trim() || '',
      teachingMode: teachingMode?.trim() || '',
      budget: budget === undefined ? null : Number(budget),
      language: language?.trim() || '',
      availability: day || ''
    },
    student?.className || ''
  );
  return { recommendations: recommendations.slice(0, 8) };
};

module.exports = { getTutorRecommendations };
