const mongoose = require('mongoose');
const slugifyLib = require('slugify');

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    quantity: { type: String, required: true },
    unit: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Recipe title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    tags: {
      type: [String],
      default: [],
    },
    images: [
      {
        url: { type: String, default: '' },
        publicId: { type: String, default: '' },
      },
    ],
    ingredients: {
      type: [ingredientSchema],
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: 'At least one ingredient is required',
      },
    },
    instructions: {
      type: String,
      default: '',
    },
    prepTime: {
      type: Number,
      min: [0, 'Prep time cannot be negative'],
      default: 0,
    },
    cookTime: {
      type: Number,
      min: [0, 'Cook time cannot be negative'],
      default: 0,
    },
    servings: {
      type: Number,
      min: [1, 'Servings must be at least 1'],
      default: 1,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'easy',
    },
    status: {
      type: String,
      enum: ['draft', 'pending', 'published', 'rejected', 'deleted'],
      default: 'pending',
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    avgRating: {
      type: Number,
      default: 0,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Generate unique slug before save
recipeSchema.pre('save', async function (next) {
  if (!this.isModified('title')) return next();

  let slug = slugifyLib(this.title, { lower: true, strict: true });
  let existing = await mongoose.model('Recipe').findOne({ slug });
  let counter = 1;
  while (existing && existing._id.toString() !== this._id.toString()) {
    slug = `${slugifyLib(this.title, { lower: true, strict: true })}-${counter}`;
    existing = await mongoose.model('Recipe').findOne({ slug });
    counter++;
  }
  this.slug = slug;
  next();
});

// Text index for full-text search
recipeSchema.index({ title: 'text', description: 'text', tags: 'text' });
recipeSchema.index({ author: 1 });
recipeSchema.index({ category: 1 });
recipeSchema.index({ status: 1 });
recipeSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Recipe', recipeSchema);
