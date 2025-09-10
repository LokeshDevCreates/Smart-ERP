const express = require('express');
const router = express.Router();

const {
  createVendor,
  getVendors,
  getVendor,
  updateVendor,
  deleteVendor,
  updateVendorStatus,
  listVendorPrices,
  addVendorPrice,
  updateVendorPrice,
  deleteVendorPrice,
  getVendorBestPrice,
} = require('../controllers/vendorController');

const { protect, authorize } = require('../middleware/authMiddleware');

// All vendor routes are protected
router.use(protect);

// Vendor master
router.route('/').get(getVendors).post(createVendor);
router.route('/:id').get(getVendor).put(updateVendor).delete(authorize('admin'), deleteVendor);

// Status / preferred toggle
router.patch('/:id/status', updateVendorStatus);

// Price list CRUD
router.get('/:id/prices', listVendorPrices);
router.post('/:id/prices', addVendorPrice);
router.put('/:id/prices/:priceId', updateVendorPrice);
router.delete('/:id/prices/:priceId', deleteVendorPrice);

// Best price quote helper
router.get('/:id/prices/quote', getVendorBestPrice);

module.exports = router;
