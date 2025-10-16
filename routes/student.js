const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Grievance = require('../models/Grievance');
const { verifyToken, getUser, requireRole } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all routes
router.use(verifyToken, getUser);

// Submit new grievance
router.post('/grievance', requireRole('STUDENT'), [
  body('category').isIn(['Academic', 'Administrative', 'Infrastructure', 'Hostel', 'Library', 'Examination', 'Other']).withMessage('Invalid category'),
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('description').trim().isLength({ min: 20, max: 2000 }).withMessage('Description must be 20-2000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { category, title, description } = req.body;

    const grievance = new Grievance({
      student: req.user._id,
      category,
      title,
      description,
      isAnonymous: false
    });

    await grievance.save();

    // Add to workflow history
    grievance.workflowHistory.push({
      action: 'Submitted',
      performedBy: req.user._id,
      performedAt: new Date(),
      remarks: 'Grievance submitted by student.'
    });
    await grievance.save();

    res.status(201).json({
      success: true,
      message: 'Grievance submitted successfully',
      data: {
        grievanceId: grievance._id,
        complaintId: grievance.complaintId
      }
    });
  } catch (error) {
    console.error('Submit grievance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit grievance',
      error: error.message
    });
  }
});

// Get student's own grievances
router.get('/grievances', requireRole('STUDENT'), async (req, res) => {
  try {
    const grievances = await Grievance.find({ student: req.user._id })
      .populate('assignedTo', 'name role department')
      .populate('assignedBy', 'name role')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { grievances }
    });
  } catch (error) {
    console.error('Get student grievances error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch grievances',
      error: error.message
    });
  }
});

// Create new grievance
router.post('/grievances', requireRole('STUDENT'), [
  body('category').isIn(['Academic', 'Administrative', 'Infrastructure', 'Hostel', 'Library', 'Examination', 'Other']).withMessage('Invalid category'),
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('description').trim().isLength({ min: 20, max: 2000 }).withMessage('Description must be 20-2000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { category, title, description } = req.body;

    const grievance = new Grievance({
      student: req.user._id,
      category,
      title,
      description
    });

    await grievance.save();

    // Add to workflow history
    grievance.workflowHistory.push({
      action: 'Submitted',
      performedBy: req.user._id,
      comment: 'Grievance submitted by student'
    });

    await grievance.save();

    // Populate and return
    await grievance.populate('student', 'name rollNumber department');

    res.status(201).json({
      success: true,
      message: 'Grievance submitted successfully',
      data: { grievance }
    });

  } catch (error) {
    console.error('Create grievance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create grievance',
      error: error.message
    });
  }
});

// Submit feedback for resolved grievance
router.post('/grievances/:id/feedback', requireRole('STUDENT'), [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
  body('comment').optional().trim().isLength({ max: 500 }).withMessage('Comment too long'),
  body('isAnonymous').optional().isBoolean().withMessage('isAnonymous must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { rating, comment, isAnonymous = true } = req.body;
    const grievanceId = req.params.id;

    const grievance = await Grievance.findOne({
      _id: grievanceId,
      student: req.user._id,
      status: 'Resolved'
    });

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Resolved grievance not found'
      });
    }

    if (grievance.feedback.submittedAt) {
      return res.status(400).json({
        success: false,
        message: 'Feedback already submitted for this grievance'
      });
    }

    // Update feedback
    grievance.feedback = {
      rating,
      comment,
      submittedAt: new Date(),
      isAnonymous
    };

    await grievance.save();

    res.json({
      success: true,
      message: 'Feedback submitted successfully'
    });

  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit feedback',
      error: error.message
    });
  }
});

// Update student profile
router.patch('/profile', requireRole('STUDENT'), [
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (email) {
      // Check if email is already taken
      const existingUser = await User.findOne({ email, _id: { $ne: req.user._id } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use'
        });
      }
      updates.email = email;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
});

// Change password
router.patch('/password', requireRole('STUDENT'), [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Get user with password
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: error.message
    });
  }
});

module.exports = router;
