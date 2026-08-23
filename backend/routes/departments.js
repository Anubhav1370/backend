const express = require('express');
const { asyncHandler, ok } = require('../utils/http');
const complaintService = require('../services/complaintService');

const router = express.Router();
router.get('/', asyncHandler(async (req, res) => {
  const departments = await complaintService.listDepartments();
  return ok(res, 'OK', { departments });
}));
module.exports = router;
