const { request, connectTestDB, clearDB, closeDB, createUserAndLogin, createAdminAndLogin, createCategory, createRecipe } = require('./setup');

beforeAll(async () => await connectTestDB());
afterEach(async () => await clearDB());
afterAll(async () => await closeDB());

describe('User API — Hard Edge Cases', () => {
  let userCookie, userId, adminCookie, category;

  beforeEach(async () => {
    const admin = await createAdminAndLogin();
    adminCookie = admin.cookie;
    const user = await createUserAndLogin({ email: 'profile@test.com' });
    userCookie = user.cookie;
    userId = user.user._id;
    category = await createCategory(adminCookie, 'User Cat');
  });

  // ─── Profile ───
  describe('Profile', () => {
    it('should get own profile', async () => {
      const res = await request.get('/api/v1/user/profile').set('Cookie', userCookie);
      expect(res.status).toBe(200);
      expect(res.body.data.user.email).toBe('profile@test.com');
    });

    it('should update displayName and bio', async () => {
      const res = await request.put('/api/v1/user/profile').set('Cookie', userCookie)
        .send({ displayName: 'New Name', bio: 'My bio here' });
      expect(res.status).toBe(200);
      expect(res.body.data.user.displayName).toBe('New Name');
      expect(res.body.data.user.bio).toBe('My bio here');
    });

    it('should require auth for profile', async () => {
      const res = await request.get('/api/v1/user/profile');
      expect(res.status).toBe(401);
    });
  });

  // ─── Password Change ───
  describe('Password Change', () => {
    it('should change password with correct current password', async () => {
      const res = await request.put('/api/v1/user/password').set('Cookie', userCookie)
        .send({ currentPassword: 'password123', newPassword: 'newpass456' });
      expect(res.status).toBe(200);

      // Verify new password works
      const loginRes = await request.post('/api/v1/auth/login')
        .send({ email: 'profile@test.com', password: 'newpass456' });
      expect(loginRes.status).toBe(200);
    });

    it('should reject wrong current password', async () => {
      const res = await request.put('/api/v1/user/password').set('Cookie', userCookie)
        .send({ currentPassword: 'wrongpass', newPassword: 'newpass456' });
      expect(res.status).toBe(400);
    });
  });

  // ─── Bookmarks ───
  describe('Bookmarks', () => {
    it('should toggle bookmark on', async () => {
      const recipe = await createRecipe(userCookie, category._id);
      const res = await request.post(`/api/v1/user/bookmarks/${recipe._id}`).set('Cookie', userCookie);
      expect(res.status).toBe(200);
      expect(res.body.data.bookmarked).toBe(true);
    });

    it('should toggle bookmark off', async () => {
      const recipe = await createRecipe(userCookie, category._id);
      await request.post(`/api/v1/user/bookmarks/${recipe._id}`).set('Cookie', userCookie);
      const res = await request.post(`/api/v1/user/bookmarks/${recipe._id}`).set('Cookie', userCookie);
      expect(res.status).toBe(200);
      expect(res.body.data.bookmarked).toBe(false);
    });

    it('should list bookmarked recipes', async () => {
      const Recipe = require('../models/Recipe.model');
      const recipe = await createRecipe(userCookie, category._id);
      await Recipe.findByIdAndUpdate(recipe._id, { status: 'published' });
      await request.post(`/api/v1/user/bookmarks/${recipe._id}`).set('Cookie', userCookie);

      const res = await request.get('/api/v1/user/bookmarks').set('Cookie', userCookie);
      expect(res.status).toBe(200);
      expect(res.body.data.bookmarks.length).toBe(1);
    });
  });

  // ─── Account Deletion ───
  describe('Account Deletion', () => {
    it('should delete account, clear cookie, and invalidate sessions', async () => {
      const res = await request.delete('/api/v1/user/account').set('Cookie', userCookie);
      expect(res.status).toBe(200);

      // Verify user is gone
      const User = require('../models/User.model');
      const deleted = await User.findById(userId);
      expect(deleted).toBeNull();

      // Verify cookie no longer works
      const meRes = await request.get('/api/v1/auth/me').set('Cookie', userCookie);
      expect(meRes.status).toBe(401);
    });
  });
});

// ─── Export API ───
describe('Export API — Edge Cases', () => {
  let userCookie, adminCookie, category;

  beforeEach(async () => {
    const admin = await createAdminAndLogin();
    adminCookie = admin.cookie;
    const user = await createUserAndLogin({ email: 'exporter@test.com' });
    userCookie = user.cookie;
    category = await createCategory(adminCookie, 'Export Cat');
  });

  it('should export recipe as PDF', async () => {
    const recipe = await createRecipe(userCookie, category._id);
    const res = await request.get(`/api/v1/export/recipe/${recipe._id}`).set('Cookie', userCookie);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/pdf');
  });

  it('should export my recipes as CSV', async () => {
    await createRecipe(userCookie, category._id);
    const res = await request.get('/api/v1/export/my-recipes').set('Cookie', userCookie);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
  });

  it('should require auth for exports', async () => {
    const res = await request.get('/api/v1/export/my-recipes');
    expect(res.status).toBe(401);
  });

  it('should return 404 for non-existent recipe PDF', async () => {
    const res = await request.get('/api/v1/export/recipe/507f1f77bcf86cd799439011').set('Cookie', userCookie);
    expect(res.status).toBe(404);
  });
});

// ─── Analytics API ───
describe('Analytics API — Edge Cases', () => {
  let userCookie, adminCookie;

  beforeEach(async () => {
    const admin = await createAdminAndLogin();
    adminCookie = admin.cookie;
    const user = await createUserAndLogin({ email: 'analytics@test.com' });
    userCookie = user.cookie;
  });

  it('should return user analytics', async () => {
    const res = await request.get('/api/v1/analytics/me').set('Cookie', userCookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('stats');
    expect(res.body.data).toHaveProperty('ratingDistribution');
    expect(res.body.data).toHaveProperty('topRecipes');
  });

  it('should return admin analytics', async () => {
    const res = await request.get('/api/v1/analytics/admin').set('Cookie', adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('overview');
    expect(res.body.data.overview).toHaveProperty('totalUsers');
  });

  it('should block non-admin from admin analytics', async () => {
    const res = await request.get('/api/v1/analytics/admin').set('Cookie', userCookie);
    expect(res.status).toBe(403);
  });

  it('should require auth for user analytics', async () => {
    const res = await request.get('/api/v1/analytics/me');
    expect(res.status).toBe(401);
  });
});

// ─── 404 & Health ───
describe('General API', () => {
  it('health check should return success', async () => {
    const res = await request.get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should return 404 for unknown routes', async () => {
    const res = await request.get('/api/v1/this-does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
