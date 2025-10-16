const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  author: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true,
    maxlength: 1000
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const WorkflowHistorySchema = new mongoose.Schema({
  action: {
    type: String,
    required: true
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  performedAt: {
    type: Date,
    default: Date.now
  },
  comment: {
    type: String,
    maxlength: 500
  },
  remarks: {
    type: String,
    maxlength: 500
  }
});

const GrievanceSchema = new mongoose.Schema({
  complaintId: {
    type: String,
    unique: true,
    sparse: true,
    uppercase: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: function() {
      return !this.isAnonymous;
    }
  },
  category: {
    type: String,
    required: true,
    enum: ['Academic', 'Administrative', 'Infrastructure', 'Hostel', 'Library', 'Examination', 'Other']
  },
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  attachmentUrl: {
    type: String
  },
  contactEmail: {
    type: String,
    required: false
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Pending Reassignment', 'Resolved', 'Closed'],
    default: 'Submitted'
  },
  resolution: {
    type: String,
    maxlength: 1000
  },
  // Assignment tracking
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedDepartment: {
    type: String,
    enum: [
      'Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 
      'Chemical', 'Management', 'Agriculture', 'Interior Design', 'Architecture', 
      'Physical Sciences', 'MBBS'
    ]
  },
  assignedRole: {
    type: String,
    enum: ['SGRC_HEAD', 'HOD', 'COORDINATOR', 'FACULTY']
  },
  // Workflow tracking
  workflowHistory: [WorkflowHistorySchema],
  comments: [CommentSchema],
  // Anonymous feedback
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: 500
    },
    submittedAt: {
      type: Date
    },
    isAnonymous: {
      type: Boolean,
      default: true
    }
  },
  // Timestamps
  assignedAt: {
    type: Date
  },
  resolvedAt: {
    type: Date
  },
  closedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Generate complaint ID before saving
GrievanceSchema.pre('save', async function(next) {
  if (!this.complaintId) {
    try {
      const count = await this.constructor.countDocuments();
      this.complaintId = `GR${String(count + 1).padStart(4, '0')}`;
    } catch (error) {
      console.error('Error generating complaint ID:', error);
      this.complaintId = `GR${Date.now().toString().slice(-4)}`;
    }
  }
  next();
});

module.exports = mongoose.model('Grievance', GrievanceSchema);