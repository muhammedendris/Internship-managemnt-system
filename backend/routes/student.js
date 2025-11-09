const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Evaluation = require('../models/Evaluation');

// @route   POST /api/student/apply
// @desc    Student applies for internship
// @access  Private (Student only)
router.post('/apply', authenticate, authorize('student'), async (req, res) => {
  try {
    const student = await User.findById(req.user.id);

    // Check if student is verified by dean
    if (!student.isVerified) {
      return res.status(403).json({
        success: false,
        message: 'You must be verified by your dean before applying'
      });
    }

    // Check if already applied
    if (student.applicationStatus !== 'not_applied') {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted an application'
      });
    }

    // Update application status to pending
    student.applicationStatus = 'pending';
    await student.save();

    res.json({
      success: true,
      message: 'Application submitted successfully',
      applicationStatus: student.applicationStatus
    });
  } catch (error) {
    console.error('Application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during application'
    });
  }
});

// @route   GET /api/student/status
// @desc    Get student application status and details
// @access  Private (Student only)
router.get('/status', authenticate, authorize('student'), async (req, res) => {
  try {
    const student = await User.findById(req.user.id)
      .select('-password')
      .populate('assignedAdvisor', 'fullName email');

    res.json({
      success: true,
      student: {
        isVerified: student.isVerified,
        applicationStatus: student.applicationStatus,
        assignedAdvisor: student.assignedAdvisor
      }
    });
  } catch (error) {
    console.error('Get status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/student/evaluation
// @desc    Get student's evaluation
// @access  Private (Student only)
router.get('/evaluation', authenticate, authorize('student'), async (req, res) => {
  try {
    const evaluation = await Evaluation.findOne({ student: req.user.id })
      .populate('advisor', 'fullName email');

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: 'No evaluation found yet'
      });
    }

    res.json({
      success: true,
      evaluation
    });
  } catch (error) {
    console.error('Get evaluation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
