const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  deleteOrder,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validateMiddleware');
// All orders routes
router.route('/')
  .post(protect, createOrder)   // create order
  .get(protect, admin, getOrders); // get all orders (admin only)

router.route('/:id')
  .get(protect, getOrder)          // get single order
  .delete(protect, admin, deleteOrder); // delete order (admin)

router.route('/:id/status')
  .put(protect, updateOrderStatus); // update order status/payment/returns

module.exports = router;
