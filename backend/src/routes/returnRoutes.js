const express = require('express');
const router = express.Router();
const returnController = require('../controllers/returnController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Routes for returns
router.post('/', protect, authorize('admin', 'Manager'), returnController.createReturn);
router.get('/', protect, authorize('admin', 'Manager'), returnController.getReturns);
router.get('/:id', protect, returnController.getReturnById);
router.put('/:id/status', protect, authorize('admin', 'Manager'), returnController.updateReturnStatus);

module.exports = router;
