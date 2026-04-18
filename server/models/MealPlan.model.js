const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema(
  {
    day:    { type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], required: true },
    meal:   { type: String, enum: ['breakfast', 'lunch', 'dinner'], required: true },
    recipe: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe', default: null },
  },
  { _id: false }
);

const mealPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    weekStart: {
      type: Date,
      required: true, // Monday 00:00 UTC for the week
    },
    slots: [slotSchema],
  },
  { timestamps: true }
);

// Compound index — one plan per user per week
mealPlanSchema.index({ user: 1, weekStart: -1 });

module.exports = mongoose.model('MealPlan', mealPlanSchema);
