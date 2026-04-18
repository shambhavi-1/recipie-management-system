const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String,
    required: true, // e.g. 'recipe.approved', 'user.suspended', 'comment.deleted'
  },
  target: {
    model: { type: String },                           // 'Recipe', 'User', 'Comment'
    id:    { type: mongoose.Schema.Types.ObjectId },
  },
  details: { type: Object }, // before/after snapshot or context
  ip:      { type: String },
  createdAt: { type: Date, default: Date.now },
});

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ admin: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
