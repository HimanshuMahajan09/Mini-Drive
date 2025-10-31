const express = require('express');
const router = express.Router();
const fs = require('fs');
const {
  getFiles,
  uploadFile,
  deleteFile,
  downloadFile,
} = require('../controllers/filesController');
const auth = require('../middleware/auth');
const multer = require('multer');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    // Create directory if it doesn't exist
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const fileFilter = (req, file, cb) => {
  // Accept all file types
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
});

// Error handling middleware for multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File is too large. Maximum size is 100MB',
      });
    }
    return res.status(400).json({
      success: false,
      error: err.message,
    });
  }
  next(err);
};

router.route('/').get(auth, getFiles).post(auth, upload.single('file'), handleMulterError, uploadFile);

// Keep metadata route and also expose a /download path for direct downloads
router.route('/:id')
  .delete(auth, deleteFile)
  .get(auth, downloadFile);

// explicit download endpoint matching frontend expectations
router.get('/:id/download', auth, downloadFile);

module.exports = router;
