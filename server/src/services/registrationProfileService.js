const { StudentProfile, TeacherProfile, ParentProfile, ParentStudent, AdminProfile } = require('../models');

const profileData = (profile) => (typeof profile.toJSON === 'function' ? profile.toJSON() : profile);
const uniqueId = (prefix, userId) => `${prefix}${String(userId || '').padStart(3, '0')}${Date.now().toString().slice(-4)}`;

/**
 * Create the role-specific profile inside the caller's transaction. The caller
 * chooses whether a verified parent registration may link supplied children.
 */
const createRegistrationProfiles = async ({ user, payload, transaction, allowParentStudentLinks = false, models = {} }) => {
  const dependencies = { StudentProfile, TeacherProfile, ParentProfile, ParentStudent, AdminProfile, ...models };
  const result = { studentProfileData: null, teacherProfileData: null, parentProfileData: null, adminProfileData: null };

  if (user.role === 'student') {
    const profile = await dependencies.StudentProfile.create({
      userId: user.id, studentId: uniqueId('STU', user.id), className: payload.className || '', section: payload.section || '', rollNumber: payload.rollNumber || ''
    }, { transaction });
    result.studentProfileData = profileData(profile);
  } else if (user.role === 'teacher') {
    const profile = await dependencies.TeacherProfile.create({
      userId: user.id, teacherId: uniqueId('TCH', user.id), department: payload.department || '', designation: payload.designation || '',
      subjects: Array.isArray(payload.subjects) ? payload.subjects : payload.subjects ? [payload.subjects] : [], className: payload.className || '',
      section: payload.section || '', phone: payload.phone ? payload.phone.trim() : '', qualification: payload.qualification || '', experience: payload.experience || ''
    }, { transaction });
    result.teacherProfileData = profileData(profile);
  } else if (user.role === 'parent') {
    const profile = await dependencies.ParentProfile.create({
      userId: user.id, parentId: uniqueId('PAR', user.id), phone: payload.phone ? payload.phone.trim() : '', relationship: payload.relationship || 'Parent',
      occupation: payload.occupation || '', address: payload.address || ''
    }, { transaction });
    result.parentProfileData = profileData(profile);

    const children = allowParentStudentLinks ? (payload.studentIds || (payload.studentId ? [payload.studentId] : [])) : [];
    if (Array.isArray(children)) {
      for (const childIdent of children) {
        const isNumericId = !Number.isNaN(Number(childIdent));
        const child = await dependencies.StudentProfile.findOne({ where: isNumericId ? { id: Number(childIdent) } : { studentId: String(childIdent) }, transaction });
        if (child) await dependencies.ParentStudent.create({ parentProfileId: profile.id, studentProfileId: child.id, relationship: payload.relationship || 'Child' }, { transaction });
      }
    }
  } else if (user.role === 'admin') {
    const profile = await dependencies.AdminProfile.create({
      userId: user.id, adminId: uniqueId('ADM', user.id), designation: payload.designation || 'System Administrator', department: payload.department || 'Administration'
    }, { transaction });
    result.adminProfileData = profileData(profile);
  }

  return result;
};

module.exports = { createRegistrationProfiles };
