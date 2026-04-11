const { request, connectTestDB, clearDB, closeDB, createUserAndLogin, createAdminAndLogin, createCategory, createRecipe } = require('./setup');

beforeAll(async () => await connectTestDB());
afterEach(async () => await clearDB());
afterAll(async () => await closeDB());

describe('Rating API — Hard Edge Cases', () => {
  let adminCookie, userCookie, otherCookie, category, recipe;

  beforeEach(async () => {
    const admin = await createAdminAndLogin();
    adminCookie = admin.cookie;
    const user = await createUserAndLogin({ email: 'rater@test.com' });
    userCookie = user.cookie;
    const other = await createUserAndLogin({ email: 'author@test.com' });
    otherCookie = other.cookie;
    category = await createCategory(adminCookie, 'Rating Cat');
    recipe = await createRecipe(otherCookie, category._id);
  });

  it('should rate a recipe (1-5)', async () => {
    const res = await request.post(`/api/v1/ratings/${recipe._id}`).set('Cookie', userCookie).send({ value: 5 });
    expect(res.status).toBe(200);
    expect(res.body.data.rating.value).toBe(5);
  });

  it('should update avgRating on recipe after rating', async () => {
    const Recipe = require('../models/Recipe.model');
    await request.post(`/api/v1/ratings/${recipe._id}`).set('Cookie', userCookie).send({ value: 4 });
    const updated = await Recipe.findById(recipe._id);
    expect(updated.avgRating).toBe(4);
    expect(updated.ratingCount).toBe(1);
  });

  it('should reject rating > 5', async () => {
    const res = await request.post(`/api/v1/ratings/${recipe._id}`).set('Cookie', userCookie).send({ value: 6 });
    expect(res.status).toBe(400);
  });

  it('should reject rating < 1', async () => {
    const res = await request.post(`/api/v1/ratings/${recipe._id}`).set('Cookie', userCookie).send({ value: 0 });
    expect(res.status).toBe(400);
  });

  it('should reject rating without value', async () => {
    const res = await request.post(`/api/v1/ratings/${recipe._id}`).set('Cookie', userCookie).send({});
    expect(res.status).toBe(400);
  });

  it('should prevent self-rating', async () => {
    const res = await request.post(`/api/v1/ratings/${recipe._id}`).set('Cookie', otherCookie).send({ value: 5 });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('SELF_RATING');
  });

  it('should upsert on re-rating (update, not duplicate)', async () => {
    await request.post(`/api/v1/ratings/${recipe._id}`).set('Cookie', userCookie).send({ value: 3 });
    await request.post(`/api/v1/ratings/${recipe._id}`).set('Cookie', userCookie).send({ value: 5 });
    const Recipe = require('../models/Recipe.model');
    const updated = await Recipe.findById(recipe._id);
    expect(updated.ratingCount).toBe(1); // still 1, not 2
    expect(updated.avgRating).toBe(5);
  });

  it('should delete a rating and recompute avg', async () => {
    await request.post(`/api/v1/ratings/${recipe._id}`).set('Cookie', userCookie).send({ value: 4 });
    const res = await request.delete(`/api/v1/ratings/${recipe._id}`).set('Cookie', userCookie);
    expect(res.status).toBe(200);
    const Recipe = require('../models/Recipe.model');
    const updated = await Recipe.findById(recipe._id);
    expect(updated.ratingCount).toBe(0);
    expect(updated.avgRating).toBe(0);
  });

  it('should return 404 when deleting non-existent rating', async () => {
    const res = await request.delete(`/api/v1/ratings/${recipe._id}`).set('Cookie', userCookie);
    expect(res.status).toBe(404);
  });

  it('should require authentication', async () => {
    const res = await request.post(`/api/v1/ratings/${recipe._id}`).send({ value: 3 });
    expect(res.status).toBe(401);
  });
});
