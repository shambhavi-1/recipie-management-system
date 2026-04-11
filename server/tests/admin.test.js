const { request, connectTestDB, clearDB, closeDB, createUserAndLogin, createAdminAndLogin, createCategory, createRecipe } = require('./setup');

beforeAll(async () => await connectTestDB());
afterEach(async () => await clearDB());
afterAll(async () => await closeDB());

describe('Admin API — Hard Edge Cases', () => {
  let adminCookie, userCookie, category, recipe;

  beforeEach(async () => {
    const admin = await createAdminAndLogin();
    adminCookie = admin.cookie;
    const user = await createUserAndLogin({ email: 'regular@test.com' });
    userCookie = user.cookie;
    category = await createCategory(adminCookie, 'Admin Cat');
    recipe = await createRecipe(userCookie, category._id);
  });

  // ─── Access Control ───
  it('should block non-admin from admin endpoints', async () => {
    const res = await request.get('/api/v1/admin/recipes').set('Cookie', userCookie);
    expect(res.status).toBe(403);
  });

  it('should block unauthenticated from admin endpoints', async () => {
    const res = await request.get('/api/v1/admin/recipes');
    expect(res.status).toBe(401);
  });

  // ─── Recipe Moderation ───
  describe('Recipe Moderation', () => {
    it('should list all recipes (including pending)', async () => {
      const res = await request.get('/api/v1/admin/recipes').set('Cookie', adminCookie);
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should filter recipes by status', async () => {
      const res = await request.get('/api/v1/admin/recipes?status=pending').set('Cookie', adminCookie);
      expect(res.status).toBe(200);
      res.body.data.forEach(r => expect(r.status).toBe('pending'));
    });

    it('should approve (publish) a recipe', async () => {
      const res = await request.patch(`/api/v1/admin/recipes/${recipe._id}/status`)
        .set('Cookie', adminCookie).send({ status: 'published' });
      expect(res.status).toBe(200);
      expect(res.body.data.recipe.status).toBe('published');
    });

    it('should reject a recipe', async () => {
      const res = await request.patch(`/api/v1/admin/recipes/${recipe._id}/status`)
        .set('Cookie', adminCookie).send({ status: 'rejected' });
      expect(res.status).toBe(200);
      expect(res.body.data.recipe.status).toBe('rejected');
    });

    it('should reject invalid status value', async () => {
      const res = await request.patch(`/api/v1/admin/recipes/${recipe._id}/status`)
        .set('Cookie', adminCookie).send({ status: 'invalid' });
      expect(res.status).toBe(400);
    });
  });

  // ─── User Management ───
  describe('User Management', () => {
    it('should list users with recipe counts', async () => {
      const res = await request.get('/api/v1/admin/users').set('Cookie', adminCookie);
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);
      expect(res.body.data[0]).toHaveProperty('recipeCount');
    });

    it('should search users by name', async () => {
      const res = await request.get('/api/v1/admin/users?search=regular').set('Cookie', adminCookie);
      expect(res.status).toBe(200);
    });

    it('should suspend a user and invalidate their sessions', async () => {
      const Session = require('../models/Session.model');
      const user = await createUserAndLogin({ email: 'tosuspend@test.com' });

      const res = await request.patch(`/api/v1/admin/users/${user.user._id}/status`)
        .set('Cookie', adminCookie).send({ status: 'suspended' });
      expect(res.status).toBe(200);
      expect(res.body.data.user.status).toBe('suspended');

      // Sessions should be invalidated
      const sessions = await Session.find({ user: user.user._id, isValid: true });
      expect(sessions.length).toBe(0);
    });

    it('should change user role to admin', async () => {
      const user = await createUserAndLogin({ email: 'promote@test.com' });
      const res = await request.patch(`/api/v1/admin/users/${user.user._id}/role`)
        .set('Cookie', adminCookie).send({ role: 'admin' });
      expect(res.status).toBe(200);
      expect(res.body.data.user.role).toBe('admin');
    });

    it('should reject invalid role', async () => {
      const user = await createUserAndLogin({ email: 'badrole@test.com' });
      const res = await request.patch(`/api/v1/admin/users/${user.user._id}/role`)
        .set('Cookie', adminCookie).send({ role: 'superadmin' });
      expect(res.status).toBe(400);
    });
  });

  // ─── Category Management ───
  describe('Category Management (Admin)', () => {
    it('should create a category', async () => {
      const res = await request.post('/api/v1/categories').set('Cookie', adminCookie)
        .send({ name: 'New Category', icon: '🍕', color: '#ff0' });
      expect(res.status).toBe(201);
    });

    it('should reject duplicate category name', async () => {
      const res = await request.post('/api/v1/categories').set('Cookie', adminCookie)
        .send({ name: 'Admin Cat' }); // already exists
      expect(res.status).toBe(409); // duplicate key
    });

    it('should block non-admin from creating categories', async () => {
      const res = await request.post('/api/v1/categories').set('Cookie', userCookie)
        .send({ name: 'Hacked' });
      expect(res.status).toBe(403);
    });

    it('should prevent deleting category with recipes', async () => {
      const res = await request.delete(`/api/v1/categories/${category._id}`).set('Cookie', adminCookie);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('CATEGORY_IN_USE');
    });

    it('should delete empty category', async () => {
      const empty = await createCategory(adminCookie, 'Empty Category');
      const res = await request.delete(`/api/v1/categories/${empty._id}`).set('Cookie', adminCookie);
      expect(res.status).toBe(200);
    });
  });
});
