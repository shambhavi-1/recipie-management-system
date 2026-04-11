const { request, connectTestDB, clearDB, closeDB, createUserAndLogin, createAdminAndLogin, createCategory, createRecipe } = require('./setup');

beforeAll(async () => await connectTestDB());
afterEach(async () => await clearDB());
afterAll(async () => await closeDB());

describe('Comment API — Hard Edge Cases', () => {
  let adminCookie, userCookie, otherCookie, category, recipe;

  beforeEach(async () => {
    const admin = await createAdminAndLogin();
    adminCookie = admin.cookie;
    const user = await createUserAndLogin({ email: 'commenter@test.com' });
    userCookie = user.cookie;
    const other = await createUserAndLogin({ email: 'author2@test.com' });
    otherCookie = other.cookie;
    category = await createCategory(adminCookie, 'Comment Cat');
    recipe = await createRecipe(otherCookie, category._id);
  });

  it('should add a comment', async () => {
    const res = await request.post(`/api/v1/comments/${recipe._id}`).set('Cookie', userCookie)
      .send({ content: 'Great recipe!' });
    expect(res.status).toBe(201);
    expect(res.body.data.comment.content).toBe('Great recipe!');
    expect(res.body.data.comment.author.displayName).toBeDefined();
  });

  it('should list comments for a recipe (public)', async () => {
    await request.post(`/api/v1/comments/${recipe._id}`).set('Cookie', userCookie).send({ content: 'Comment 1' });
    await request.post(`/api/v1/comments/${recipe._id}`).set('Cookie', otherCookie).send({ content: 'Comment 2' });
    const res = await request.get(`/api/v1/comments/${recipe._id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
  });

  it('should reject empty comment', async () => {
    const res = await request.post(`/api/v1/comments/${recipe._id}`).set('Cookie', userCookie).send({ content: '' });
    expect(res.status).toBe(400);
  });

  it('should reject comment > 1000 chars', async () => {
    const res = await request.post(`/api/v1/comments/${recipe._id}`).set('Cookie', userCookie)
      .send({ content: 'A'.repeat(1001) });
    expect(res.status).toBe(400);
  });

  it('should require auth to comment', async () => {
    const res = await request.post(`/api/v1/comments/${recipe._id}`).send({ content: 'No auth' });
    expect(res.status).toBe(401);
  });

  it('should allow author to delete own comment (soft delete)', async () => {
    const Comment = require('../models/Comment.model');
    const addRes = await request.post(`/api/v1/comments/${recipe._id}`).set('Cookie', userCookie)
      .send({ content: 'Delete me' });
    const commentId = addRes.body.data.comment._id;
    const res = await request.delete(`/api/v1/comments/${commentId}`).set('Cookie', userCookie);
    expect(res.status).toBe(200);
    const doc = await Comment.findById(commentId);
    expect(doc.isDeleted).toBe(true);
  });

  it('should prevent non-author from deleting comment', async () => {
    const addRes = await request.post(`/api/v1/comments/${recipe._id}`).set('Cookie', userCookie)
      .send({ content: 'Not yours' });
    const commentId = addRes.body.data.comment._id;
    const res = await request.delete(`/api/v1/comments/${commentId}`).set('Cookie', otherCookie);
    expect(res.status).toBe(403);
  });

  it('should allow admin to delete any comment', async () => {
    const addRes = await request.post(`/api/v1/comments/${recipe._id}`).set('Cookie', userCookie)
      .send({ content: 'Admin can delete' });
    const commentId = addRes.body.data.comment._id;
    const res = await request.delete(`/api/v1/comments/${commentId}`).set('Cookie', adminCookie);
    expect(res.status).toBe(200);
  });

  it('should flag a comment', async () => {
    const Comment = require('../models/Comment.model');
    const addRes = await request.post(`/api/v1/comments/${recipe._id}`).set('Cookie', userCookie)
      .send({ content: 'Flag me' });
    const commentId = addRes.body.data.comment._id;
    const res = await request.patch(`/api/v1/comments/${commentId}/flag`).set('Cookie', otherCookie);
    expect(res.status).toBe(200);
    const doc = await Comment.findById(commentId);
    expect(doc.isFlagged).toBe(true);
  });

  it('should not list soft-deleted comments', async () => {
    const addRes = await request.post(`/api/v1/comments/${recipe._id}`).set('Cookie', userCookie)
      .send({ content: 'Will be deleted' });
    const commentId = addRes.body.data.comment._id;
    await request.delete(`/api/v1/comments/${commentId}`).set('Cookie', userCookie);
    const res = await request.get(`/api/v1/comments/${recipe._id}`);
    expect(res.body.data.length).toBe(0);
  });
});
