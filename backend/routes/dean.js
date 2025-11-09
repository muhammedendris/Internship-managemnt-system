const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Evaluation = require('../models/Evaluation');

// @route   GET /api/dean/pending-students
// @desc    Get all pending students from dean's university
// @access  Private (Dean only)
router.get('/pending-students', authenticate, authorize('dean'), async (req, res) => {
  try {
    const dean = await User.findById(req.user.id);

    // Find all students from same university who are not verified
    const pendingStudents = await User.find({
      role: 'student',
      university: dean.university,
      isVerified: false
    }).select('-password');

    res.json({
      success: true,
      count: pendingStudents.length,
      students: pendingStudents
    });
  } catch (error) {
    console.error('Get pending students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/dean/verify/:studentId
// @desc    Verify a student
// @access  Private (Dean only)
router.put('/verify/:studentId', authenticate, authorize('dean'), async (req, res) => {
  try {
    const dean = await User.findById(req.user.id);
    const student = await User.findById(req.params.studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Check if student is from same university
    if (student.university !== dean.university) {
      return res.status(403).json({
        success: false,
        message: 'You can only verify students from your university'
      });
    }

    // Check if already verified
    if (student.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Student is already verified'
      });
    }

    // Verify student
    student.isVerified = true;
    await student.save();

    res.json({
      success: true,
      message: 'Student verified successfully',
      student: {
        id: student._id,
        fullName: student.fullName,
        email: student.email,
        isVerified: student.isVerified
      }
    });
  } catch (error) {
    console.error('Verify student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/dean/reject/:studentId
// @desc    Reject a student verification
// @access  Private (Dean only)
router.put('/reject/:studentId', authenticate, authorize('dean'), async (req, res) => {
  try {
    const dean = await User.findById(req.user.id);
    const student = await User.findById(req.params.studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Check if student is from same university
    if (student.university !== dean.university) {
      return res.status(403).json({
        success: false,
        message: 'You can only manage students from your university'
      });
    }

    // Delete the student account
    await User.findByIdAndDelete(req.params.studentId);

    res.json({
      success: true,
      message: 'Student verification rejected and account removed'
    });
  } catch (error) {
    console.error('Reject student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/dean/evaluations
// @desc    Get all evaluations for students from dean's university
// @access  Private (Dean only)
router.get('/evaluations', authenticate, authorize('dean'), async (req, res) => {
  try {
    const dean = await User.findById(req.user.id);

    // Find all students from dean's university
    const students = await User.find({
      role: 'student',
      university: dean.university
    }).select('_id');

    const studentIds = students.map(s => s._id);

    // Find all evaluations for these students
    const evaluations = await Evaluation.find({
      student: { $in: studentIds }
    })
      .populate('student', 'fullName email department')
      .populate('advisor', 'fullName email');

    res.json({
      success: true,
      count: evaluations.length,
      evaluations
    });
  } catch (error) {
    console.error('Get evaluations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/dean/verified-students
// @desc    Get all verified students from dean's university
// @access  Private (Dean only)
router.get('/verified-students', authenticate, authorize('dean'), async (req, res) => {
  try {
    const dean = await User.findById(req.user.id);

    const verifiedStudents = await User.find({
      role: 'student',
      university: dean.university,
      isVerified: true
    })
      .select('-password')
      .populate('assignedAdvisor', 'fullName email');

    res.json({
      success: true,
      count: verifiedStudents.length,
      students: verifiedStudents
    });
  } catch (error) {
    console.error('Get verified students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
