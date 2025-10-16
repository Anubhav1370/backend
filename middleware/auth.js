const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Verify JWT token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.'
    });
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token.'
    });
  }
};

// Get user from token
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive.'
      });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error fetching user.'
    });
  }
};

// Role-based access control
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    // Handle both array and single role
    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
    }

    next();
  };
};

// Check if user can access grievance
const canAccessGrievance = async (req, res, next) => {
  try {
    const Grievance = require('../models/Grievance');
    const grievance = await Grievance.findById(req.params.id);
    
    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found.'
      });
    }

    // Master Admin and SGRC Head can access all grievances
    if (req.user.role === 'MASTER_ADMIN' || req.user.role === 'SGRC_HEAD') {
      req.grievance = grievance;
      return next();
    }

    // Students can only access their own grievances
    if (req.user.role === 'STUDENT') {
      if (grievance.student.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only view your own grievances.'
        });
      }
    }

    // Department staff can access grievances assigned to them or their department
    if (['HOD', 'COORDINATOR', 'FACULTY'].includes(req.user.role)) {
      const isAssignedToUser = grievance.assignedTo && 
        grievance.assignedTo.toString() === req.user._id.toString();
      const isSameDepartment = grievance.assignedDepartment === req.user.department;
      
      if (!isAssignedToUser && !isSameDepartment) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only access grievances assigned to you or your department.'
        });
      }
    }

    req.grievance = grievance;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error checking grievance access.'
    });
  }
};

module.exports = {
  generateToken,
  verifyToken,
  getUser,
  requireRole,
  canAccessGrievance
};