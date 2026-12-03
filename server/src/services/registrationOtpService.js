const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { User, EmailVerificationOTP } = require('../models');
const emailService = require('./emailService');

const ALLOWED_ROLES = ['student', 'teacher', 'parent'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const serviceError = (statusCode, message, options = {}) =>
  Object.assign(new Error(message), { statusCode, ...options });

const buildRegistrationPayload = (body, normalizedEmail, userRole, hashedPassword, acceptedAt) => ({
  name: typeof body.name === 'string' ? body.name.trim() : '',
  email: normalizedEmail,
  password: hashedPassword,
  role: userRole,
  phone: typeof body.phone === 'string' ? body.phone.trim() : '',
  profileImage: typeof body.profileImage === 'string' ? body.profileImage : '',
  className: typeof body.className === 'string' ? body.className.trim() : '',
  section: typeof body.section === 'string' ? body.section.trim() : '',
  rollNumber: typeof body.rollNumber === 'string' ? body.rollNumber.trim() : '',
  department: typeof body.department === 'string' ? body.department.trim() : '',
  designation: typeof body.designation === 'string' ? body.designation.trim() : '',
  subjects: Array.isArray(body.subjects) ? body.subjects.slice(0, 20) : [],
  qualification: typeof body.qualification === 'string' ? body.qualification.trim() : '',
  experience: typeof body.experience === 'string' ? body.experience.trim() : '',
  relationship: typeof body.relationship === 'string' ? body.relationship.trim() : '',
  occupation: typeof body.occupation === 'string' ? body.occupation.trim() : '',
  address: typeof body.address === 'string' ? body.address.trim() : '',
  studentId: body.studentId ? String(body.studentId).trim() : '',
  studentIds: Array.isArray(body.studentIds) ? body.studentIds.slice(0, 10).map(String) : [],
  termsAcceptedAt: acceptedAt,
  privacyAcceptedAt: acceptedAt
});

/**
 * Issue a registration OTP. This service owns validation, cooldown checks,
 * temporary credential storage, and email delivery; its caller owns HTTP.
 */
const issueRegistrationOtp = async (body, dependencies = {}) => {
  const models = dependencies.models || { User, EmailVerificationOTP };
  const mailer = dependencies.mailer || emailService;
  const now = dependencies.now || (() => Date.now());
  const randomInt = dependencies.randomInt || crypto.randomInt;
  const hashPassword = dependencies.hashPassword || ((password) => bcrypt.hash(password, 10));
  const otpHashSecret = dependencies.otpHashSecret || process.env.OTP_HASH_SECRET || process.env.JWT_SECRET;
  if (!otpHashSecret) throw new Error('OTP_HASH_SECRET must be configured');

  const { name, email, password, role, acceptedTerms, acceptedPrivacy } = body;
  if (!name || typeof name !== 'string' || name.trim().length < 2) throw serviceError(400, 'Name is required and must be at least 2 characters long');
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) throw serviceError(400, 'A valid email address is required');
  if (!password || typeof password !== 'string' || password.length < 8) throw serviceError(400, 'Password is required and must be at least 8 characters long');
  if (acceptedTerms !== true || acceptedPrivacy !== true) throw serviceError(400, 'You must accept the Terms of Service and Privacy Policy to create an account');

  const normalizedEmail = email.trim().toLowerCase();
  const userRole = role ? role.toLowerCase().trim() : 'student';
  if (!ALLOWED_ROLES.includes(userRole)) throw serviceError(400, `Invalid role '${role}'. Allowed roles are: ${ALLOWED_ROLES.join(', ')}`);
  if (await models.User.findOne({ where: { email: normalizedEmail } })) throw serviceError(409, 'An account with this email address already exists');

  const previousOtp = await models.EmailVerificationOTP.findOne({ where: { email: normalizedEmail, verified: false }, order: [['createdAt', 'DESC']] });
  if (previousOtp) {
    const elapsedMs = now() - new Date(previousOtp.createdAt).getTime();
    const cooldownMs = 60 * 1000;
    if (elapsedMs >= 0 && elapsedMs < cooldownMs) {
      const retryAfterSeconds = Math.ceil((cooldownMs - elapsedMs) / 1000);
      throw serviceError(429, `Please wait ${retryAfterSeconds} seconds before requesting another OTP`, { retryAfterSeconds });
    }
  }

  const otp = String(randomInt(100000, 1000000));
  const otpHash = crypto.createHmac('sha256', otpHashSecret).update(`${normalizedEmail}:${otp}`).digest('hex');
  const expiresAt = new Date(now() + 10 * 60 * 1000);
  await models.EmailVerificationOTP.destroy({ where: { email: normalizedEmail, verified: false } });
  const hashedPassword = await hashPassword(password);
  const payload = buildRegistrationPayload(body, normalizedEmail, userRole, hashedPassword, new Date(now()).toISOString());
  const otpRecord = await models.EmailVerificationOTP.create({ email: normalizedEmail, otp: otpHash, payload: JSON.stringify(payload), expiresAt, verified: false, attempts: 0 });

  let sendResult;
  try {
    sendResult = await mailer.sendOtpEmail(normalizedEmail, otp, name.trim());
  } catch (error) {
    await models.EmailVerificationOTP.destroy({ where: { id: otpRecord.id } });
    throw error;
  }

  const isDev = process.env.NODE_ENV !== 'production' && Boolean(sendResult?.devMode);
  return {
    message: isDev ? `OTP code generated! (Dev Mode: ${otp})` : 'OTP sent successfully to your email address',
    data: { email: normalizedEmail, expiresInMinutes: 10, devOtp: isDev ? otp : undefined }
  };
};

module.exports = { issueRegistrationOtp, buildRegistrationPayload, ALLOWED_ROLES, EMAIL_REGEX };
