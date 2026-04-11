const { request, connectTestDB, clearDB, closeDB, createUserAndLogin, createAdminAndLogin, createCategory, createRecipe } = require('./setup');

beforeAll(async () => await connectTestDB());
afterEach(async () => await clearDB());
afterAll(async () => await closeDB());

describe('Recipe API — Hard Edge Cases', () => {
  let adminCookie, userCookie, userId, category;

  beforeEach(async () => {
    const admin = await createAdminAndLogin();
    adminCookie = admin.cookie;
    const user = await createUserAndLogin({ email: 'chef@test.com' });
    userCookie = user.cookie;
    userId = user.user._id;
    category = await createCategory(adminCookie, 'Main Dishes');
  });

  // ─── Create ───
  describe('POST /api/v1/recipes', () => {
    it('should create recipe with valid data', async () => {
      const res = await request.post('/api/v1/recipes').set('Cookie', userCookie).send({
        title: 'My Awesome Recipe',
        category: category._id,
        ingredients: JSON.stringify([{ name: 'Salt', quantity: '1', unit: 'tsp' }]),
        prepTime: 10, cookTime: 20, servings: 4, difficulty: 'easy',
      });
      expect(res.status).toBe(201);
      expect(res.body.data.recipe.title).toBe('My Awesome Recipe');
      expect(res.body.data.recipe.status).toBe('pending'); // moderation
      expect(res.body.data.recipe.slug).toBe('my-awesome-recipe');
    });

    it('should reject unauthenticated recipe creation', async () => {
      const res = await request.post('/api/v1/recipes').send({ title: 'No Auth' });
      expect(res.status).toBe(401);
    });

    it('should reject recipe without ingredients', async () => {
      const res = await request.post('/api/v1/recipes').set('Cookie', userCookie).send({
        title: 'No Ingredients', category: category._id, ingredients: JSON.stringify([]),
      });
      expect(res.status).toBe(400);
    });

    it('should reject recipe with title > 120 chars', async () => {
      const res = await request.post('/api/v1/recipes').set('Cookie', userCookie).send({
        title: 'A'.repeat(121), category: category._id,
        ingredients: JSON.stringify([{ name: 'S', quantity: '1' }]),
      });
      expect(res.status).toBe(400);
    });

    it('should generate unique slugs for duplicate titles', async () => {
      await createRecipe(userCookie, category._id, { title: 'Duplicate Title' });
      const recipe2 = await createRecipe(userCookie, category._id, { title: 'Duplicate Title' });
      expect(recipe2.slug).not.toBe('duplicate-title');
      expect(recipe2.slug).toContain('duplicate-title');
    });
  });

  // ─── Read ───
  describe('GET /api/v1/recipes', () => {
    it('should only return published recipes to public', async () => {
      // Create recipe (pending by default)
      const recipe = await createRecipe(userCookie, category._id);
      const res = await request.get('/api/v1/recipes');
      expect(res.status).toBe(200);
      const slugs = res.body.data.map(r => r.slug);
      expect(slugs).not.toContain(recipe.slug); // pending, not visible
    });

    it('should filter by difficulty', async () => {
      const Recipe = require('../models/Recipe.model');
      const r = await createRecipe(userCookie, category._id, { difficulty: 'hard' });
      await Recipe.findByIdAndUpdate(r._id, { status: 'published' });

      const res = await request.get('/api/v1/recipes?difficulty=easy');
      const difficulties = res.body.data.map(r => r.difficulty);
      difficulties.forEach(d => expect(d).toBe('easy'));
    });

    it('should paginate correctly', async () => {
      const Recipe = require('../models/Recipe.model');
      for (let i = 0; i < 5; i++) {
        const r = await createRecipe(userCookie, category._id, { title: `Paginate ${i}` });
        await Recipe.findByIdAndUpdate(r._id, { status: 'published' });
      }
      const res = await request.get('/api/v1/recipes?page=1&limit=2');
      expect(res.body.data.length).toBe(2);
      expect(res.body.meta.total).toBe(5);
      expect(res.body.meta.totalPages).toBe(3);
    });

    it('should cap limit at 50', async () => {
      const res = await request.get('/api/v1/recipes?limit=999');
      expect(res.body.meta.limit).toBeLessThanOrEqual(50);
    });
  });

  // ─── Get by slug ───
  describe('GET /api/v1/recipes/:slug', () => {
    it('should return 404 for non-existent slug', async () => {
      const res = await request.get('/api/v1/recipes/does-not-exist');
      expect(res.status).toBe(404);
    });

    it('should increment view count on access', async () => {
      const Recipe = require('../models/Recipe.model');
      const r = await createRecipe(userCookie, category._id);
      await Recipe.findByIdAndUpdate(r._id, { status: 'published' });

      await request.get(`/api/v1/recipes/${r.slug}`);
      await request.get(`/api/v1/recipes/${r.slug}`);
      const updated = await Recipe.findById(r._id);
      expect(updated.viewCount).toBeGreaterThanOrEqual(2);
    });
  });

  // ─── Update ───
  describe('PUT /api/v1/recipes/:id', () => {
    it('should allow author to update their recipe', async () => {
      const r = await createRecipe(userCookie, category._id);
      const res = await request.put(`/api/v1/recipes/${r._id}`).set('Cookie', userCookie)
        .send({ title: 'Updated Title' });
      expect(res.status).toBe(200);
      expect(res.body.data.recipe.title).toBe('Updated Title');
    });

    it('should reject update from non-author non-admin', async () => {
      const r = await createRecipe(userCookie, category._id);
      const other = await createUserAndLogin({ email: 'other@test.com' });
      const res = await request.put(`/api/v1/recipes/${r._id}`).set('Cookie', other.cookie)
        .send({ title: 'Hacked' });
      expect(res.status).toBe(403);
    });

    it('should allow admin to update any recipe', async () => {
      const r = await createRecipe(userCookie, category._id);
      const res = await request.put(`/api/v1/recipes/${r._id}`).set('Cookie', adminCookie)
        .send({ title: 'Admin Updated' });
      expect(res.status).toBe(200);
    });
  });

  // ─── Delete ───
  describe('DELETE /api/v1/recipes/:id', () => {
    it('should soft-delete for regular users', async () => {
      const Recipe = require('../models/Recipe.model');
      const r = await createRecipe(userCookie, category._id);
      const res = await request.delete(`/api/v1/recipes/${r._id}`).set('Cookie', userCookie);
      expect(res.status).toBe(200);
      const deleted = await Recipe.findById(r._id);
      expect(deleted.status).toBe('deleted');
    });

    it('should hard-delete for admin', async () => {
      const Recipe = require('../models/Recipe.model');
      const r = await createRecipe(userCookie, category._id);
      await request.delete(`/api/v1/recipes/${r._id}`).set('Cookie', adminCookie);
      const deleted = await Recipe.findById(r._id);
      expect(deleted).toBeNull();
    });

    it('should reject delete from non-owner non-admin', async () => {
      const r = await createRecipe(userCookie, category._id);
      const other = await createUserAndLogin({ email: 'stranger@test.com' });
      const res = await request.delete(`/api/v1/recipes/${r._id}`).set('Cookie', other.cookie);
      expect(res.status).toBe(403);
    });

    it('should return 404 for non-existent recipe', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request.delete(`/api/v1/recipes/${fakeId}`).set('Cookie', userCookie);
      expect(res.status).toBe(404);
    });
  });

  // ─── My Recipes ───
  describe('GET /api/v1/recipes/my', () => {
    it('should return only the authenticated user recipes', async () => {
      await createRecipe(userCookie, category._id, { title: 'Mine' });
      const other = await createUserAndLogin({ email: 'other2@test.com' });
      await createRecipe(other.cookie, category._id, { title: 'Theirs' });

      const res = await request.get('/api/v1/recipes/my').set('Cookie', userCookie);
      expect(res.status).toBe(200);
      res.body.data.forEach(r => expect(r.author.toString()).toBe(userId));
    });

    it('should require authentication', async () => {
      const res = await request.get('/api/v1/recipes/my');
      expect(res.status).toBe(401);
    });
  });
});
