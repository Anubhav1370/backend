const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Grievance = require('../models/Grievance');
const { verifyToken, getUser, requireRole, canAccessGrievance } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all routes
router.use(verifyToken, getUser);

// Get admin dashboard stats
router.get('/stats', requireRole(['MASTER_ADMIN', 'SGRC_HEAD', 'HOD', 'COORDINATOR', 'FACULTY']), async (req, res) => {
  try {
    let grievanceQuery = {};
    
    // Master Admin: Complete access to all grievances
    if (req.user.role === 'MASTER_ADMIN') {
      // No filter - show all grievances
    } 
    // SGRC Head: Can see all grievances across all departments
    else if (req.user.role === 'SGRC_HEAD') {
      // No filter - show all grievances
    } 
    // HOD: Can only see grievances explicitly assigned to their department
    else if (req.user.role === 'HOD') {
      grievanceQuery = {
        assignedDepartment: req.user.department
      };
    } 
    // COORDINATOR: Can only see grievances explicitly assigned to their department
    else if (req.user.role === 'COORDINATOR') {
      grievanceQuery = {
        assignedDepartment: req.user.department
      };
    } 
    // FACULTY: Can only see grievances specifically assigned to them
    else if (req.user.role === 'FACULTY') {
      grievanceQuery = {
        assignedTo: req.user._id
      };
    }

    const totalGrievances = await Grievance.countDocuments(grievanceQuery);
    const pendingGrievances = await Grievance.countDocuments({ 
      ...grievanceQuery,
      status: { $in: ['Submitted', 'Under Review', 'Pending Reassignment'] } 
    });
    const resolvedGrievances = await Grievance.countDocuments({ 
      ...grievanceQuery,
      status: { $in: ['Resolved', 'Closed'] } 
    });
    
    // Only Master Admin and SGRC Head can see user counts
    let totalUsers = 0;
    let totalAdmins = 0;
    if (req.user.role === 'MASTER_ADMIN' || req.user.role === 'SGRC_HEAD') {
      totalUsers = await User.countDocuments({ role: 'STUDENT' });
      totalAdmins = await User.countDocuments({ 
        role: { $in: ['SGRC_HEAD', 'HOD', 'COORDINATOR', 'FACULTY'] } 
      });
    }

    res.json({
      success: true,
      data: {
        totalGrievances,
        pendingGrievances,
        resolvedGrievances,
        totalUsers,
        totalAdmins
      }
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stats',
      error: error.message
    });
  }
});

// Get all grievances for admin
router.get('/grievances', async (req, res) => {
  try {
    let query = {};
    
    // Master Admin: Complete access to all grievances
    if (req.user.role === 'MASTER_ADMIN') {
      // No filter - show all grievances
    } 
    // SGRC Head: Can see all grievances across all departments (assigned and unassigned)
    else if (req.user.role === 'SGRC_HEAD') {
      // No filter - show all grievances
    } 
    // HOD: Can only see grievances explicitly assigned to their department
    else if (req.user.role === 'HOD') {
      query = {
        assignedDepartment: req.user.department
      };
    } 
    // COORDINATOR: Can only see grievances explicitly assigned to their department
    else if (req.user.role === 'COORDINATOR') {
      query = {
        assignedDepartment: req.user.department
      };
    } 
    // FACULTY: Can only see grievances specifically assigned to them
    else if (req.user.role === 'FACULTY') {
      query = {
        assignedTo: req.user._id
      };
    } 
    else {
      return res.status(403).json({
        success: false,
        message: 'Access denied - insufficient permissions'
      });
    }

    const grievances = await Grievance.find(query)
      .populate('student', 'name rollNumber department')
      .populate('assignedTo', 'name role department')
      .populate('assignedBy', 'name role')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { grievances }
    });
  } catch (error) {
    console.error('Get grievances error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch grievances',
      error: error.message
    });
  }
});

// Get all users (Master Admin only)
router.get('/users', requireRole('MASTER_ADMIN'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: { users }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
});

// Get users by role
router.get('/users/role/:role', requireRole(['MASTER_ADMIN', 'SGRC_HEAD']), async (req, res) => {
  try {
    const { role } = req.params;
    const users = await User.find({ role }).select('-password').sort({ name: 1 });
    
    res.json({
      success: true,
      data: { users }
    });
  } catch (error) {
    console.error('Get users by role error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
});

// Get faculty by department (for reassignment)
router.get('/faculty/:department', requireRole(['MASTER_ADMIN', 'SGRC_HEAD', 'HOD', 'COORDINATOR', 'FACULTY']), async (req, res) => {
  try {
    const { department } = req.params;
    
    // If user is not SGRC Head or Master Admin, they can only see their own department
    if (req.user.role !== 'SGRC_HEAD' && req.user.role !== 'MASTER_ADMIN') {
      if (req.user.department !== department) {
        return res.status(403).json({
          success: false,
          message: 'You can only view faculty from your own department'
        });
      }
    }
    
    const faculty = await User.find({ 
      role: { $in: ['FACULTY', 'HOD', 'COORDINATOR'] },
      department: department,
      isActive: true
    }).select('-password').sort({ name: 1 });
    
    res.json({
      success: true,
      data: { faculty }
    });
  } catch (error) {
    console.error('Get faculty by department error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch faculty',
      error: error.message
    });
  }
});

// Get workflow history for a grievance
router.get('/grievances/:id/history', canAccessGrievance, async (req, res) => {
  try {
    const grievance = req.grievance;
    
    // Populate the workflow history with user details
    await grievance.populate({
      path: 'workflowHistory.performedBy',
      select: 'name role department employeeId'
    });
    
    res.json({
      success: true,
      data: {
        workflowHistory: grievance.workflowHistory
      }
    });
  } catch (error) {
    console.error('Get workflow history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch workflow history',
      error: error.message
    });
  }
});

// Assign grievance (Only SGRC Head and Master Admin can assign)
router.patch('/grievances/:id/assign', requireRole(['SGRC_HEAD', 'MASTER_ADMIN']), [
  body('assignedTo').isMongoId().withMessage('Valid assigned user ID required'),
  body('assignedRole').isIn(['HOD', 'COORDINATOR', 'FACULTY']).withMessage('Invalid assigned role'),
  body('assignedDepartment').isIn(['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Management', 'Agriculture', 'Interior Design', 'Architecture', 'Physical Sciences', 'MBBS']).withMessage('Invalid department'),
  body('comment').trim().isLength({ min: 10, max: 500 }).withMessage('Comment must be 10-500 characters and is required')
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

    const { assignedTo, assignedRole, assignedDepartment, comment } = req.body;
    const grievance = req.grievance;

    // Verify assigned user exists and has correct role
    const assignedUser = await User.findById(assignedTo);
    if (!assignedUser || assignedUser.role !== assignedRole || assignedUser.department !== assignedDepartment) {
      return res.status(400).json({
        success: false,
        message: 'Invalid assignment - user role or department mismatch'
      });
    }

    // Update grievance
    grievance.status = 'Assigned';
    grievance.assignedBy = req.user._id;
    grievance.assignedTo = assignedTo;
    grievance.assignedRole = assignedRole;
    grievance.assignedDepartment = assignedDepartment;
    grievance.assignedAt = new Date();

    // Add to workflow history with mandatory comment
    grievance.workflowHistory.push({
      action: 'Assigned',
      performedBy: req.user._id,
      comment: comment,
      timestamp: new Date()
    });

    await grievance.save();

    // Populate and return updated grievance
    await grievance.populate([
      { path: 'student', select: 'name rollNumber department' },
      { path: 'assignedTo', select: 'name role department' },
      { path: 'assignedBy', select: 'name role' }
    ]);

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

// Update grievance status
router.patch('/grievances/:id/status', [
  body('status').isIn(['Under Review', 'In Progress', 'Resolved', 'Closed']).withMessage('Invalid status'),
  body('comment').trim().isLength({ min: 10, max: 500 }).withMessage('Comment must be 10-500 characters and is required'),
  body('resolution').optional().trim().isLength({ max: 1000 }).withMessage('Resolution must be max 1000 characters')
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

    const { status, comment, resolution } = req.body;
    const grievance = req.grievance;

    // Check if user can update this grievance
    // Master Admin and SGRC Head can update any grievance
    if (req.user.role === 'MASTER_ADMIN' || req.user.role === 'SGRC_HEAD') {
      // Can update any grievance
    } 
    // HOD and COORDINATOR can update grievances in their department
    else if (req.user.role === 'HOD' || req.user.role === 'COORDINATOR') {
      if (grievance.assignedDepartment !== req.user.department && 
          grievance.student?.department !== req.user.department) {
        return res.status(403).json({
          success: false,
          message: 'You can only update grievances in your department'
        });
      }
    } 
    // FACULTY can only update grievances assigned to them
    else if (req.user.role === 'FACULTY') {
      if (grievance.assignedTo && grievance.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You can only update grievances assigned to you'
        });
      }
    } 
    else {
      return res.status(403).json({
        success: false,
        message: 'Access denied - insufficient permissions'
      });
    }

    // Update status
    grievance.status = status;
    
    // Add resolution if provided
    if (resolution) {
      grievance.resolution = resolution;
    }
    
    // Set timestamps
    if (status === 'Resolved') {
      grievance.resolvedAt = new Date();
    } else if (status === 'Closed') {
      grievance.closedAt = new Date();
    }

    // Add to workflow history with mandatory comment
    grievance.workflowHistory.push({
      action: `Status changed to ${status}`,
      performedBy: req.user._id,
      comment: comment,
      timestamp: new Date()
    });

    await grievance.save();

    // Populate and return updated grievance
    await grievance.populate([
      { path: 'student', select: 'name rollNumber department' },
      { path: 'assignedTo', select: 'name role department' },
      { path: 'assignedBy', select: 'name role' }
    ]);

    res.json({
      success: true,
      message: 'Status updated successfully',
      data: { grievance }
    });

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update status',
      error: error.message
    });
  }
});

// Request reassignment (Faculty can send back to SGRC Head)
router.post('/grievances/:id/request-reassignment', [
  body('comment').trim().isLength({ min: 10, max: 500 }).withMessage('Comment must be 10-500 characters')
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

    const { comment } = req.body;
    const grievance = req.grievance;

    // Only assigned faculty can request reassignment
    if (req.user.role !== 'FACULTY' && req.user.role !== 'HOD' && req.user.role !== 'COORDINATOR') {
      return res.status(403).json({
        success: false,
        message: 'Only assigned faculty can request reassignment'
      });
    }

    // Check if grievance is assigned to this user
    if (grievance.assignedTo && grievance.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only request reassignment for grievances assigned to you'
      });
    }

    // Update grievance status to pending reassignment
    grievance.status = 'Pending Reassignment';
    grievance.assignedTo = null;
    grievance.assignedRole = null;
    grievance.assignedDepartment = null;

    // Add to workflow history
    grievance.workflowHistory.push({
      action: 'Reassignment Requested',
      performedBy: req.user._id,
      comment: comment,
      timestamp: new Date()
    });

    await grievance.save();

    res.json({
      success: true,
      message: 'Reassignment request submitted successfully. SGRC Head will review and reassign.'
    });

  } catch (error) {
    console.error('Request reassignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit reassignment request',
      error: error.message
    });
  }
});

// Faculty can reassign to other faculty in same department
router.post('/grievances/:id/reassign-faculty', [
  body('assignedTo').isMongoId().withMessage('Valid assigned user ID required'),
  body('comment').trim().isLength({ min: 10, max: 500 }).withMessage('Comment must be 10-500 characters and is required')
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

    const { assignedTo, comment } = req.body;
    const grievance = req.grievance;

    // Only HOD, COORDINATOR, and FACULTY can reassign within department
    if (!['HOD', 'COORDINATOR', 'FACULTY'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only department staff can reassign grievances'
      });
    }

    // Check if grievance is assigned to this user or in their department
    const isAssignedToUser = grievance.assignedTo && grievance.assignedTo.toString() === req.user._id.toString();
    const isInDepartment = grievance.assignedDepartment === req.user.department || 
                          grievance.student?.department === req.user.department;
    
    if (!isAssignedToUser && !isInDepartment) {
      return res.status(403).json({
        success: false,
        message: 'You can only reassign grievances assigned to you or in your department'
      });
    }

    // Verify assigned user exists and is in same department
    const assignedUser = await User.findById(assignedTo);
    if (!assignedUser || assignedUser.department !== req.user.department) {
      return res.status(400).json({
        success: false,
        message: 'Invalid assignment - user must be in the same department'
      });
    }

    // Update grievance
    grievance.assignedTo = assignedTo;
    grievance.assignedRole = assignedUser.role;
    grievance.assignedDepartment = assignedUser.department;
    grievance.assignedAt = new Date();

    // Add to workflow history with mandatory comment
    grievance.workflowHistory.push({
      action: 'Reassigned to Faculty',
      performedBy: req.user._id,
      comment: comment,
      timestamp: new Date()
    });

    await grievance.save();

    // Populate and return updated grievance
    await grievance.populate([
      { path: 'student', select: 'name rollNumber department' },
      { path: 'assignedTo', select: 'name role department' },
      { path: 'assignedBy', select: 'name role' }
    ]);

    res.json({
      success: true,
      message: 'Grievance reassigned successfully',
      data: { grievance }
    });

  } catch (error) {
    console.error('Reassign faculty error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reassign grievance',
      error: error.message
    });
  }
});


module.exports = router;
