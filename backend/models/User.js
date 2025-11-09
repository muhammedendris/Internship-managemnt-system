const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Auth Fields
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },

  // Role Field (Enum)
  role: {
    type: String,
    enum: ['student', 'dean', 'company-admin', 'advisor'],
    required: true
  },

  // Profile Fields
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  university: {
    type: String,
    trim: true,
    required: function() {
      return this.role === 'student' || this.role === 'dean';
    }
  },
  department: {
    type: String,
    trim: true,
    required: function() {
      return this.role === 'student' || this.role === 'dean';
    }
  },

  // Student-Specific Fields
  isVerified: {
    type: Boolean,
    default: false
  },
  applicationStatus: {
    type: String,
    enum: ['not_applied', 'pending', 'accepted', 'rejected'],
    default: 'not_applied'
  },
  assignedAdvisor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  // Timestamp
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
