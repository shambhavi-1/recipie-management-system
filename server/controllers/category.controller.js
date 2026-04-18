const Category = require('../models/Category.model');
const Recipe = require('../models/Recipe.model');
const { success, created } = require('../utils/apiResponse');

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ order: 1 }).lean();

    // Add recipe count
    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const recipeCount = await Recipe.countDocuments({ category: cat._id, status: 'published' });
        return { ...cat, recipeCount };
      })
    );

    return success(res, { data: { categories: categoriesWithCount } });
  } catch (err) { next(err); }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, icon, color, order } = req.body;
    const category = await Category.create({ name, icon, color, order });
    return created(res, { data: { category }, message: 'Category created' });
  } catch (err) { next(err); }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name, icon, color, order, isActive } = req.body;
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, icon, color, order, isActive },
      { new: true, runValidators: true }
    );
    if (!category) {
      return res.status(404).json({ success: false, error: { message: 'Category not found' } });
    }
    return success(res, { data: { category }, message: 'Category updated' });
  } catch (err) { next(err); }
};

const deleteCategory = async (req, res, next) => {
  try {
    const recipeCount = await Recipe.countDocuments({ category: req.params.id });
    if (recipeCount > 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'CATEGORY_IN_USE', message: `Cannot delete: ${recipeCount} recipes use this category` },
      });
    }
    await Category.findByIdAndDelete(req.params.id);
    return success(res, { message: 'Category deleted' });
  } catch (err) { next(err); }
};

const reorderCategories = async (req, res, next) => {
  try {
    const { orderings } = req.body; // [{ id, order }, ...]
    if (!Array.isArray(orderings)) return res.status(400).json({ success: false, error: { message: 'Orderings array required' } });

    await Promise.all(orderings.map(item => 
      Category.findByIdAndUpdate(item.id, { order: item.order })
    ));

    return success(res, { message: 'Categories reordered' });
  } catch (err) { next(err); }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory, reorderCategories };
