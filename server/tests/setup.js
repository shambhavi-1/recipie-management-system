const mongoose = require('mongoose');
const supertest = require('supertest');
const app = require('../app');

const request = supertest(app);

// Connect to test DB
const connectTestDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/rms-test';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri);
  }
};

// Clear all collections
const clearDB = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
};

// Disconnect
const closeDB = async () => {
  try {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  } catch {}
};

// Extract cookie string from response headers
const extractCookie = (res) => {
  const setCookie = res.headers['set-cookie'];
  if (!setCookie) return null;
  // Return the raw set-cookie array for supertest
  return setCookie;
};

// Create user and get cookie
const createUserAndLogin = async (userData = {}) => {
  const defaults = {
    displayName: 'Test User',
    email: `test_${Date.now()}_${Math.random().toString(36).slice(2)}@test.com`,
    password: 'password123',
    confirmPassword: 'password123',
  };
  const data = { ...defaults, ...userData };

  const res = await request
    .post('/api/v1/auth/register')
    .send(data);

  if (res.status !== 201) {
    console.error('Register failed:', res.status, JSON.stringify(res.body));
  }

  const cookie = extractCookie(res);
  return { user: res.body.data?.user, cookie, res };
};

// Create admin and get cookie
const createAdminAndLogin = async () => {
  const User = require('../models/User.model');
  const { user, cookie, res } = await createUserAndLogin({
    displayName: 'Admin',
    email: `admin_${Date.now()}_${Math.random().toString(36).slice(2)}@test.com`,
  });

  // Upgrade to admin directly in DB
  if (user) {
    await User.findByIdAndUpdate(user._id, { role: 'admin' });
  }
  return { user, cookie };
};

// Create a category (requires admin cookie)
const createCategory = async (cookie, name = 'Test Category') => {
  const res = await request
    .post('/api/v1/categories')
    .set('Cookie', cookie)
    .send({ name, icon: '🍕', color: '#ff0000' });
  return res.body.data?.category;
};

// Create a recipe (requires auth cookie)
const createRecipe = async (cookie, categoryId, overrides = {}) => {
  const data = {
    title: `Test Recipe ${Date.now()} ${Math.random().toString(36).slice(2)}`,
    category: categoryId,
    ingredients: JSON.stringify([{ name: 'Salt', quantity: '1', unit: 'tsp' }]),
    description: 'A test recipe',
    prepTime: 10,
    cookTime: 20,
    servings: 4,
    difficulty: 'easy',
    ...overrides,
  };

  const res = await request
    .post('/api/v1/recipes')
    .set('Cookie', cookie)
    .send(data);

  return res.body.data?.recipe;
};

module.exports = {
  request,
  connectTestDB,
  clearDB,
  closeDB,
  createUserAndLogin,
  createAdminAndLogin,
  createCategory,
  createRecipe,
  extractCookie,
};
