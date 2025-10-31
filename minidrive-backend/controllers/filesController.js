const File = require('../models/File');
const fs = require('fs');

// @desc    Get all files
// @route   GET /api/files
// @access  Private
exports.getFiles = async (req, res, next) => {
  try {
    const files = await File.find({ userId: req.user.id }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: files.length,
      data: files,
    });
  } catch (err) {
    console.error('Error fetching files:', err);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

// @desc    Upload a file
// @route   POST /api/files
// @access  Private
exports.uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded',
      });
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain', 'application/zip'];
    
    const { originalname, path, size, mimetype } = req.file;
    
    if (!allowedTypes.includes(mimetype)) {
      // Delete the uploaded file if type is not allowed
      fs.unlinkSync(path);
      return res.status(400).json({
        success: false,
        error: 'File type not allowed',
      });
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (size > maxSize) {
      fs.unlinkSync(path);
      return res.status(400).json({
        success: false,
        error: 'File size exceeds 10MB limit',
      });
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = './uploads';
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const newFile = await File.create({
      name: originalname,
      path,
      size,
      type: mimetype,
      userId: req.user.id,
      status: 'Private',
    });

    return res.status(201).json({
      success: true,
      data: newFile,
    });
  } catch (err) {
    console.error('File upload error:', err);
    if (req.file && req.file.path) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(500).json({
      success: false,
      error: err.message || 'Server Error',
    });
  }
};

// @desc    Delete a file
// @route   DELETE /api/files/:id
// @access  Private
exports.deleteFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, userId: req.user.id });

    if (!file) {
      return res.status(404).json({
        success: false,
        error: 'File not found or unauthorized',
      });
    }

    try {
      await fs.promises.unlink(file.path);
      await File.deleteOne({ _id: file._id });

      return res.status(200).json({
        success: true,
        data: {},
      });
    } catch (err) {
      console.error('Error deleting file:', err);
      return res.status(500).json({
        success: false,
        error: 'Error deleting file',
      });
    }
  } catch (err) {
    console.error('Error in delete operation:', err);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

// @desc    Download a file
// @route   GET /api/files/:id
// @access  Public
exports.downloadFile = async (req, res, next) => {
  try {
    // try to find file by id
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        error: 'File not found',
      });
    }

    // Allow download if user owns the file or the file is shared
    const requesterId = req.user && req.user.id;
    const ownerId = file.userId ? file.userId.toString() : null;

    if (ownerId !== requesterId && file.status !== 'Shared') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to download this file',
      });
    }

    // send the file
    return res.download(file.path, file.name, (err) => {
      if (err) {
        console.error('Error sending file:', err);
        // fallback to 500
        if (!res.headersSent) {
          res.status(500).json({ success: false, error: 'Error sending file' });
        }
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};