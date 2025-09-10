const express = require('express');
const router = express.Router();
const {
  getInventoryValuation,
  getLowStockItems,
  getSalesReport,
  getPurchaseReport,
  getStockAgingReport,
} = require('../controllers/reportController');

const { protect } = require('../middleware/authMiddleware');

// Apply authentication to all routes
router.use(protect);

// Inventory & Warehouse reports
router.get('/inventory-valuation', getInventoryValuation);
router.get('/low-stock', getLowStockItems);
router.get('/stock-aging', getStockAgingReport);

// Sales & Purchase reports
router.get('/sales', getSalesReport);
router.get('/purchases', getPurchaseReport);

module.exports = router;
