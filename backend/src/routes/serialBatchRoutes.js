const express = require('express');
const router = express.Router();
const serialBatchController = require('../controllers/serialBatchController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Routes for serial/batch tracking
router.post('/', protect, authorize('admin', 'manager'), serialBatchController.createBatch);
router.get('/', protect, authorize('admin', 'manager'), serialBatchController.getBatches);
router.get('/:id', protect, authorize('admin', 'manager'), serialBatchController.getBatchById);
router.put('/:id', protect, authorize('admin', 'manager'), serialBatchController.updateBatch);
router.delete('/:id', protect, authorize('admin'), serialBatchController.deleteBatch);

module.exports = router;
