const mongoose = require('mongoose');

const exportLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['recipe_pdf', 'my_recipes_csv', 'bookmarks_pdf', 'admin_report'],
      required: true,
    },
    fileName: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

exportLogSchema.index({ user: 1 });
exportLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ExportLog', exportLogSchema);
