const mongoose = require('mongoose');
const crypto = require('crypto');

const collectionSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Collection name is required'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
      trim: true,
    },
    description: {
      type: String,
      maxlength: [300, 'Description cannot exceed 300 characters'],
      default: '',
    },
    visibility: {
      type: String,
      enum: ['private', 'public'],
      default: 'private',
    },
    recipes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recipe',
      },
    ],
    // Sparse unique token for shareable link (only set when shared)
    shareToken: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  { timestamps: true }
);

collectionSchema.index({ owner: 1 });

// Generate a share token on demand
collectionSchema.methods.generateShareToken = function () {
  this.shareToken = crypto.randomBytes(20).toString('hex');
  this.visibility = 'public';
  return this;
};

module.exports = mongoose.model('Collection', collectionSchema);
