const defaultRepository = require('../repositories/tutorDiscoveryRepository');

const validationError = (message) => Object.assign(new Error(message), { statusCode: 400 });

const getPublicTutor = async (id, repository = defaultRepository) => {
  const tutor = await repository.findPublicTutorById(id);
  if (!tutor) throw Object.assign(new Error('Tutor not found'), { statusCode: 404 });
  return tutor;
};

const comparePublicTutors = async (tutorIds, repository = defaultRepository) => {
  if (!Array.isArray(tutorIds) || tutorIds.length === 0 || tutorIds.length > 3 ||
      tutorIds.some((id) => !Number.isInteger(Number(id)) || Number(id) < 1)) {
    throw validationError('Please provide between 1 and 3 valid tutor IDs to compare');
  }
  return repository.findComparableTutors([...new Set(tutorIds.map(Number))]);
};

module.exports = { getPublicTutor, comparePublicTutors };
