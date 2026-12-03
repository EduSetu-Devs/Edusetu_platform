const { Op } = require('sequelize');
const { TutorProfile, TutorSubject, TutorAvailability, TutorReview, User } = require('../models');

/**
 * Persistence boundary for public tutor search.  Application services should
 * depend on this small query API rather than on Sequelize model details.
 */
const findActiveTutors = ({ where, subjectInclude, availability, order, limit, offset }) =>
  TutorProfile.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'user',
        where: { role: 'teacher', isActive: true },
        required: true,
        attributes: ['id', 'name', 'profileImage', 'createdAt']
      },
      subjectInclude,
      {
        model: TutorAvailability,
        as: 'availabilities',
        where: {
          isSlotActive: true,
          ...(availability ? { dayOfWeek: availability } : {})
        },
        required: Boolean(availability)
      }
    ],
    order,
    limit,
    offset,
    distinct: true
  });

const findPublicTutorById = (id) => TutorProfile.findOne({
  where: { id, isProfileActive: true },
  include: [
    {
      model: User,
      as: 'user',
      where: { role: 'teacher', isActive: true },
      required: true,
      attributes: ['id', 'name', 'profileImage', 'createdAt']
    },
    { model: TutorSubject, as: 'subjects' },
    {
      model: TutorAvailability,
      as: 'availabilities',
      where: { isSlotActive: true },
      required: false
    },
    {
      model: TutorReview,
      as: 'reviews',
      include: [{ model: User, as: 'reviewer', attributes: ['id', 'name', 'role', 'profileImage'] }],
      limit: 20,
      order: [['createdAt', 'DESC']]
    }
  ]
});

const findComparableTutors = (tutorIds) => TutorProfile.findAll({
  where: { id: { [Op.in]: tutorIds }, isProfileActive: true, isAvailable: true },
  include: [
    {
      model: User,
      as: 'user',
      where: { role: 'teacher', isActive: true },
      required: true,
      attributes: ['id', 'name', 'profileImage']
    },
    { model: TutorSubject, as: 'subjects' },
    {
      model: TutorAvailability,
      as: 'availabilities',
      where: { isSlotActive: true },
      required: false
    }
  ]
});

module.exports = { findActiveTutors, findPublicTutorById, findComparableTutors, TutorSubject };
