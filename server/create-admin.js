/**
 * Create or reset admin user with proper password hashing
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User.model');
const connectDB = require('./config/db');

async function createOrResetAdmin() {
  try {
    await connectDB();
    
    const adminEmail = 'admin@example.com';
    const adminPassword = 'admin123';
    
    // Delete existing admin if exists
    const existing = await User.findOne({ email: adminEmail });
    if (existing) {
      console.log('Deleting existing admin user...');
      await User.deleteOne({ email: adminEmail });
    }
    
    // Create new admin (password will be hashed by pre-save hook)
    const admin = await User.create({
      displayName: 'Admin User',
      email: adminEmail,
      password: adminPassword,  // Will be auto-hashed
      role: 'admin',
      status: 'active'
    });
    
    console.log('✅ Admin created successfully!');
    console.log('Email:', admin.email);
    console.log('Password:', adminPassword);
    console.log('Role:', admin.role);
    
    // Test password match
    const testMatch = await admin.matchPassword(adminPassword);
    console.log('Password match test:', testMatch ? '✅ PASS' : '❌ FAIL');
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

createOrResetAdmin();
