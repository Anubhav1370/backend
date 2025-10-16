const Grievance = require("../models/Grievance");
const Student = require("../models/Student");

// Create grievance
exports.createGrievance = async (req, res) => {
  try {
    const grievance = new Grievance(req.body);
    await grievance.save();
    res.status(201).json(grievance);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Get all grievances (for SGRC Head)
exports.getGrievances = async (req, res) => {
  try {
    const grievances = await Grievance.find()
      .populate('student', 'rollNumber department admissionYear')
      .sort({ createdAt: -1 });
    res.json(grievances);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get grievances for specific department/faculty
exports.getAssignedGrievances = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const userDepartment = req.user.department;
    
    let filter = {};
    
    // If SGRC Head, show all grievances
    if (userRole === 'SGRC_HEAD') {
      filter = {};
    } else {
      // For department users, show grievances assigned to them or their department
      filter = {
        $or: [
          { assignedTo: userId },
          { assignedDepartment: userDepartment }
        ]
      };
    }
    
    const grievances = await Grievance.find(filter)
      .populate('student', 'rollNumber department admissionYear')
      .populate('assignedTo', 'username name role department')
      .sort({ createdAt: -1 });
    
    res.json(grievances);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Assign grievance to department/teacher (SGRC Head)
exports.assignGrievance = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo, assignedRole, assignedDepartment, comment } = req.body;
    
    // Find admin by username to get their ID
    const Admin = require('../models/Admin');
    const assignedAdmin = await Admin.findOne({ 
      username: assignedTo,
      department: assignedDepartment 
    });
    
    if (!assignedAdmin) {
      return res.status(400).json({ message: "Assigned user not found" });
    }
    
    const grievance = await Grievance.findByIdAndUpdate(
      id,
      { 
        status: 'Assigned',
        assignedBy: req.user.id,
        assignedTo: assignedAdmin._id,
        assignedRole,
        assignedDepartment,
        assignedAt: new Date(),
        $push: { 
          workflowHistory: {
            action: 'Assigned',
            performedBy: req.user.id,
            comment: comment || `Assigned to ${assignedRole} - ${assignedDepartment}`
          }
        }
      },
      { new: true }
    ).populate('student', 'rollNumber department admissionYear')
     .populate('assignedTo', 'username name role department');
    
    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }
    
    res.json(grievance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update grievance status (Department/Faculty)
exports.updateGrievanceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comment } = req.body;
    
    // Check if user can update this grievance
    const grievance = await Grievance.findById(id);
    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }
    
    // Only assigned user or SGRC Head can update status
    if (grievance.assignedTo.toString() !== req.user.id && req.user.role !== 'SGRC_HEAD') {
      return res.status(403).json({ message: "Not authorized to update this grievance" });
    }
    
    const updateData = { 
      status,
      $push: { 
        workflowHistory: {
          action: `Status changed to ${status}`,
          performedBy: req.user.id,
          comment: comment || `Status updated to ${status}`
        }
      }
    };
    
    if (status === 'Resolved') {
      updateData.resolvedAt = new Date();
    }
    
    const updatedGrievance = await Grievance.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('student', 'rollNumber department admissionYear')
     .populate('assignedTo', 'username name role department');
    
    res.json(updatedGrievance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get grievance by ID
exports.getGrievanceById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const grievance = await Grievance.findById(id)
      .populate('student', 'rollNumber department admissionYear');
    
    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }
    
    res.json(grievance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Request reassignment
exports.requestReassignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment, requestedBy } = req.body;
    
    const grievance = await Grievance.findByIdAndUpdate(
      id,
      { 
        $push: { 
          workflowHistory: {
            action: 'Reassignment Requested',
            performedBy: req.user.id,
            comment: comment || `Reassignment requested by ${requestedBy}`
          }
        }
      },
      { new: true }
    ).populate('student', 'rollNumber department admissionYear');
    
    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }
    
    res.json({ message: "Reassignment request submitted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get grievance statistics
exports.getGrievanceStats = async (req, res) => {
  try {
    const stats = await Grievance.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    const totalComplaints = await Grievance.countDocuments();
    const resolvedComplaints = await Grievance.countDocuments({ status: 'Resolved' });
    const avgResolutionTime = await Grievance.aggregate([
      { $match: { status: 'Resolved', resolvedAt: { $exists: true } } },
      {
        $group: {
          _id: null,
          avgTime: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } }
        }
      }
    ]);
    
    res.json({
      statusBreakdown: stats,
      totalComplaints,
      resolvedComplaints,
      resolutionRate: totalComplaints > 0 ? (resolvedComplaints / totalComplaints * 100).toFixed(2) : 0,
      avgResolutionTimeDays: avgResolutionTime[0] ? Math.round(avgResolutionTime[0].avgTime / (1000 * 60 * 60 * 24)) : 0
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Assign grievance (SGRC Head only)
exports.assignGrievance = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo, assignedRole, assignedDepartment, comment } = req.body;
    
    // Check if user is SGRC Head
    if (req.user.role !== 'SGRC_HEAD') {
      return res.status(403).json({ message: "Only SGRC Head can assign grievances" });
    }
    
    // Find the assigned user
    const Admin = require('../models/Admin');
    const assignedUser = await Admin.findOne({ 
      _id: assignedTo,
      department: assignedDepartment,
      role: assignedRole
    });
    
    if (!assignedUser) {
      return res.status(400).json({ message: "Assigned user not found" });
    }
    
    const grievance = await Grievance.findByIdAndUpdate(
      id,
      { 
        status: 'Assigned',
        assignedBy: req.user.id,
        assignedTo: assignedUser._id,
        assignedRole,
        assignedDepartment,
        assignedAt: new Date(),
        $push: { 
          workflowHistory: {
            action: 'Assigned',
            performedBy: req.user.id,
            comment: comment || `Assigned to ${assignedRole} - ${assignedDepartment}`,
            timestamp: new Date()
          }
        }
      },
      { new: true }
    ).populate('student', 'rollNumber department admissionYear')
     .populate('assignedTo', 'username name role department');
    
    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }
    
    res.json({
      success: true,
      message: "Grievance assigned successfully",
      data: grievance
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Forward grievance to SGRC Head (HOD only)
exports.forwardGrievance = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment, reason, forwardedTo } = req.body;
    
    // Check if user is HOD
    if (req.user.role !== 'HOD') {
      return res.status(403).json({ message: "Only HOD can forward grievances to SGRC Head" });
    }
    
    const grievance = await Grievance.findByIdAndUpdate(
      id,
      { 
        status: 'Under Review',
        assignedTo: null,
        assignedDepartment: null,
        assignedRole: null,
        $push: { 
          workflowHistory: {
            action: 'Forwarded to SGRC Head',
            performedBy: req.user.id,
            comment: comment || `Forwarded: ${reason}`,
            timestamp: new Date()
          }
        }
      },
      { new: true }
    ).populate('student', 'rollNumber department admissionYear');
    
    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }
    
    res.json({
      success: true,
      message: "Grievance forwarded to SGRC Head successfully",
      data: grievance
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Forward grievance to teacher (Faculty only)
exports.forwardToTeacher = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo, comment } = req.body;
    
    // Check if user is Faculty
    if (req.user.role !== 'FACULTY') {
      return res.status(403).json({ message: "Only Faculty can forward grievances to other teachers" });
    }
    
    // Find the assigned teacher
    const Admin = require('../models/Admin');
    const assignedTeacher = await Admin.findOne({ 
      _id: assignedTo,
      department: req.user.department,
      role: 'FACULTY'
    });
    
    if (!assignedTeacher) {
      return res.status(400).json({ message: "Assigned teacher not found in your department" });
    }
    
    const grievance = await Grievance.findByIdAndUpdate(
      id,
      { 
        assignedTo: assignedTeacher._id,
        assignedRole: 'FACULTY',
        $push: { 
          workflowHistory: {
            action: 'Forwarded to Teacher',
            performedBy: req.user.id,
            comment: comment || `Forwarded to ${assignedTeacher.name}`,
            timestamp: new Date()
          }
        }
      },
      { new: true }
    ).populate('student', 'rollNumber department admissionYear')
     .populate('assignedTo', 'username name role department');
    
    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }
    
    res.json({
      success: true,
      message: "Grievance forwarded to teacher successfully",
      data: grievance
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};