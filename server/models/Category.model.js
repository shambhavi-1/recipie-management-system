const mongoose = require('mongoose');
const slugifyLib = require('slugify');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    icon: {
      type: String,
      default: '🍽️',
    },
    color: {
      type: String,
      default: '#e8623a',
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

categorySchema.pre('validate', function (next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = slugifyLib(this.name, { lower: true, strict: true });
  }
  next();
});

categorySchema.index({ order: 1 });

module.exports = mongoose.model('Category', categorySchema);
