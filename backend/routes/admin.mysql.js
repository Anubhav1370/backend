const express = require('express');
const ctrl = require('../controllers/complaintController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireRole('ADMIN'));
router.get('/stats', ctrl.adminStats);
module.exports = router;
