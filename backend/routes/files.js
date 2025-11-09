const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const File = require('../models/File');
const User = require('../models/User');
const path = require('path');
const fs = require('fs');

// @route   POST /api/files/upload
// @desc    Upload a file (Student only)
// @access  Private
router.post('/upload', authenticate, authorize('student'), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    // Check if student has an assigned advisor
    const student = await User.findById(req.user.id);
    if (!student.assignedAdvisor) {
      // Delete uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(403).json({
        success: false,
        message: 'You must have an assigned advisor before uploading files'
      });
    }

    // Create file record
    const file = new File({
      student: req.user.id,
      advisor: student.assignedAdvisor,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      description: req.body.description || ''
    });

    await file.save();

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      file
    });
  } catch (error) {
    console.error('Upload file error:', error);
    // Delete uploaded file if database operation fails
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: 'Server error during file upload'
    });
  }
});

// @route   GET /api/files/my-files
// @desc    Get all files uploaded by student
// @access  Private (Student only)
router.get('/my-files', authenticate, authorize('student'), async (req, res) => {
  try {
    const files = await File.find({ student: req.user.id })
      .populate('advisor', 'fullName email')
      .sort({ uploadedAt: -1 });

    res.json({
      success: true,
      count: files.length,
      files
    });
  } catch (error) {
    console.error('Get my files error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/files/student/:studentId
// @desc    Get all files from a specific student (Advisor only)
// @access  Private (Advisor only)
router.get('/student/:studentId', authenticate, authorize('advisor'), async (req, res) => {
  try {
    // Verify student is assigned to this advisor
    const student = await User.findOne({
      _id: req.params.studentId,
      assignedAdvisor: req.user.id
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found or not assigned to you'
      });
    }

    const files = await File.find({ student: req.params.studentId })
      .populate('student', 'fullName email university department')
      .sort({ uploadedAt: -1 });

    res.json({
      success: true,
      count: files.length,
      files
    });
  } catch (error) {
    console.error('Get student files error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/files/all-files
// @desc    Get all files from all assigned students (Advisor only)
// @access  Private (Advisor only)
router.get('/all-files', authenticate, authorize('advisor'), async (req, res) => {
  try {
    const files = await File.find({ advisor: req.user.id })
      .populate('student', 'fullName email university department')
      .sort({ uploadedAt: -1 });

    res.json({
      success: true,
      count: files.length,
      files
    });
  } catch (error) {
    console.error('Get all files error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/files/download/:fileId
// @desc    Download a file
// @access  Private
router.get('/download/:fileId', authenticate, async (req, res) => {
  try {
    const file = await File.findById(req.params.fileId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Check authorization
    const isStudent = req.user.id.toString() === file.student.toString();
    const isAdvisor = req.user.id.toString() === file.advisor.toString();

    if (!isStudent && !isAdvisor) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to download this file'
      });
    }

    // Check if file exists
    if (!fs.existsSync(file.filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }

    // Send file
    res.download(file.filePath, file.originalName);
  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/files/:fileId
// @desc    Delete a file (Student only - their own files)
// @access  Private
router.delete('/:fileId', authenticate, authorize('student'), async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.fileId,
      student: req.user.id
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Delete file from filesystem
    if (fs.existsSync(file.filePath)) {
      fs.unlinkSync(file.filePath);
    }

    // Delete from database
    await File.findByIdAndDelete(req.params.fileId);

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
