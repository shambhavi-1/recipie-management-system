const PDFDocument = require('pdfkit');
const { Parser } = require('json2csv');
const Recipe = require('../models/Recipe.model');
const ExportLog = require('../models/ExportLog.model');

class ExportService {
  /**
   * Generate PDF for a single recipe
   */
  static async generateRecipePDF(recipeId, userId) {
    const recipe = await Recipe.findById(recipeId)
      .populate('author', 'displayName')
      .populate('category', 'name');

    if (!recipe) {
      const err = new Error('Recipe not found');
      err.statusCode = 404;
      throw err;
    }

    const doc = new PDFDocument({ margin: 50 });
    const buffers = [];
    doc.on('data', (chunk) => buffers.push(chunk));

    // Title
    doc.fontSize(28).font('Helvetica-Bold').text(recipe.title, { align: 'center' });
    doc.moveDown(0.5);

    // Meta info
    doc.fontSize(11).font('Helvetica').fillColor('#666');
    doc.text(`By ${recipe.author?.displayName || 'Unknown'} · ${recipe.category?.name || 'Uncategorized'}`, { align: 'center' });
    doc.text(`Prep: ${recipe.prepTime}min · Cook: ${recipe.cookTime}min · Servings: ${recipe.servings} · ${recipe.difficulty}`, { align: 'center' });
    doc.moveDown(1);

    // Description
    if (recipe.description) {
      doc.fontSize(12).fillColor('#333').text(recipe.description);
      doc.moveDown(1);
    }

    // Ingredients
    doc.fontSize(16).font('Helvetica-Bold').fillColor('#000').text('Ingredients');
    doc.moveDown(0.3);
    doc.fontSize(11).font('Helvetica').fillColor('#333');
    recipe.ingredients.forEach((ing) => {
      const line = `• ${ing.quantity} ${ing.unit || ''} ${ing.name}${ing.notes ? ` (${ing.notes})` : ''}`;
      doc.text(line.trim());
    });
    doc.moveDown(1);

    // Instructions
    doc.fontSize(16).font('Helvetica-Bold').fillColor('#000').text('Instructions');
    doc.moveDown(0.3);
    // Strip HTML tags from rich text
    const plainInstructions = (recipe.instructions || '').replace(/<[^>]*>/g, '\n').replace(/\n+/g, '\n').trim();
    doc.fontSize(11).font('Helvetica').fillColor('#333').text(plainInstructions);

    // Log the export (without blocking)
    ExportLog.create({ user: userId, type: 'recipe_pdf', fileName: `${recipe.slug}.pdf` }).catch(console.error);

    const pdfPromise = new Promise((resolve, reject) => {
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);
    });

    doc.end();

    return pdfPromise;
  }

  /**
   * Generate CSV of user's recipes
   */
  static async generateMyRecipesCSV(userId) {
    const recipes = await Recipe.find({ author: userId, status: { $ne: 'deleted' } })
      .populate('category', 'name')
      .lean();

    const fields = ['title', 'category.name', 'difficulty', 'prepTime', 'cookTime', 'servings', 'avgRating', 'viewCount', 'status', 'createdAt'];
    const parser = new Parser({ fields });
    const csv = parser.parse(recipes);

    await ExportLog.create({ user: userId, type: 'my_recipes_csv', fileName: 'my-recipes.csv' });

    return csv;
  }

  /**
   * Generate PDF of bookmarked recipes
   */
  static async generateBookmarksPDF(userId) {
    const User = require('../models/User.model');
    const user = await User.findById(userId).populate({
      path: 'bookmarks',
      populate: [
        { path: 'author', select: 'displayName' },
        { path: 'category', select: 'name' },
      ],
    });

    const doc = new PDFDocument({ margin: 50 });
    const buffers = [];
    doc.on('data', (chunk) => buffers.push(chunk));

    doc.fontSize(24).font('Helvetica-Bold').text('My Bookmarked Recipes', { align: 'center' });
    doc.moveDown(1);

    (user.bookmarks || []).forEach((recipe, idx) => {
      if (idx > 0) doc.addPage();
      doc.fontSize(20).font('Helvetica-Bold').text(recipe.title);
      doc.moveDown(0.3);
      doc.fontSize(10).font('Helvetica').fillColor('#666')
        .text(`${recipe.category?.name || ''} · ${recipe.difficulty} · ${recipe.prepTime + recipe.cookTime}min`);
      doc.moveDown(0.5);
      if (recipe.description) {
        doc.fontSize(11).fillColor('#333').text(recipe.description);
        doc.moveDown(0.5);
      }
      doc.fontSize(13).font('Helvetica-Bold').fillColor('#000').text('Ingredients');
      doc.fontSize(11).font('Helvetica').fillColor('#333');
      (recipe.ingredients || []).forEach(ing => {
        doc.text(`• ${ing.quantity} ${ing.unit || ''} ${ing.name}`);
      });
    });

    ExportLog.create({ user: userId, type: 'bookmarks_pdf', fileName: 'bookmarks.pdf' }).catch(console.error);

    const pdfPromise = new Promise((resolve, reject) => {
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);
    });

    doc.end();

    return pdfPromise;
  }
}

module.exports = ExportService;
