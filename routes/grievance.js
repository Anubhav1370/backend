const express = require('express');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');
const Grievance = require('../models/Grievance');
const { verifyToken, getUser, canAccessGrievance } = require('../middleware/auth');

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images, PDFs, and documents are allowed'));
    }
  }
});

const router = express.Router();

// Public routes (no authentication required)
// Submit anonymous grievance
router.post('/public/submit', upload.single('attachment'), [
  body('category').isIn(['Academic', 'Administrative', 'Infrastructure', 'Hostel', 'Library', 'Examination', 'Other']).withMessage('Invalid category'),
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('description').trim().isLength({ min: 20, max: 2000 }).withMessage('Description must be 20-2000 characters'),
  body('contactEmail').optional({ checkFalsy: true }).isEmail().normalizeEmail().withMessage('Please provide a valid email address')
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

    const { category, title, description, contactEmail } = req.body;
    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : null;

    // Create anonymous grievance
    const grievance = new Grievance({
      category,
      title,
      description,
      attachmentUrl,
      isAnonymous: true,
      contactEmail
    });
    
    console.log('Creating anonymous grievance:', {
      category,
      title,
      description,
      isAnonymous: true,
      contactEmail
    });

    await grievance.save();

    // Add to workflow history
    grievance.workflowHistory.push({
      action: 'Submitted',
      performedBy: null,
      performedAt: new Date(),
      remarks: 'Grievance submitted anonymously.'
    });
    await grievance.save();

    res.status(201).json({
      success: true,
      message: 'Anonymous grievance submitted successfully',
      data: {
        complaintId: grievance.complaintId
      }
    });

  } catch (error) {
    console.error('Anonymous grievance submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit anonymous grievance',
      error: error.message
    });
  }
});

// Track grievance by complaint ID (public route)
router.get('/public/track/:complaintId', async (req, res) => {
  try {
    const { complaintId } = req.params;
    
    const grievance = await Grievance.findOne({ 
      complaintId: complaintId.toUpperCase()
    }).populate('student', 'name rollNumber department')
      .populate('assignedTo', 'name role department')
      .populate('assignedBy', 'name role')
      .select('complaintId category title description status createdAt resolvedAt workflowHistory assignedTo assignedBy student');

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found with this complaint number'
      });
    }

    res.json({
      success: true,
      data: { grievance }
    });

  } catch (error) {
    console.error('Track grievance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to track grievance',
      error: error.message
    });
  }
});

// Apply authentication to all other routes
router.use(verifyToken, getUser);

// Get specific grievance
router.get('/:id', canAccessGrievance, async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id)
      .populate('student', 'name rollNumber department')
      .populate('assignedTo', 'name role department')
      .populate('assignedBy', 'name role')
      .populate('workflowHistory.performedBy', 'name role');

    res.json({
      success: true,
      data: { grievance }
    });
  } catch (error) {
    console.error('Get grievance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch grievance',
      error: error.message
    });
  }
});

// Add comment to grievance
router.post('/:id/comments', [
  body('text').trim().isLength({ min: 1, max: 1000 }).withMessage('Comment must be 1-1000 characters')
], canAccessGrievance, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { text } = req.body;
    const grievance = req.grievance;

    // Add comment
    grievance.comments.push({
      author: req.user.name,
      text
    });

    await grievance.save();

    res.json({
      success: true,
      message: 'Comment added successfully'
    });

  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add comment',
      error: error.message
    });
  }
});

// Get public grievances (for anonymous submission)
router.get('/public/recent', async (req, res) => {
  try {
    // Get recent resolved grievances for public display (without sensitive info)
    const grievances = await Grievance.find({ status: 'Resolved' })
      .select('complaintId category title status resolvedAt feedback')
      .sort({ resolvedAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: { grievances }
    });
  } catch (error) {
    console.error('Get public grievances error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch public grievances',
      error: error.message
    });
  }
});

// Forward grievance to SGRC Head (HOD only)
router.post('/:id/forward', canAccessGrievance, [
  body('comment').trim().isLength({ min: 10, max: 500 }).withMessage('Comment must be 10-500 characters and is required')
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

    // Only HOD can forward grievances
    if (req.user.role !== 'HOD') {
      return res.status(403).json({
        success: false,
        message: 'Only HOD can forward grievances to SGRC Head'
      });
    }

    const { comment } = req.body;
    const grievance = req.grievance;

    // Update grievance status to pending reassignment
    grievance.status = 'Pending Reassignment';
    grievance.assignedTo = null;
    grievance.assignedRole = null;
    grievance.assignedDepartment = null;

    // Add to workflow history
    grievance.workflowHistory.push({
      action: 'Forwarded to SGRC Head',
      performedBy: req.user._id,
      performedAt: new Date(),
      remarks: comment
    });

    await grievance.save();

    res.json({
      success: true,
      message: 'Grievance forwarded to SGRC Head successfully',
      data: { grievance }
    });
  } catch (error) {
    console.error('Forward grievance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to forward grievance',
      error: error.message
    });
  }
});

// Assign grievance (SGRC Head only)
router.post('/:id/assign', [
  body('assignedTo').notEmpty().withMessage('Assigned user is required'),
  body('assignedRole').isIn(['HOD', 'COORDINATOR', 'FACULTY']).withMessage('Invalid assigned role'),
  body('assignedDepartment').notEmpty().withMessage('Assigned department is required'),
  body('comment').optional().trim().isLength({ max: 500 }).withMessage('Comment must be max 500 characters')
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

    // Only SGRC Head can assign grievances
    if (req.user.role !== 'SGRC_HEAD') {
      return res.status(403).json({
        success: false,
        message: 'Only SGRC Head can assign grievances'
      });
    }

    const { assignedTo, assignedRole, assignedDepartment, comment } = req.body;
    
    // Find the assigned user
    const User = require('../models/User');
    const assignedUser = await User.findOne({ 
      _id: assignedTo,
      department: assignedDepartment,
      role: assignedRole
    });
    
    if (!assignedUser) {
      return res.status(400).json({
        success: false,
        message: 'Assigned user not found'
      });
    }

    const grievance = await Grievance.findByIdAndUpdate(
      req.params.id,
      { 
        status: 'Assigned',
        assignedBy: req.user._id,
        assignedTo: assignedUser._id,
        assignedRole,
        assignedDepartment,
        assignedAt: new Date(),
        $push: { 
          workflowHistory: {
            action: 'Assigned',
            performedBy: req.user._id,
            performedAt: new Date(),
            remarks: comment || `Assigned to ${assignedRole} - ${assignedDepartment}`
          }
        }
      },
      { new: true }
    ).populate('student', 'rollNumber department admissionYear')
     .populate('assignedTo', 'username name role department');

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found'
      });
    }

    res.json({
      success: true,
      message: 'Grievance assigned successfully',
      data: { grievance }
    });
  } catch (error) {
    console.error('Assign grievance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign grievance',
      error: error.message
    });
  }
});

// Forward grievance to teacher (Faculty only)
router.post('/:id/forward-teacher', [
  body('assignedTo').notEmpty().withMessage('Assigned teacher is required'),
  body('comment').optional().trim().isLength({ max: 500 }).withMessage('Comment must be max 500 characters')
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

    // Only Faculty can forward to other teachers
    if (req.user.role !== 'FACULTY') {
      return res.status(403).json({
        success: false,
        message: 'Only Faculty can forward grievances to other teachers'
      });
    }

    const { assignedTo, comment } = req.body;
    
    // Find the assigned teacher in the same department
    const User = require('../models/User');
    const assignedTeacher = await User.findOne({ 
      _id: assignedTo,
      department: req.user.department,
      role: 'FACULTY'
    });
    
    if (!assignedTeacher) {
      return res.status(400).json({
        success: false,
        message: 'Assigned teacher not found in your department'
      });
    }

    const grievance = await Grievance.findByIdAndUpdate(
      req.params.id,
      { 
        assignedTo: assignedTeacher._id,
        assignedRole: 'FACULTY',
        $push: { 
          workflowHistory: {
            action: 'Forwarded to Teacher',
            performedBy: req.user._id,
            performedAt: new Date(),
            remarks: comment || `Forwarded to ${assignedTeacher.name}`
          }
        }
      },
      { new: true }
    ).populate('student', 'rollNumber department admissionYear')
     .populate('assignedTo', 'username name role department');

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found'
      });
    }

    res.json({
      success: true,
      message: 'Grievance forwarded to teacher successfully',
      data: { grievance }
    });
  } catch (error) {
    console.error('Forward to teacher error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to forward grievance to teacher',
      error: error.message
    });
  }
});

// Forward grievance to HOD or other faculty/coordinator (Coordinator and Faculty only)
router.post('/:id/forward-assigned', canAccessGrievance, [
  body('forwardTo').notEmpty().withMessage('Forward to is required'),
  body('forwardToType').isIn(['HOD', 'FACULTY', 'COORDINATOR']).withMessage('Invalid forward type'),
  body('assignedTo').notEmpty().withMessage('Assigned to is required'),
  body('comment').trim().isLength({ min: 10, max: 500 }).withMessage('Comment must be 10-500 characters and is required'),
  body('newStatus').optional().isIn(['In Progress', 'Under Review', 'Pending Reassignment']).withMessage('Invalid status')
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

    // Only COORDINATOR and FACULTY can forward assigned grievances
    if (!['COORDINATOR', 'FACULTY'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only Coordinators and Faculty can forward assigned grievances'
      });
    }

    const { forwardTo, forwardToType, assignedTo, comment, newStatus } = req.body;
    const grievance = req.grievance;

    // Find the assigned user
    const User = require('../models/User');
    let assignedUser = null;

    if (forwardToType === 'HOD') {
      // Forward to HOD in the same department
      assignedUser = await User.findOne({ 
        _id: assignedTo,
        department: req.user.department,
        role: 'HOD'
      });
    } else if (forwardToType === 'FACULTY') {
      // Forward to Faculty in the same department
      assignedUser = await User.findOne({ 
        _id: assignedTo,
        department: req.user.department,
        role: 'FACULTY'
      });
    } else if (forwardToType === 'COORDINATOR') {
      // Forward to Coordinator in the same department
      assignedUser = await User.findOne({ 
        _id: assignedTo,
        department: req.user.department,
        role: 'COORDINATOR'
      });
    }
    
    if (!assignedUser) {
      return res.status(400).json({
        success: false,
        message: `Assigned ${forwardToType.toLowerCase()} not found in your department`
      });
    }

    // Update grievance
    grievance.assignedTo = assignedUser._id;
    grievance.assignedRole = forwardToType;
    grievance.status = newStatus || 'In Progress';

    // Add to workflow history
    grievance.workflowHistory.push({
      action: `Forwarded to ${forwardToType}`,
      performedBy: req.user._id,
      performedAt: new Date(),
      remarks: comment
    });

    await grievance.save();

    res.json({
      success: true,
      message: `Grievance forwarded to ${forwardToType} successfully`,
      data: { grievance }
    });
  } catch (error) {
    console.error('Forward assigned grievance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to forward assigned grievance',
      error: error.message
    });
  }
});

// Assign grievance by HOD to teacher in their department
router.post('/:id/assign-hod', verifyToken, getUser, [
  body('assignedTo').notEmpty().withMessage('Assigned teacher is required'),
  body('comment').optional().trim().isLength({ max: 500 }).withMessage('Comment must be max 500 characters')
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

    // Only HOD can assign to teachers in their department
    if (req.user.role !== 'HOD') {
      return res.status(403).json({
        success: false,
        message: 'Only HOD can assign grievances to teachers in their department'
      });
    }

    const { assignedTo, comment } = req.body;
    
    // Find the assigned teacher in the same department
    const User = require('../models/User');
    const assignedTeacher = await User.findOne({ 
      _id: assignedTo,
      department: req.user.department,
      role: 'FACULTY'
    });
    
    if (!assignedTeacher) {
      console.error('HOD Assignment Error:', {
        assignedTo,
        department: req.user.department,
        userRole: req.user.role,
        availableFaculty: await User.find({ department: req.user.department, role: 'FACULTY' }).select('_id name role department')
      });
      return res.status(400).json({
        success: false,
        message: 'Assigned teacher not found in your department'
      });
    }

    const grievance = await Grievance.findByIdAndUpdate(
      req.params.id,
      { 
        assignedTo: assignedTeacher._id,
        assignedRole: 'FACULTY',
        assignedDepartment: req.user.department,
        $push: { 
          workflowHistory: {
            action: 'Assigned by HOD',
            performedBy: req.user._id,
            performedAt: new Date(),
            remarks: comment || `Assigned to ${assignedTeacher.name} by HOD`
          }
        }
      },
      { new: true }
    ).populate('student', 'rollNumber department admissionYear')
     .populate('assignedTo', 'username name role department');

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found'
      });
    }

    res.json({
      success: true,
      message: 'Grievance assigned to teacher successfully',
      data: { grievance }
    });
  } catch (error) {
    console.error('HOD assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign grievance to teacher',
      error: error.message
    });
  }
});

module.exports = router;
