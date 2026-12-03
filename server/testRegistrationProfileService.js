const test = require('node:test');
const assert = require('node:assert/strict');
const { createRegistrationProfiles } = require('./src/services/registrationProfileService');

test('direct parent registration does not resolve or link supplied students', async () => {
  let parentValues;
  const models = {
    ParentProfile: { create: async (values) => { parentValues = values; return { id: 9, toJSON: () => ({ id: 9 }) }; } },
    StudentProfile: { findOne: async () => { throw new Error('direct registration must not query student profiles'); } },
    ParentStudent: { create: async () => { throw new Error('direct registration must not link students'); } }
  };

  const result = await createRegistrationProfiles({
    user: { id: 4, role: 'parent' },
    payload: { phone: '9999999999', studentIds: ['STU100'] },
    transaction: { id: 'transaction' },
    models
  });

  assert.match(parentValues.parentId, /^PAR004\d{4}$/);
  assert.deepEqual(result.parentProfileData, { id: 9 });
});

test('verified parent registration links only resolved supplied students', async () => {
  const links = [];
  const models = {
    ParentProfile: { create: async () => ({ id: 9, toJSON: () => ({ id: 9 }) }) },
    StudentProfile: { findOne: async ({ where }) => where.id === 12 ? { id: 12 } : null },
    ParentStudent: { create: async (values) => { links.push(values); } }
  };

  await createRegistrationProfiles({
    user: { id: 4, role: 'parent' },
    payload: { relationship: 'Guardian', studentIds: ['12', 'missing'] },
    transaction: {},
    allowParentStudentLinks: true,
    models
  });

  assert.deepEqual(links, [{ parentProfileId: 9, studentProfileId: 12, relationship: 'Guardian' }]);
});
