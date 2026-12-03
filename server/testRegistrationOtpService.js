const test = require('node:test');
const assert = require('node:assert/strict');
const { issueRegistrationOtp } = require('./src/services/registrationOtpService');

const validPayload = () => ({
  name: 'Aarav Sharma',
  email: 'AARAV@example.com',
  password: 'Password123',
  role: 'student',
  acceptedTerms: true,
  acceptedPrivacy: true,
  className: 'Class 10'
});

test('registration OTP service stores a hashed password and sends a normalized email', async () => {
  let stored;
  let sent;
  const models = {
    User: { findOne: async () => null },
    EmailVerificationOTP: {
      findOne: async () => null,
      destroy: async () => undefined,
      create: async (record) => {
        stored = record;
        return { id: 42 };
      }
    }
  };
  const result = await issueRegistrationOtp(validPayload(), {
    models,
    mailer: { sendOtpEmail: async (...args) => { sent = args; return { devMode: true }; } },
    otpHashSecret: 'test-secret',
    now: () => 1700000000000,
    randomInt: () => 123456,
    hashPassword: async () => 'hashed-password'
  });

  assert.equal(stored.email, 'aarav@example.com');
  assert.notEqual(stored.otp, '123456');
  assert.equal(JSON.parse(stored.payload).password, 'hashed-password');
  assert.deepEqual(sent, ['aarav@example.com', '123456', 'Aarav Sharma']);
  assert.equal(result.data.devOtp, '123456');
});

test('registration OTP service applies the per-email cooldown before persistence changes', async () => {
  const models = {
    User: { findOne: async () => null },
    EmailVerificationOTP: {
      findOne: async () => ({ createdAt: new Date(1700000000000 - 1000) }),
      destroy: async () => { throw new Error('must not delete during cooldown'); },
      create: async () => { throw new Error('must not create during cooldown'); }
    }
  };

  await assert.rejects(
    () => issueRegistrationOtp(validPayload(), { models, otpHashSecret: 'test-secret', now: () => 1700000000000 }),
    (error) => error.statusCode === 429 && error.retryAfterSeconds === 59
  );
});
