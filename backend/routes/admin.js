const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

// @route   POST /api/admin/create-dean
// @desc    Create a dean account
// @access  Private (Company Admin only)
router.post('/create-dean', [
  authenticate,
  authorize('company-admin'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('university').notEmpty().withMessage('University is required'),
  body('department').notEmpty().withMessage('Department is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { email, password, fullName, university, department } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create new dean
    const dean = new User({
      email,
      password,
      fullName,
      university,
      department,
      role: 'dean'
    });

    await dean.save();

    res.status(201).json({
      success: true,
      message: 'Dean account created successfully',
      dean: {
        id: dean._id,
        email: dean.email,
        fullName: dean.fullName,
        university: dean.university,
        department: dean.department,
        role: dean.role
      }
    });
  } catch (error) {
    console.error('Create dean error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/admin/create-advisor
// @desc    Create an advisor account
// @access  Private (Company Admin only)
router.post('/create-advisor', [
  authenticate,
  authorize('company-admin'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('fullName').notEmpty().withMessage('Full name is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { email, password, fullName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create new advisor
    const advisor = new User({
      email,
      password,
      fullName,
      role: 'advisor'
    });

    await advisor.save();

    res.status(201).json({
      success: true,
      message: 'Advisor account created successfully',
      advisor: {
        id: advisor._id,
        email: advisor.email,
        fullName: advisor.fullName,
        role: advisor.role
      }
    });
  } catch (error) {
    console.error('Create advisor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/applications
// @desc    Get all pending applications
// @access  Private (Company Admin only)
router.get('/applications', authenticate, authorize('company-admin'), async (req, res) => {
  try {
    const applications = await User.find({
      role: 'student',
      isVerified: true,
      applicationStatus: 'pending'
    }).select('-password');

    res.json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/all-applications
// @desc    Get all applications (all statuses)
// @access  Private (Company Admin only)
router.get('/all-applications', authenticate, authorize('company-admin'), async (req, res) => {
  try {
    const applications = await User.find({
      role: 'student',
      applicationStatus: { $in: ['pending', 'accepted', 'rejected'] }
    })
      .select('-password')
      .populate('assignedAdvisor', 'fullName email');

    res.json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    console.error('Get all applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/accept/:studentId
// @desc    Accept a student application
// @access  Private (Company Admin only)
router.put('/accept/:studentId', authenticate, authorize('company-admin'), async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    if (student.applicationStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending applications can be accepted'
      });
    }

    student.applicationStatus = 'accepted';
    await student.save();

    res.json({
      success: true,
      message: 'Application accepted successfully',
      student: {
        id: student._id,
        fullName: student.fullName,
        applicationStatus: student.applicationStatus
      }
    });
  } catch (error) {
    console.error('Accept application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/reject/:studentId
// @desc    Reject a student application
// @access  Private (Company Admin only)
router.put('/reject/:studentId', authenticate, authorize('company-admin'), async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    if (student.applicationStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending applications can be rejected'
      });
    }

    student.applicationStatus = 'rejected';
    await student.save();

    res.json({
      success: true,
      message: 'Application rejected',
      student: {
        id: student._id,
        fullName: student.fullName,
        applicationStatus: student.applicationStatus
      }
    });
  } catch (error) {
    console.error('Reject application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/assign-advisor/:studentId
// @desc    Assign an advisor to a student
// @access  Private (Company Admin only)
router.put('/assign-advisor/:studentId', [
  authenticate,
  authorize('company-admin'),
  body('advisorId').notEmpty().withMessage('Advisor ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { advisorId } = req.body;

    const student = await User.findById(req.params.studentId);
    const advisor = await User.findById(advisorId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    if (!advisor || advisor.role !== 'advisor') {
      return res.status(404).json({
        success: false,
        message: 'Advisor not found'
      });
    }

    if (student.applicationStatus !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Can only assign advisor to accepted students'
      });
    }

    student.assignedAdvisor = advisorId;
    await student.save();

    res.json({
      success: true,
      message: 'Advisor assigned successfully',
      student: {
        id: student._id,
        fullName: student.fullName,
        assignedAdvisor: {
          id: advisor._id,
          fullName: advisor.fullName,
          email: advisor.email
        }
      }
    });
  } catch (error) {
    console.error('Assign advisor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/advisors
// @desc    Get all advisors
// @access  Private (Company Admin only)
router.get('/advisors', authenticate, authorize('company-admin'), async (req, res) => {
  try {
    const advisors = await User.find({ role: 'advisor' }).select('-password');

    res.json({
      success: true,
      count: advisors.length,
      advisors
    });
  } catch (error) {
    console.error('Get advisors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/deans
// @desc    Get all deans
// @access  Private (Company Admin only)
router.get('/deans', authenticate, authorize('company-admin'), async (req, res) => {
  try {
    const deans = await User.find({ role: 'dean' }).select('-password');

    res.json({
      success: true,
      count: deans.length,
      deans
    });
  } catch (error) {
    console.error('Get deans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
