const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const Chat = require('../models/Chat');
const User = require('../models/User');

// @route   POST /api/chat/send
// @desc    Send a chat message
// @access  Private
router.post('/send', [
  authenticate,
  body('receiverId').notEmpty().withMessage('Receiver ID is required'),
  body('message').notEmpty().withMessage('Message cannot be empty')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { receiverId, message } = req.body;

    // Verify receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found'
      });
    }

    // Verify the chat relationship is valid
    // Students can only chat with their assigned advisor
    // Advisors can only chat with their assigned students
    const sender = await User.findById(req.user.id);

    if (sender.role === 'student') {
      if (!sender.assignedAdvisor || sender.assignedAdvisor.toString() !== receiverId) {
        return res.status(403).json({
          success: false,
          message: 'You can only chat with your assigned advisor'
        });
      }
    } else if (sender.role === 'advisor') {
      const student = await User.findOne({
        _id: receiverId,
        assignedAdvisor: req.user.id
      });

      if (!student) {
        return res.status(403).json({
          success: false,
          message: 'You can only chat with your assigned students'
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: 'Only students and advisors can use chat'
      });
    }

    // Create chat message
    const chat = new Chat({
      sender: req.user.id,
      receiver: receiverId,
      message
    });

    await chat.save();

    const populatedChat = await Chat.findById(chat._id)
      .populate('sender', 'fullName email role')
      .populate('receiver', 'fullName email role');

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      chat: populatedChat
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/chat/conversation/:userId
// @desc    Get conversation between current user and another user
// @access  Private
router.get('/conversation/:userId', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;

    // Get all messages between the two users
    const messages = await Chat.find({
      $or: [
        { sender: req.user.id, receiver: userId },
        { sender: userId, receiver: req.user.id }
      ]
    })
      .populate('sender', 'fullName email role')
      .populate('receiver', 'fullName email role')
      .sort({ timestamp: 1 });

    // Mark messages as read
    await Chat.updateMany(
      { sender: userId, receiver: req.user.id, isRead: false },
      { isRead: true }
    );

    res.json({
      success: true,
      count: messages.length,
      messages
    });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/chat/conversations
// @desc    Get all conversations for current user
// @access  Private
router.get('/conversations', authenticate, async (req, res) => {
  try {
    // Get all unique users this user has chatted with
    const chats = await Chat.find({
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id }
      ]
    })
      .populate('sender', 'fullName email role')
      .populate('receiver', 'fullName email role')
      .sort({ timestamp: -1 });

    // Extract unique conversations with last message
    const conversationsMap = new Map();

    chats.forEach(chat => {
      const otherUserId = chat.sender._id.toString() === req.user.id.toString()
        ? chat.receiver._id.toString()
        : chat.sender._id.toString();

      if (!conversationsMap.has(otherUserId)) {
        const otherUser = chat.sender._id.toString() === req.user.id.toString()
          ? chat.receiver
          : chat.sender;

        conversationsMap.set(otherUserId, {
          user: otherUser,
          lastMessage: chat.message,
          timestamp: chat.timestamp,
          isRead: chat.isRead || chat.sender._id.toString() === req.user.id.toString()
        });
      }
    });

    const conversations = Array.from(conversationsMap.values());

    res.json({
      success: true,
      count: conversations.length,
      conversations
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/chat/unread-count
// @desc    Get count of unread messages
// @access  Private
router.get('/unread-count', authenticate, async (req, res) => {
  try {
    const count = await Chat.countDocuments({
      receiver: req.user.id,
      isRead: false
    });

    res.json({
      success: true,
      unreadCount: count
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
