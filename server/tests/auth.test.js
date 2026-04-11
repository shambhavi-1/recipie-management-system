const { request, connectTestDB, clearDB, closeDB, createUserAndLogin } = require('./setup');

beforeAll(async () => await connectTestDB());
afterEach(async () => await clearDB());
afterAll(async () => await closeDB());

describe('Auth API — Hard Edge Cases', () => {

  // ─── Registration ───
  describe('POST /api/v1/auth/register', () => {
    it('should register a new user and set HTTP-only cookie', async () => {
      const res = await request.post('/api/v1/auth/register').send({
        displayName: 'John Doe', email: 'john@test.com',
        password: 'password123', confirmPassword: 'password123',
      });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('john@test.com');
      expect(res.body.data.user.password).toBeUndefined();
      expect(res.headers['set-cookie']).toBeDefined();
      expect(res.headers['set-cookie'][0]).toContain('HttpOnly');
    });

    it('should reject duplicate email', async () => {
      await request.post('/api/v1/auth/register').send({
        displayName: 'U1', email: 'dup@test.com', password: 'password123', confirmPassword: 'password123',
      });
      const res = await request.post('/api/v1/auth/register').send({
        displayName: 'U2', email: 'dup@test.com', password: 'password123', confirmPassword: 'password123',
      });
      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('should reject mismatched passwords', async () => {
      const res = await request.post('/api/v1/auth/register').send({
        displayName: 'Bad', email: 'bad@test.com', password: 'password123', confirmPassword: 'different',
      });
      expect(res.status).toBe(400);
    });

    it('should reject short password (< 6 chars)', async () => {
      const res = await request.post('/api/v1/auth/register').send({
        displayName: 'Short', email: 'short@test.com', password: '123', confirmPassword: '123',
      });
      expect(res.status).toBe(400);
    });

    it('should reject missing displayName', async () => {
      const res = await request.post('/api/v1/auth/register').send({
        email: 'noname@test.com', password: 'password123', confirmPassword: 'password123',
      });
      expect(res.status).toBe(400);
    });

    it('should reject invalid email format', async () => {
      const res = await request.post('/api/v1/auth/register').send({
        displayName: 'X', email: 'not-email', password: 'password123', confirmPassword: 'password123',
      });
      expect(res.status).toBe(400);
    });

    it('should reject empty body', async () => {
      const res = await request.post('/api/v1/auth/register').send({});
      expect(res.status).toBe(400);
    });
  });

  // ─── Login ───
  describe('POST /api/v1/auth/login', () => {
    it('should login with valid credentials and return cookie', async () => {
      await createUserAndLogin({ email: 'login@test.com' });
      const res = await request.post('/api/v1/auth/login').send({
        email: 'login@test.com', password: 'password123',
      });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.headers['set-cookie']).toBeDefined();
    });

    it('should reject wrong password', async () => {
      await createUserAndLogin({ email: 'wp@test.com' });
      const res = await request.post('/api/v1/auth/login').send({
        email: 'wp@test.com', password: 'wrongpassword',
      });
      expect(res.status).toBe(401);
    });

    it('should reject non-existent email', async () => {
      const res = await request.post('/api/v1/auth/login').send({
        email: 'ghost@test.com', password: 'password123',
      });
      expect(res.status).toBe(401);
    });

    it('should reject suspended user', async () => {
      const User = require('../models/User.model');
      const { user } = await createUserAndLogin({ email: 'suspended@test.com' });
      await User.findByIdAndUpdate(user._id, { status: 'suspended' });

      const res = await request.post('/api/v1/auth/login').send({
        email: 'suspended@test.com', password: 'password123',
      });
      expect(res.status).toBe(403);
    });

    it('should reject missing email', async () => {
      const res = await request.post('/api/v1/auth/login').send({ password: 'password123' });
      expect(res.status).toBe(400);
    });
  });

  // ─── Protected Routes ───
  describe('GET /api/v1/auth/me', () => {
    it('should return user when authenticated', async () => {
      const { cookie } = await createUserAndLogin();
      const res = await request.get('/api/v1/auth/me').set('Cookie', cookie);
      expect(res.status).toBe(200);
      expect(res.body.data.user).toBeDefined();
    });

    it('should reject without cookie (401)', async () => {
      const res = await request.get('/api/v1/auth/me');
      expect(res.status).toBe(401);
    });

    it('should reject with tampered JWT cookie', async () => {
      const res = await request.get('/api/v1/auth/me').set('Cookie', ['jwt=invalid.token.here']);
      expect(res.status).toBe(401);
    });
  });

  // ─── Logout ───
  describe('POST /api/v1/auth/logout', () => {
    it('should clear cookie and invalidate session', async () => {
      const { cookie } = await createUserAndLogin();
      const res = await request.post('/api/v1/auth/logout').set('Cookie', cookie);
      expect(res.status).toBe(200);

      // Old cookie should no longer work
      const meRes = await request.get('/api/v1/auth/me').set('Cookie', cookie);
      expect(meRes.status).toBe(401);
    });
  });
});
