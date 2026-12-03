const test = require('node:test');
const assert = require('node:assert/strict');
const { getPublicTutor, comparePublicTutors } = require('./src/services/tutorProfileService');
const { getTutorRecommendations } = require('./src/services/tutorRecommendationService');
const { authenticatePasswordLogin } = require('./src/services/passwordLoginService');

test('tutor profile service reports a missing public tutor consistently', async () => {
  await assert.rejects(
    () => getPublicTutor(99, { findPublicTutorById: async () => null }),
    (error) => error.statusCode === 404 && error.message === 'Tutor not found'
  );
});

test('tutor comparison service validates IDs and deduplicates valid selections', async () => {
  const repository = {
    findComparableTutors: async (ids) => {
      assert.deepEqual(ids, [4, 7]);
      return [{ id: 4 }, { id: 7 }];
    }
  };

  assert.deepEqual(await comparePublicTutors(['4', 4, '7'], repository), [{ id: 4 }, { id: 7 }]);
  await assert.rejects(
    () => comparePublicTutors(['invalid'], repository),
    (error) => error.statusCode === 400
  );
});

test('recommendation service validates before querying persistence', async () => {
  const repository = {
    findStudentProfileForUser: async () => { throw new Error('repository must not be called'); },
    findRecommendationCandidates: async () => { throw new Error('repository must not be called'); }
  };

  await assert.rejects(
    () => getTutorRecommendations({ availability: 'someday' }, { id: 2, role: 'student' }, repository),
    (error) => error.statusCode === 400 && error.message === 'Availability must be a weekday name'
  );
});

test('password login service normalizes email and equalizes unknown-user timing', async () => {
  let queriedEmail;
  let comparedPassword;
  const repository = { findUserWithProfilesByEmail: async (email) => { queriedEmail = email; return null; } };

  await assert.rejects(
    () => authenticatePasswordLogin(
      { email: ' LEARNER@EXAMPLE.COM ', password: 'Secret123' },
      { repository, comparePassword: async (password) => { comparedPassword = password; return false; } }
    ),
    (error) => error.statusCode === 401 && error.message === 'Invalid email or password'
  );

  assert.equal(queriedEmail, 'learner@example.com');
  assert.equal(comparedPassword, 'Secret123');
});
