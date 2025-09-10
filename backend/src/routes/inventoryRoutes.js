const express = require('express');
const router = express.Router();
const {
  getInventoryItems,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  updateStockLevel,
  addMaintenanceRecord,
  getLowStockItems,
  getInventoryValuation,
  getCategoryCount,
} = require('../controllers/inventoryController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Apply authentication middleware to all routes
router.use(protect);

// Reports routes
router.get('/reports/low-stock', getLowStockItems);
router.get('/reports/valuation', getInventoryValuation);
router.get('/reports/category-count', getCategoryCount);
// Main inventory routes
router
  .route('/')
  .get(getInventoryItems)
  .post(createInventoryItem);

router
  .route('/:id')
  .get(getInventoryItem)
  .put(updateInventoryItem)
  .delete(authorize('admin'), deleteInventoryItem); // Only admin can delete

// Stock level update route
router.patch('/:id/stock', updateStockLevel);

// Maintenance history route
router.post('/:id/maintenance', addMaintenanceRecord);

module.exports = router;