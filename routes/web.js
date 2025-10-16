const express = require("express");
const { registerAdmin, loginAdmin, getAllAdmins, getAllStudents } = require("../controllers/adminController");
const { 
  registerStudent, 
  loginStudent, 
  createComplaint, 
  getStudentComplaints, 
  submitFeedback, 
  updatePassword 
} = require("../controllers/studentController");
const { 
  createGrievance, 
  getGrievances, 
  getAssignedGrievances,
  assignGrievance,
  updateGrievanceStatus, 
  getGrievanceById,
  getGrievanceStats,
  requestReassignment
} = require("../controllers/grievanceController");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// Admin routes
router.post("/admin/register", registerAdmin);
router.post("/admin/login", loginAdmin);
router.get("/admin/all", authMiddleware, getAllAdmins);
router.get("/student/all", authMiddleware, getAllStudents);

// Student routes
router.post("/student/register", registerStudent);
router.post("/student/login", loginStudent);
router.post("/student/complaint", authMiddleware, createComplaint);
router.get("/student/complaints", authMiddleware, getStudentComplaints);
router.post("/student/feedback/:complaintId", authMiddleware, submitFeedback);
router.put("/student/password", authMiddleware, updatePassword);

// Grievance routes
router.post("/grievances", authMiddleware, createGrievance);
router.get("/grievances", authMiddleware, getGrievances);
router.get("/grievances/assigned", authMiddleware, getAssignedGrievances);
router.get("/grievances/stats", authMiddleware, getGrievanceStats);
router.get("/grievances/:id", authMiddleware, getGrievanceById);
router.patch("/grievances/:id/assign", authMiddleware, assignGrievance);
router.patch("/grievances/:id/status", authMiddleware, updateGrievanceStatus);
router.post("/grievances/:id/request-reassignment", authMiddleware, requestReassignment);

module.exports = router;