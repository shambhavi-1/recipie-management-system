/**
 * Produces a human-readable summary of what changed between
 * an existing recipe document and the incoming update payload.
 *
 * @param {Object} existing - The current Mongoose recipe document (toObject)
 * @param {Object} updates  - The partial update object from the controller
 * @returns {string}         e.g. "Updated: title, ingredients, instructions"
 */
const diffSummary = (existing, updates) => {
  const SIGNIFICANT_FIELDS = [
    'title', 'description', 'ingredients', 'instructions',
    'prepTime', 'cookTime', 'servings', 'difficulty',
    'category', 'tags', 'dietary', 'image',
  ];

  const changed = [];

  for (const field of SIGNIFICANT_FIELDS) {
    if (!(field in updates)) continue;

    const oldVal = JSON.stringify(existing[field] ?? null);
    const newVal = JSON.stringify(updates[field] ?? null);

    if (oldVal !== newVal) {
      changed.push(field);
    }
  }

  if (changed.length === 0) return 'Minor update';
  return `Updated: ${changed.join(', ')}`;
};

module.exports = diffSummary;
