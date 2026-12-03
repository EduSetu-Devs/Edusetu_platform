const { User, StudentProfile, TeacherProfile, ParentProfile } = require('../models');

const findUserWithProfilesByEmail = (email) => User.findOne({
  where: { email },
  include: [
    { model: StudentProfile, as: 'studentProfile', required: false },
    { model: TeacherProfile, as: 'teacherProfile', required: false },
    { model: ParentProfile, as: 'parentProfile', required: false }
  ]
});

module.exports = { findUserWithProfilesByEmail };
