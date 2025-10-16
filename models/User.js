const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  role: {
    type: String,
    enum: ['MASTER_ADMIN', 'SGRC_HEAD', 'HOD', 'COORDINATOR', 'FACULTY', 'STUDENT'],
    required: true
  },
  department: {
    type: String,
    enum: [
      'Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 
      'Chemical', 'Management', 'Agriculture', 'Interior Design', 'Architecture', 
      'Physical Sciences', 'MBBS', 'Accounts', 'Library'
    ],
    required: function() {
      return this.role !== 'MASTER_ADMIN' && this.role !== 'SGRC_HEAD';
    }
  },
  rollNumber: {
    type: String,
    unique: true,
    sparse: true,
    required: function() {
      return this.role === 'STUDENT';
    }
  },
  generatedPassword: {
    type: String,
    required: function() {
      return this.role === 'STUDENT';
    }
  },
  admissionYear: {
    type: Number,
    required: function() {
      return this.role === 'STUDENT';
    }
  },
  employeeId: {
    type: String,
    unique: true,
    sparse: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
});

// Compare password method (plain text comparison)
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return candidatePassword === this.password;
};

// Remove password from JSON output
UserSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

module.exports = mongoose.model('User', UserSchema);
