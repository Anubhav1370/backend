const express = require('express');
const ctrl = require('../controllers/complaintController');
const staffCtrl = require('../controllers/staffController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireRole('ADMIN'));
router.get('/stats', ctrl.adminStats);
router.get('/staff', staffCtrl.list);
router.post('/staff', staffCtrl.create);
router.patch('/staff/:id', staffCtrl.setActive);
module.exports = router;
