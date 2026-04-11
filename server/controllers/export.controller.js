const ExportService = require('../services/export.service');

const exportRecipePDF = async (req, res, next) => {
  try {
    const pdf = await ExportService.generateRecipePDF(req.params.id, req.user._id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=recipe.pdf');
    return res.send(pdf);
  } catch (err) { next(err); }
};

const exportMyRecipesCSV = async (req, res, next) => {
  try {
    const csv = await ExportService.generateMyRecipesCSV(req.user._id);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=my-recipes.csv');
    return res.send(csv);
  } catch (err) { next(err); }
};

const exportBookmarksPDF = async (req, res, next) => {
  try {
    const pdf = await ExportService.generateBookmarksPDF(req.user._id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=bookmarks.pdf');
    return res.send(pdf);
  } catch (err) { next(err); }
};

module.exports = { exportRecipePDF, exportMyRecipesCSV, exportBookmarksPDF };
