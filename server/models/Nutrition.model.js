const mongoose = require('mongoose');

const nutritionSchema = new mongoose.Schema({
  recipe: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe',
    required: true,
    unique: true,
  },
  perServing: {
    calories:     { type: Number, default: 0 },
    fat:          { type: Number, default: 0 },
    saturatedFat: { type: Number, default: 0 },
    carbs:        { type: Number, default: 0 },
    fibre:        { type: Number, default: 0 },
    sugars:       { type: Number, default: 0 },
    protein:      { type: Number, default: 0 },
    sodium:       { type: Number, default: 0 },
  },
  isOverridden: { type: Boolean, default: false }, // true = manually set by author
  source:       { type: String, default: 'manual' }, // 'nutritionix' | 'manual'
  updatedAt:    { type: Date, default: Date.now },
});

module.exports = mongoose.model('Nutrition', nutritionSchema);
