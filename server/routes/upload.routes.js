const express = require('express');
const router = express.Router();
const upload = require('../config/multer');
const { protect } = require('../middleware/auth.middleware');

// Upload single image
router.post('/image', protect, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    // Handle both Cloudinary and local storage
    let url, publicId;
    
    if (req.file.path) {
      // Local storage (diskStorage)
      url = `/uploads/${req.file.filename}`;
      publicId = req.file.filename;
    } else {
      // Cloudinary storage
      url = req.file.secure_url || req.file.url;
      publicId = req.file.public_id;
    }

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        url: url,
        publicId: publicId
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Upload multiple images
router.post('/images', protect, upload.array('images', 5), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No image files provided'
      });
    }

    const images = req.files.map(file => {
      // Handle both Cloudinary and local storage
      let url, publicId;
      
      if (file.path) {
        // Local storage (diskStorage)
        url = `/uploads/${file.filename}`;
        publicId = file.filename;
      } else {
        // Cloudinary storage
        url = file.secure_url || file.url;
        publicId = file.public_id;
      }
      
      return { url, publicId };
    });

    res.json({
      success: true,
      message: 'Images uploaded successfully',
      data: { images }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
