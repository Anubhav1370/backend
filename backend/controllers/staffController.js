const { asyncHandler, ok } = require('../utils/http');
const staffService = require('../services/staffService');

exports.list = asyncHandler(async (req, res) => {
  const staff = await staffService.listStaff(req.query);
  return ok(res, 'OK', { staff });
});

exports.create = asyncHandler(async (req, res) => {
  const staffMember = await staffService.createStaff(req.body);
  return ok(res, 'Staff member added successfully', { staffMember }, 201);
});

exports.setActive = asyncHandler(async (req, res) => {
  const staffMember = await staffService.setStaffActive(req.params.id, req.body.active);
  return ok(res, 'Staff member updated successfully', { staffMember });
});
