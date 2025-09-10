const express = require('express');
const router = express.Router();
const {
  createWarehouse,
  getWarehouses,
  getWarehouse,
  updateWarehouse,
  deleteWarehouse,
  assignInventory,
  transferStock,
} = require('../controllers/warehouseController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// CRUD routes
router.route('/')
  .post(createWarehouse)   // create warehouse
  .get(getWarehouses);    // get all warehouses

router.route('/:id')
  .get(getWarehouse)      // get single warehouse
  .put(updateWarehouse)   // update warehouse
  .delete(authorize('admin'), deleteWarehouse); // delete warehouse (admin only)

// Assign inventory to warehouse
router.post('/:id/assign', assignInventory);

// Transfer stock between warehouses
router.post('/transfer', transferStock);

module.exports = router;
