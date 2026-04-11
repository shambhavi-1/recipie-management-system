const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema(
  {
    recipe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recipe',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    value: {
      type: Number,
      required: [true, 'Rating value is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
  },
  {
    timestamps: true,
  }
);

// One rating per user per recipe
ratingSchema.index({ recipe: 1, user: 1 }, { unique: true });

// Post-save hook: recompute avgRating on Recipe
ratingSchema.post('save', async function () {
  const Rating = mongoose.model('Rating');
  const Recipe = mongoose.model('Recipe');

  const stats = await Rating.aggregate([
    { $match: { recipe: this.recipe } },
    {
      $group: {
        _id: '$recipe',
        avg: { $avg: '$value' },
        count: { $sum: 1 },
      },
    },
  ]);

  await Recipe.findByIdAndUpdate(this.recipe, {
    avgRating: stats[0]?.avg ? parseFloat(stats[0].avg.toFixed(1)) : 0,
    ratingCount: stats[0]?.count || 0,
  });
});

// Post-remove hook: recompute on delete
ratingSchema.post('findOneAndDelete', async function (doc) {
  if (!doc) return;
  const Rating = mongoose.model('Rating');
  const Recipe = mongoose.model('Recipe');

  const stats = await Rating.aggregate([
    { $match: { recipe: doc.recipe } },
    {
      $group: {
        _id: '$recipe',
        avg: { $avg: '$value' },
        count: { $sum: 1 },
      },
    },
  ]);

  await Recipe.findByIdAndUpdate(doc.recipe, {
    avgRating: stats[0]?.avg ? parseFloat(stats[0].avg.toFixed(1)) : 0,
    ratingCount: stats[0]?.count || 0,
  });
});

module.exports = mongoose.model('Rating', ratingSchema);
