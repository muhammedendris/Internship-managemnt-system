const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  advisor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  grade: {
    type: String,
    required: true,
    trim: true
  },
  comments: {
    type: String,
    required: true,
    trim: true
  },
  technicalSkills: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  communication: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  teamwork: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  problemSolving: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  overallPerformance: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Ensure one evaluation per student
evaluationSchema.index({ student: 1 }, { unique: true });

module.exports = mongoose.model('Evaluation', evaluationSchema);
