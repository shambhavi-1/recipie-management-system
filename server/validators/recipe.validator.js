const { body } = require('express-validator');

const recipeValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 5, max: 120 }).withMessage('Title must be 5-120 characters'),
  body('category')
    .notEmpty().withMessage('Category is required'),
  body('ingredients')
    .isArray({ min: 1 }).withMessage('At least one ingredient is required'),
  body('ingredients.*.name')
    .trim()
    .notEmpty().withMessage('Ingredient name is required'),
  body('ingredients.*.quantity')
    .trim()
    .notEmpty().withMessage('Ingredient quantity is required'),
  body('description')
    .optional()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('prepTime')
    .optional()
    .isInt({ min: 0 }).withMessage('Prep time must be a positive number'),
  body('cookTime')
    .optional()
    .isInt({ min: 0 }).withMessage('Cook time must be a positive number'),
  body('servings')
    .optional()
    .isInt({ min: 1 }).withMessage('Servings must be at least 1'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty level'),
];

module.exports = { recipeValidator };
