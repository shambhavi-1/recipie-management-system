/**
 * Mocked Nutritionix Service
 *
 * Automatically calculates "nutritional facts" based on ingredient strings.
 * In production, this would call https://trackapi.nutritionix.com/v2/natural/nutrients
 */

const calculateNutrition = async (ingredients) => {
  // ingredients is an array of objects { name, quantity, unit, ... }
  if (!ingredients || !Array.isArray(ingredients)) return null;

  // For mocking, we'll generate semi-plausible numbers based on the number of ingredients
  const count = ingredients.length;

  return {
    perServing: {
      calories:     Math.floor(count * (150 + Math.random() * 100)),
      fat:          Math.floor(count * (5 + Math.random() * 5)),
      saturatedFat: Math.floor(count * (1 + Math.random() * 2)),
      carbs:        Math.floor(count * (20 + Math.random() * 15)),
      fibre:        Math.floor(count * (2 + Math.random() * 2)),
      sugars:       Math.floor(count * (4 + Math.random() * 3)),
      protein:      Math.floor(count * (8 + Math.random() * 6)),
      sodium:       Math.floor(count * (100 + Math.random() * 100)),
    },
    isOverridden: false,
    source:       'nutritionix',
    updatedAt:    new Date(),
  };
};

module.exports = { calculateNutrition };
