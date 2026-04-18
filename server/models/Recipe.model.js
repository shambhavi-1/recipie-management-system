const mongoose = require('mongoose');
const slugifyLib = require('slugify');

const ingredientSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true },
    quantity: { type: String, required: true },
    unit:     { type: String, default: '' },
    notes:    { type: String, default: '' },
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
    tags:    { type: [String], default: [] },
    dietary: {
      type: [String],
      enum: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free', 'keto', 'paleo'],
      default: [],
    },
    // Primary single image (PRD spec) — kept alongside legacy `images` for compatibility
    image: {
      url:      { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    // Legacy array — kept for existing seeded data; migrate to `image` for new records
    images: [
      {
        url:      { type: String, default: '' },
        publicId: { type: String, default: '' },
      },
    ],
    ingredients: {
      type: [ingredientSchema],
      validate: {
        validator: (v) => v && v.length > 0,
        message: 'At least one ingredient is required',
      },
    },
    instructions: {
      type: String,
      default: '',
    },
    prepTime:  { type: Number, min: [0, 'Prep time cannot be negative'], default: 0 },
    cookTime:  { type: Number, min: [0, 'Cook time cannot be negative'], default: 0 },
    servings:  { type: Number, min: [1, 'Servings must be at least 1'], default: 1 },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'easy',
    },
    // Reference to Nutrition document (one-to-one)
    nutritionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Nutrition',
    },
    // Inline nutrition facts (kept for backwards compatibility)
    nutritionFacts: {
      calories: { type: Number, default: 0 },
      fat:      { type: Number, default: 0 },
      protein:  { type: Number, default: 0 },
      carbs:    { type: Number, default: 0 },
    },
    status: {
      type: String,
      enum: ['draft', 'pending', 'published', 'rejected', 'deleted'],
      default: 'pending',
    },
    viewCount:   { type: Number, default: 0 },
    avgRating:   { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

const DOMPurify = require('isomorphic-dompurify');

// ... (schema definition continues)

// ─── Indexes ───
recipeSchema.index({ author: 1, status: 1 });
recipeSchema.index({ category: 1, status: 1 });
recipeSchema.index({ status: 1, createdAt: -1 });
// MongoDB fallback full-text search (Elasticsearch is primary)
recipeSchema.index({ title: 'text', description: 'text', tags: 'text' });

// ─── Pre-save: Sanitize and Slug ───
recipeSchema.pre('save', async function (next) {
  // Sanitize instructions
  if (this.isModified('instructions') && this.instructions) {
    this.instructions = DOMPurify.sanitize(this.instructions);
  }

  // Generate unique slug
  if (this.isModified('title')) {
    let slug = slugifyLib(this.title, { lower: true, strict: true });
    let existing = await mongoose.model('Recipe').findOne({ slug });
    let counter = 1;
    while (existing && existing._id.toString() !== this._id.toString()) {
      slug = `${slugifyLib(this.title, { lower: true, strict: true })}-${counter++}`;
      existing = await mongoose.model('Recipe').findOne({ slug });
    }
    this.slug = slug;
  }
  next();
});

// ─── Post-save: sync to Elasticsearch if published ───
recipeSchema.post('save', async function (doc) {
  if (doc.status === 'published') {
    try {
      const { indexRecipe } = require('../services/search.service');
      await indexRecipe(doc);
    } catch { /* ES down — non-fatal */ }
  }
});

module.exports = mongoose.model('Recipe', recipeSchema);
