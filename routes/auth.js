const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { generateToken, verifyToken, getUser } = require('../middleware/auth');

const router = express.Router();

// Register new user
router.post('/register', [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('role').isIn(['MASTER_ADMIN', 'SGRC_HEAD', 'HOD', 'COORDINATOR', 'FACULTY', 'STUDENT']).withMessage('Invalid role'),
  body('department').optional().isIn([
    'Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 
    'Chemical', 'Management', 'Agriculture', 'Interior Design', 'Architecture', 
    'Physical Sciences', 'MBBS'
  ]).withMessage('Invalid department'),
  body('rollNumber').optional().trim().isLength({ min: 5, max: 20 }).withMessage('Roll number must be 5-20 characters'),
  body('admissionYear').optional().isInt({ min: 2020, max: 2030 }).withMessage('Invalid admission year')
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

    const { username, email, password, name, role, department, rollNumber, admissionYear } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }, { rollNumber }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email, username, or roll number already exists'
      });
    }

    // Generate password for students if not provided
    let finalPassword = password;
    let generatedPassword = null;
    
    if (role === 'STUDENT' && !password) {
      // Generate a random password for students
      const randomPassword = Math.random().toString(36).slice(-8) + Math.floor(Math.random() * 1000);
      finalPassword = randomPassword;
      generatedPassword = randomPassword;
    }

    // Create new user (no password hashing)
    const user = new User({
      username,
      email,
      password: finalPassword,
      name,
      role,
      department,
      rollNumber,
      admissionYear,
      generatedPassword
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    const responseData = {
      user: user.toJSON(),
      token
    };

    // Include generated password for students
    if (role === 'STUDENT' && generatedPassword) {
      responseData.generatedPassword = generatedPassword;
    }

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: responseData
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
});

// Login user
router.post('/login', [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required')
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

    const { username, password } = req.body;

    // Find user by username, email, or roll number
    const user = await User.findOne({
      $or: [
        { username }, 
        { email: username },
        { rollNumber: username }
      ]
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password (plain text comparison for all users)
    const isPasswordValid = password === user.password;
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
});

// Get current user
router.get('/me', verifyToken, getUser, (req, res) => {
  res.json({
    success: true,
    data: {
      user: req.user
    }
  });
});

// Logout (client-side token removal)
router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful'
  });
});

module.exports = router;
