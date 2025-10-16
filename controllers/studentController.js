const Student = require("../models/Student");
const Grievance = require("../models/Grievance");
const { generateToken } = require("../middleware/auth");

// Generate unique complaint ID (2 letters + 4 digits)
const generateComplaintId = async () => {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let complaintId;
  let isUnique = false;
  
  while (!isUnique) {
    const letter1 = letters[Math.floor(Math.random() * letters.length)];
    const letter2 = letters[Math.floor(Math.random() * letters.length)];
    const digits = Math.floor(1000 + Math.random() * 9000);
    complaintId = letter1 + letter2 + digits;
    
    const existing = await Grievance.findOne({ complaintId });
    if (!existing) {
      isUnique = true;
    }
  }
  
  return complaintId;
};

// Generate random password
const generatePassword = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let password = '';
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

// Register student
exports.registerStudent = async (req, res) => {
  try {
    const { rollNumber, department, admissionYear, email } = req.body;
    
    // Check if student already exists
    const existingStudent = await Student.findOne({ 
      $or: [{ rollNumber }, { email }] 
    });
    
    if (existingStudent) {
      return res.status(400).json({ 
        message: "Student with this roll number or email already exists" 
      });
    }
    
    // Generate password
    const password = generatePassword();
    
    const student = new Student({
      rollNumber: rollNumber.toUpperCase(),
      department,
      admissionYear,
      email: email.toLowerCase(),
      passwordHash: password,
      generatedPassword: password
    });
    
    await student.save();
    
    res.status(201).json({
      message: "Student registered successfully",
      rollNumber: student.rollNumber,
      password: password, // Send password to student (only time it's sent in plain text)
      student: {
        id: student._id,
        rollNumber: student.rollNumber,
        department: student.department,
        admissionYear: student.admissionYear,
        email: student.email
      }
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Login student
exports.loginStudent = async (req, res) => {
  try {
    const { rollNumber, password } = req.body;
    
    const student = await Student.findOne({ 
      rollNumber: rollNumber.toUpperCase() 
    });
    
    if (!student || !student.isActive) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    const isMatch = await student.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    res.json({
      token: generateToken(student),
      student: {
        id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        department: student.department,
        admissionYear: student.admissionYear,
        email: student.email,
        generatedPassword: student.generatedPassword
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create grievance/complaint
exports.createComplaint = async (req, res) => {
  try {
    const { category, title, description, attachmentUrl } = req.body;
    const studentId = req.user.id; // From auth middleware
    
    // Generate unique complaint ID
    const complaintId = await generateComplaintId();
    
    const grievance = new Grievance({
      complaintId,
      student: studentId,
      category,
      title,
      description,
      attachmentUrl,
      status: 'Submitted'
    });
    
    await grievance.save();
    
    // Populate student details for response
    await grievance.populate('student', 'rollNumber department admissionYear');
    
    res.status(201).json({
      message: "Complaint submitted successfully",
      complaintId: grievance.complaintId,
      grievance: grievance
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Get student's complaints
exports.getStudentComplaints = async (req, res) => {
  try {
    const studentId = req.user.id;
    
    const complaints = await Grievance.find({ student: studentId })
      .populate('student', 'rollNumber department admissionYear')
      .sort({ createdAt: -1 });
    
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Submit feedback for resolved complaint
exports.submitFeedback = async (req, res) => {
  try {
    const { complaintId } = req.params;
    const { rating, comment } = req.body;
    const studentId = req.user.id;
    
    const grievance = await Grievance.findOne({ 
      complaintId: complaintId.toUpperCase(),
      student: studentId,
      status: 'Resolved'
    });
    
    if (!grievance) {
      return res.status(404).json({ 
        message: "Complaint not found or not resolved yet" 
      });
    }
    
    grievance.feedback = {
      rating,
      comment,
      submittedAt: new Date()
    };
    
    await grievance.save();
    
    res.json({ message: "Feedback submitted successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Update student password
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const studentId = req.user.id;
    
    const student = await Student.findById(studentId);
    
    const isMatch = await student.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }
    
    student.passwordHash = newPassword;
    await student.save();
    
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
