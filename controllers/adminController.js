const Admin = require("../models/Admin");
const { generateToken } = require("../middleware/auth"); 

// Register admin
exports.registerAdmin = async (req, res) => {
  try {
    // Pass the plaintext password to the 'passwordHash' field.
    // The pre('save') hook in Admin.js will automatically hash it.
    const admin = new Admin({
        username: req.body.username,
        email: req.body.email,
        name: req.body.name,
        passwordHash: req.body.password // Assumes client sends 'password'
    }); 
    await admin.save(); //
    // Respond with a generated token and the new admin object
    res.json({ token: generateToken(admin), admin }); //
  } catch (err) {
    // Handle validation or save errors
    res.status(400).json({ message: err.message }); //
  }
};

// Login admin
exports.loginAdmin = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const admin = await Admin.findOne({ username: username });
    
    if (!admin || !admin.isActive) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    // Check if the password matches
    const isMatch = await admin.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    // Respond with a generated token and the admin object
    res.json({ 
      token: generateToken(admin), 
      admin: {
        id: admin._id,
        username: admin.username,
        name: admin.name,
        role: admin.role,
        department: admin.department
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all admins (Master Admin only)
exports.getAllAdmins = async (req, res) => {
  try {
    if (req.user.role !== 'MASTER_ADMIN') {
      return res.status(403).json({ message: "Access denied. Master admin only." });
    }
    
    const admins = await Admin.find().select('-passwordHash');
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all students (Master Admin only)
exports.getAllStudents = async (req, res) => {
  try {
    if (req.user.role !== 'MASTER_ADMIN') {
      return res.status(403).json({ message: "Access denied. Master admin only." });
    }
    
    const Student = require('../models/Student');
    const students = await Student.find().select('-passwordHash');
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};