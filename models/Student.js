const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const StudentSchema = new mongoose.Schema({
  rollNumber: { 
    type: String, 
    required: true, 
    unique: true,
    uppercase: true 
  },
  department: { 
    type: String, 
    required: true,
    enum: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Management']
  },
  admissionYear: { 
    type: Number, 
    required: true,
    min: 2020,
    max: new Date().getFullYear()
  },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true
  },
  passwordHash: { 
    type: String, 
    required: true 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  generatedPassword: {
    type: String,
    required: true
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Simple password comparison (no hashing for development)
StudentSchema.methods.comparePassword = function(password) {
  return this.passwordHash === password;
};

module.exports = mongoose.model('Student', StudentSchema);
