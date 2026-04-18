const mongoose = require('mongoose');

const recipeVersionSchema = new mongoose.Schema({
  recipe:        { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe', required: true },
  version:       { type: Number, required: true },
  snapshot:      { type: Object, required: true }, // full recipe JSON at save time
  savedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  changeSummary: { type: String, default: '' },
  createdAt:     { type: Date, default: Date.now },
});

// Latest versions first; fast lookup by recipe
recipeVersionSchema.index({ recipe: 1, version: -1 });

module.exports = mongoose.model('RecipeVersion', recipeVersionSchema);
