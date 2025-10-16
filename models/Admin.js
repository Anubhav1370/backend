const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const AdminSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['MASTER_ADMIN', 'SGRC_HEAD', 'HOD', 'COORDINATOR', 'FACULTY'],
    default: 'FACULTY'
  },
  department: { 
    type: String,
    enum: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Management'],
    required: function() { return this.role !== 'SGRC_HEAD' && this.role !== 'MASTER_ADMIN'; }
  },
  employeeId: { type: String, unique: true, sparse: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// Simple password comparison (no hashing for development)
AdminSchema.methods.comparePassword = function(password) {
  return this.passwordHash === password;
};

module.exports = mongoose.model('Admin', AdminSchema);