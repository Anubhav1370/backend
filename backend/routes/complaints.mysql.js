const express = require('express');
const ctrl = require('../controllers/complaintController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/meta', ctrl.meta);
router.get('/departments', ctrl.departments);

router.use(requireAuth);

router.get('/', ctrl.list);
router.post('/', ctrl.upload.single('attachment'), ctrl.create);
router.get('/:id/attachment', ctrl.getAttachment);
router.get('/:id', ctrl.getOne);
router.put('/:id', requireRole('ADMIN'), ctrl.update);
router.delete('/:id', ctrl.remove);
router.put('/:id/status', requireRole('ADMIN'), ctrl.updateStatus);
router.patch('/:id/status', requireRole('ADMIN'), ctrl.updateStatus);
router.put('/:id/priority', requireRole('ADMIN'), ctrl.updatePriority);
router.patch('/:id/priority', requireRole('ADMIN'), ctrl.updatePriority);
router.post('/:id/comments', requireRole('ADMIN'), ctrl.addComment);

module.exports = router;
