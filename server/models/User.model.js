const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    displayName: {
      type: String,
      required: [true, 'Display name is required'],
      trim: true,
      maxlength: [50, 'Display name cannot exceed 50 characters'],
    },
    username: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      // Auto-derived from email prefix if not provided
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    status: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
    },

    avatar: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      maxlength: [300, 'Bio cannot exceed 300 characters'],
      default: '',
    },
    socialLinks: {
      website:   { type: String, default: '' },
      instagram: { type: String, default: '' },
    },
    bookmarks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recipe',
      },
    ],
    // Follow counts (denormalized — updated by Follow model hooks)
    followerCount:  { type: Number, default: 0 },
    followingCount: { type: Number, default: 0 },
    isVerifiedChef: { type: Boolean, default: false },

    theme: {
      type: String,
      enum: ['system', 'light', 'dark'],
      default: 'system',
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate username from email prefix on first save if not set
userSchema.pre('save', async function (next) {
  if (!this.username) {
    const base = this.email.split('@')[0].replace(/[^a-z0-9]/gi, '').toLowerCase();
    let candidate = base;
    let counter = 1;
    while (await mongoose.model('User').exists({ username: candidate, _id: { $ne: this._id } })) {
      candidate = `${base}${counter++}`;
    }
    this.username = candidate;
  }
  next();
});

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match password instance method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Remove sensitive fields from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;

  return obj;
};

module.exports = mongoose.model('User', userSchema);
