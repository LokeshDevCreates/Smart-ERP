const express = require('express');
const router = express.Router();
const {
  createPO,
  getPOs,
  getPO,
  updatePO,
  deletePO,
  receivePO,
} = require('../controllers/procurementController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All procurement routes are protected
router.use(protect);

router.route('/')
  .get(getPOs)
  .post(createPO);

router.route('/:id')
  .get(getPO)
  .put(updatePO)
  .delete(authorize('admin'), deletePO);

router.patch('/:id/receive', receivePO);

module.exports = router;
