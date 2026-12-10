import { jest } from '@jest/globals';
import request from 'supertest';
import { db as knex } from '../db/connection.js';
import app from '../app.js';

// Unique suffix per run → repeat runs never collide with leftover rows
// (and CI/dev environments stay independent).
const suf = Date.now().toString(36);
const NAME = `tester_${suf}`;
const EMAIL = `tester_${suf}@example.com`;
const PASS = 'correct horse battery';

// Token captured in test 1, reused by the /users/me tests below.
let token;

afterAll(async () => {
  // Cleanup: delete only the row(s) WE created — never truncate.
  await knex('users').where({ character_name: NAME }).del();
  // Close the DB pool so jest's event loop empties and the process exits.
  await knex.destroy();
});

describe('POST /auth/register', () => {
  test('creates a user and returns a token (201)', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ character_name: NAME, email: EMAIL, password: PASS });

    expect(res.status).toBe(201);
    expect(res.body.user.character_name).toBe(NAME);
    expect(res.body.user.password_hash).toBeUndefined(); // never leak the hash
    expect(typeof res.body.token).toBe('string');

    token = res.body.token; // stash for later tests
  });

  test('rejects a short password (400)', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ character_name: `weak_${suf}`, email: `w${suf}@example.com`, password: 'short' });

    expect(res.status).toBe(400);
  });

  test('rejects a duplicate email (409)', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ character_name: `dup_${suf}`, email: EMAIL, password: PASS });

    expect(res.status).toBe(409);
  });
});

describe('POST /auth/login', () => {
  test('returns a token for correct credentials (200)', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ character_name: NAME, password: PASS });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  test('returns uniform 401 for a wrong password', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ character_name: NAME, password: 'definitely-wrong' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid credentials');
  });
});

describe('GET /users/me (protected)', () => {
  test('blocks requests with no token (401)', async () => {
    const res = await request(app).get('/users/me');
    expect(res.status).toBe(401);
  });

  test('blocks garbage tokens (401)', async () => {
    const res = await request(app)
      .get('/users/me')
      .set('Authorization', 'Bearer not.a.jwt');
    expect(res.status).toBe(401);
  });

  test('returns the caller\'s row with a valid token (200)', async () => {
    const res = await request(app)
      .get('/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.character_name).toBe(NAME);
    expect(res.body.user.password_hash).toBeUndefined(); // safe-column select held
  });
});