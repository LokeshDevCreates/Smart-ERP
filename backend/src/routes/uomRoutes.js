const express = require('express');
const router = express.Router();
const uomController = require('../controllers/uomController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// UoM management
router.post('/', protect, authorize('admin', 'employee'), uomController.createUoM);
router.get('/', protect, uomController.getUoMs);
router.get('/:id', protect, uomController.getUoMById);
router.put('/:id', protect, authorize('admin', 'manager'), uomController.updateUoM);
router.delete('/:id', protect, authorize('admin'), uomController.deleteUoM);

module.exports = router;
