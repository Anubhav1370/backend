const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { asyncHandler, ok, fail, HttpError } = require('../utils/http');
const complaintService = require('../services/complaintService');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../config/constants');

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${unique}${ext}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const okType = /jpeg|jpg|png|gif|pdf|doc|docx|txt/i.test(path.extname(file.originalname));
    cb(okType ? null : new Error('Only images, PDFs, and documents are allowed'), okType);
  }
});

exports.upload = upload;

exports.meta = asyncHandler(async (req, res) => {
  return ok(res, 'OK', { categories: CATEGORIES, priorities: PRIORITIES, statuses: STATUSES });
});

exports.list = asyncHandler(async (req, res) => {
  const complaints = await complaintService.listComplaints(req.user, req.query);
  return ok(res, 'OK', { complaints });
});

exports.getOne = asyncHandler(async (req, res) => {
  const complaint = await complaintService.getComplaintForUser(req.user, req.params.id);
  return ok(res, 'OK', { complaint });
});

exports.getAttachment = asyncHandler(async (req, res) => {
  const storedPath = await complaintService.getAttachmentForUser(req.user, req.params.id);
  if (!storedPath || !storedPath.startsWith('/uploads/')) {
    throw new HttpError(404, 'Attachment not found');
  }
  const filename = path.basename(storedPath);
  const absolutePath = path.join(uploadsDir, filename);
  if (!fs.existsSync(absolutePath)) throw new HttpError(404, 'Attachment file not found');
  return res.sendFile(absolutePath);
});

exports.create = asyncHandler(async (req, res) => {
  if (req.user.role !== 'USER' && req.user.role !== 'ADMIN') {
    return fail(res, 'Only registered users can create complaints', 403);
  }
  const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : (req.body.attachment_url || null);
  const complaint = await complaintService.createComplaint(req.user, req.body, attachmentUrl);
  return ok(res, 'Complaint created successfully', { complaint, complaintId: complaint.complaintNumber, id: complaint.id }, 201);
});

exports.update = asyncHandler(async (req, res) => {
  const complaint = await complaintService.updateComplaint(req.user, req.params.id, req.body);
  return ok(res, 'Complaint updated successfully', { complaint });
});

exports.updateOwnContent = asyncHandler(async (req, res) => {
  const complaint = await complaintService.updateOwnContent(req.user, req.params.id, req.body);
  return ok(res, 'Complaint title and description updated successfully', { complaint });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const complaint = await complaintService.updateStatus(req.user, req.params.id, String(req.body.status || '').toUpperCase());
  return ok(res, 'Complaint status updated successfully', { complaint });
});

exports.updatePriority = asyncHandler(async (req, res) => {
  const complaint = await complaintService.updatePriority(req.user, req.params.id, String(req.body.priority || '').toUpperCase());
  return ok(res, 'Complaint priority updated successfully', { complaint });
});

exports.addComment = asyncHandler(async (req, res) => {
  const complaint = await complaintService.addComment(req.user, req.params.id, req.body.comment || req.body.message);
  return ok(res, 'Comment added successfully', { complaint });
});

exports.assignableStaff = asyncHandler(async (req, res) => {
  const staff = await complaintService.listAssignableStaff(req.user, req.params.id);
  return ok(res, 'OK', { staff });
});

exports.assignStaff = asyncHandler(async (req, res) => {
  const complaint = await complaintService.assignStaff(req.user, req.params.id, req.body.staff_id || req.body.staffId);
  return ok(res, 'Complaint assigned to employee', { complaint });
});

exports.remove = asyncHandler(async (req, res) => {
  const attachmentPath = await complaintService.deleteComplaint(req.user, req.params.id);
  if (attachmentPath && attachmentPath.startsWith('/uploads/')) {
    const absolutePath = path.join(uploadsDir, path.basename(attachmentPath));
    if (fs.existsSync(absolutePath)) fs.unlinkSync(absolutePath);
  }
  return ok(res, 'Complaint deleted successfully', {});
});

exports.adminStats = asyncHandler(async (req, res) => {
  const stats = await complaintService.adminStats();
  return ok(res, 'OK', stats);
});
