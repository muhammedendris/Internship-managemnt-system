const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Evaluation = require('../models/Evaluation');

// @route   GET /api/advisor/students
// @desc    Get all assigned students
// @access  Private (Advisor only)
router.get('/students', authenticate, authorize('advisor'), async (req, res) => {
  try {
    const students = await User.find({
      role: 'student',
      assignedAdvisor: req.user.id
    }).select('-password');

    res.json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/advisor/evaluate/:studentId
// @desc    Submit evaluation for a student
// @access  Private (Advisor only)
router.post('/evaluate/:studentId', [
  authenticate,
  authorize('advisor'),
  body('grade').notEmpty().withMessage('Grade is required'),
  body('comments').notEmpty().withMessage('Comments are required'),
  body('technicalSkills').isNumeric().withMessage('Technical skills score is required'),
  body('communication').isNumeric().withMessage('Communication score is required'),
  body('teamwork').isNumeric().withMessage('Teamwork score is required'),
  body('problemSolving').isNumeric().withMessage('Problem solving score is required'),
  body('overallPerformance').isNumeric().withMessage('Overall performance score is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { grade, comments, technicalSkills, communication, teamwork, problemSolving, overallPerformance } = req.body;

    // Check if student exists and is assigned to this advisor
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

    // Check if evaluation already exists
    let evaluation = await Evaluation.findOne({ student: req.params.studentId });

    if (evaluation) {
      // Update existing evaluation
      evaluation.grade = grade;
      evaluation.comments = comments;
      evaluation.technicalSkills = technicalSkills;
      evaluation.communication = communication;
      evaluation.teamwork = teamwork;
      evaluation.problemSolving = problemSolving;
      evaluation.overallPerformance = overallPerformance;
      evaluation.submittedAt = Date.now();
    } else {
      // Create new evaluation
      evaluation = new Evaluation({
        student: req.params.studentId,
        advisor: req.user.id,
        grade,
        comments,
        technicalSkills,
        communication,
        teamwork,
        problemSolving,
        overallPerformance
      });
    }

    await evaluation.save();

    res.json({
      success: true,
      message: 'Evaluation submitted successfully',
      evaluation
    });
  } catch (error) {
    console.error('Evaluate student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/advisor/evaluation/:studentId
// @desc    Get evaluation for a specific student
// @access  Private (Advisor only)
router.get('/evaluation/:studentId', authenticate, authorize('advisor'), async (req, res) => {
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

    const evaluation = await Evaluation.findOne({ student: req.params.studentId })
      .populate('student', 'fullName email university department');

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: 'No evaluation found for this student'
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

// @route   GET /api/advisor/evaluations
// @desc    Get all evaluations submitted by this advisor
// @access  Private (Advisor only)
router.get('/evaluations', authenticate, authorize('advisor'), async (req, res) => {
  try {
    const evaluations = await Evaluation.find({ advisor: req.user.id })
      .populate('student', 'fullName email university department');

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

module.exports = router;
