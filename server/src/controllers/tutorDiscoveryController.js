const { searchTutors: searchTutorCatalog } = require('../services/tutorSearchService');
const { getTutorRecommendations } = require('../services/tutorRecommendationService');
const { getPublicTutor, comparePublicTutors } = require('../services/tutorProfileService');
const { presentTutorProfile, presentTutorComparison } = require('../presenters/tutorPresenter');

/**
 * Search and discover tutors with multi-criteria filtering
 * Public endpoint: GET /api/tutors
 */
const searchTutors = async (req, res, next) => {
  try {
    const data = await searchTutorCatalog(req.query);
    return res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    if (error.statusCode) return res.status(error.statusCode).json({ success: false, message: error.message });
    next(error);
  }
};

const getRecommendedTutors = async (req, res, next) => {
  try {
    const data = await getTutorRecommendations(req.query, req.user);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    if (error.statusCode) return res.status(error.statusCode).json({ success: false, message: error.message });
    next(error);
  }
};

/**
 * Get single tutor public profile by ID
 * Public endpoint: GET /api/tutors/:id
 */
const getTutorById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tutor = await getPublicTutor(id);

    const formattedTutor = presentTutorProfile(tutor);

    return res.status(200).json({
      success: true,
      data: formattedTutor
    });
  } catch (error) {
    if (error.statusCode) return res.status(error.statusCode).json({ success: false, message: error.message });
    next(error);
  }
};

/**
 * Compare up to 3 tutors side by side
 * Public endpoint: POST /api/tutors/compare
 */
const compareTutors = async (req, res, next) => {
  try {
    const { tutorIds } = req.body;

    const tutors = await comparePublicTutors(tutorIds);

    const formattedList = tutors.map(presentTutorComparison);

    return res.status(200).json({
      success: true,
      data: formattedList
    });
  } catch (error) {
    if (error.statusCode) return res.status(error.statusCode).json({ success: false, message: error.message });
    next(error);
  }
};

module.exports = {
  searchTutors,
  getRecommendedTutors,
  getTutorById,
  compareTutors
};
