const {
  TutorProfile,
  TutorSubject,
  TutorAvailability,
  User,
  StudentProfile,
  ParentProfile,
  ParentStudent
} = require('../models');

const findStudentProfileForUser = (userId) => StudentProfile.findOne({ where: { userId } });

const findLinkedStudentProfile = async (userId, studentProfileId) => {
  const parent = await ParentProfile.findOne({ where: { userId } });
  if (!parent) return null;

  const where = { parentProfileId: parent.id };
  if (studentProfileId !== undefined) {
    const parsedStudentId = Number(studentProfileId);
    if (Number.isSafeInteger(parsedStudentId) && parsedStudentId >= 1) where.studentProfileId = parsedStudentId;
  }

  const links = await ParentStudent.findAll({
    where,
    include: [{ model: StudentProfile, as: 'studentProfile' }],
    order: [['createdAt', 'ASC']]
  });
  return links.find((link) => link.studentProfile)?.studentProfile || null;
};

const findRecommendationCandidates = () => TutorProfile.findAll({
  where: { isProfileActive: true, isAvailable: true },
  include: [
    {
      model: User,
      as: 'user',
      where: { role: 'teacher', isActive: true },
      required: true,
      attributes: ['id', 'name', 'profileImage']
    },
    { model: TutorSubject, as: 'subjects', required: false },
    {
      model: TutorAvailability,
      as: 'availabilities',
      where: { isSlotActive: true },
      required: false
    }
  ]
});

module.exports = { findStudentProfileForUser, findLinkedStudentProfile, findRecommendationCandidates };
