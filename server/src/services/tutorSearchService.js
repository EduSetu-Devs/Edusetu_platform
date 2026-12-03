const { Op } = require('sequelize');
const defaultRepository = require('../repositories/tutorDiscoveryRepository');
const { presentTutorSearchCard } = require('../presenters/tutorPresenter');

const DAYS = new Set(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']);

const validationError = (message) => Object.assign(new Error(message), { statusCode: 400 });

const subjectConditions = (subject) => {
  const raw = subject.trim();
  const keyword = raw.toLowerCase();
  const synonyms = [raw, keyword];
  if (keyword.includes('math')) synonyms.push('mathematics', 'math', 'maths');
  if (keyword.includes('bio')) synonyms.push('biology', 'bio', 'zoology', 'botany');
  if (keyword.includes('phy')) synonyms.push('physics', 'phy');
  if (keyword.includes('chem')) synonyms.push('chemistry', 'chem');
  if (keyword.includes('code') || keyword.includes('python') || keyword.includes('cs') || keyword.includes('comp')) synonyms.push('computer science', 'python', 'coding');
  if (keyword.includes('sst') || keyword.includes('social')) synonyms.push('social studies', 'history', 'geography');
  if (keyword.includes('account') || keyword.includes('commerce')) synonyms.push('accountancy', 'economics', 'commerce');
  return [...new Set(synonyms)].map((name) => ({ subjectName: { [Op.like]: `%${name}%` } }));
};

const searchTutors = async (query, repository = defaultRepository) => {
  const { subject, city, area, teachingMode, minRate, maxRate, minExperience, minRating, qualification, availability, verifiedOnly, verified, sort = 'rating_desc', page = 1, limit = 12 } = query;
  const minimumRate = query.minFee ?? minRate;
  const maximumRate = query.maxFee ?? maxRate;
  const minimumExperience = query.experience ?? minExperience;
  const minimumRating = query.rating ?? minRating;

  if ([subject, city, area, qualification, availability].some((value) => value !== undefined && typeof value !== 'string')) {
    throw validationError('Search filters must be single text values');
  }
  const normalizedAvailability = availability?.trim().toLowerCase();
  if (normalizedAvailability && !DAYS.has(normalizedAvailability)) throw validationError('availability must be a weekday name');
  for (const [name, value, min, max] of [['minFee', minimumRate, 0, Number.MAX_SAFE_INTEGER], ['maxFee', maximumRate, 0, Number.MAX_SAFE_INTEGER], ['experience', minimumExperience, 0, Number.MAX_SAFE_INTEGER], ['rating', minimumRating, 0, 5]]) {
    if (value !== undefined && value !== '' && (!Number.isFinite(Number(value)) || Number(value) < min || Number(value) > max)) {
      throw validationError(`${name} must be a valid value between ${min} and ${max}`);
    }
  }

  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 12));
  const where = { isProfileActive: true, isAvailable: true };
  if (city?.trim()) where.city = { [Op.like]: `%${city.trim()}%` };
  if (area?.trim()) where.area = { [Op.like]: `%${area.trim()}%` };
  if (teachingMode && ['online', 'offline', 'both'].includes(teachingMode)) where.teachingMode = { [Op.in]: teachingMode === 'both' ? ['online', 'offline', 'both'] : [teachingMode, 'both'] };
  if (minimumRate !== undefined || maximumRate !== undefined) {
    where.hourlyRate = {};
    if (minimumRate !== undefined && minimumRate !== '') where.hourlyRate[Op.gte] = Number(minimumRate);
    if (maximumRate !== undefined && maximumRate !== '') where.hourlyRate[Op.lte] = Number(maximumRate);
  }
  if (minimumExperience !== undefined && minimumExperience !== '') where.experienceYears = { [Op.gte]: Number.parseInt(minimumExperience, 10) };
  if (minimumRating !== undefined && minimumRating !== '') where.rating = { [Op.gte]: Number(minimumRating) };
  if (verifiedOnly === 'true' || verifiedOnly === true || verified === 'true' || verified === true) where.verificationStatus = 'verified';
  if (qualification?.trim()) where[Op.or] = [{ qualifications: { [Op.like]: `%${qualification.trim()}%` } }, { degree: { [Op.like]: `%${qualification.trim()}%` } }];

  const subjectInclude = { model: repository.TutorSubject, as: 'subjects', required: false };
  if (subject?.trim()) {
    subjectInclude.where = { [Op.or]: subjectConditions(subject) };
    subjectInclude.required = true;
  }
  let order = [['rating', 'DESC'], ['reviewsCount', 'DESC']];
  if (sort === 'rate_asc') order = [['hourlyRate', 'ASC']];
  else if (sort === 'rate_desc') order = [['hourlyRate', 'DESC']];
  else if (sort === 'experience_desc') order = [['experienceYears', 'DESC']];

  const { count, rows } = await repository.findActiveTutors({ where, subjectInclude, availability: normalizedAvailability, order, limit: limitNum, offset: (pageNum - 1) * limitNum });
  return { tutors: rows.map(presentTutorSearchCard), pagination: { total: count, page: pageNum, limit: limitNum, totalPages: Math.ceil(count / limitNum) } };
};

module.exports = { searchTutors };
