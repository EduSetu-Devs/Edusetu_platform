process.env.NODE_ENV = 'test';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('./src/app');

test('Express 5: unknown API routes return a JSON 404 and never the SPA shell', async () => {
  const res = await request(app).get('/api/definitely-not-real');
  assert.equal(res.status, 404);
  assert.match(res.body.message, /Resource not found/);
});

test('Express 5: a request with no parsed body reaches the controller with req.body normalised', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'text/plain')
    .send('not json');

  assert.equal(res.status, 400);
  assert.match(res.body.message, /Email and password/);
});

test('Express 5: malformed JSON is reported as a clean 400', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send('{bad');

  assert.equal(res.status, 400);
  assert.equal(res.body.message, 'Malformed JSON in request body');
});

test('Express 5: JSON bodies above the 1 MB limit return 413', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send({ email: `${'a'.repeat(1024 * 1024)}@example.com`, password: 'x' });

  assert.equal(res.status, 413);
  assert.equal(res.body.message, 'Request body is too large');
});

test('Express 5: extended query strings reach the route without a routing error', async () => {
  const res = await request(app).get('/api/health?filter[scope]=live');
  assert.notEqual(res.status, 404);
  assert.notEqual(res.status, 500);
});
