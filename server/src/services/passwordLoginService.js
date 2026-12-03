const bcrypt = require('bcryptjs');
const defaultRepository = require('../repositories/authRepository');

const DUMMY_PASSWORD_HASH = '$2b$10$ZrtdDfB348Y/x5IzF4JNIuDQcOuOkYQdLhjW9q6u8.X0YQsK849cq';
const invalidCredentialsError = () => Object.assign(new Error('Invalid email or password'), { statusCode: 401 });

const authenticatePasswordLogin = async ({ email, password }, dependencies = {}) => {
  if (!email || !password) throw Object.assign(new Error('Email and password are both required'), { statusCode: 400 });

  const repository = dependencies.repository || defaultRepository;
  const comparePassword = dependencies.comparePassword || bcrypt.compare;
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await repository.findUserWithProfilesByEmail(normalizedEmail);
  if (!user) {
    // Keep unknown-email requests close to the password-mismatch timing profile.
    await comparePassword(password, DUMMY_PASSWORD_HASH);
    throw invalidCredentialsError();
  }
  if (!await user.comparePassword(password)) throw invalidCredentialsError();
  if (!user.isActive) throw Object.assign(new Error('Your account has been deactivated. Please contact support.'), { statusCode: 401 });
  if (user.role === 'admin') throw Object.assign(new Error('Administrator login requires the protected admin portal.'), { statusCode: 403 });
  return user;
};

module.exports = { authenticatePasswordLogin };
