const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const { orderValidation } = require('../utils/validateData');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { error } = orderValidation(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const { items, customerName, customerEmail, shippingAddress, billingAddress, currency } = req.body;

  let totalAmount = 0;

  // Check inventory availability
  for (const item of items) {
    const product = await Inventory.findById(item.inventory);
    if (!product) return res.status(404).json({ message: 'Inventory item not found' });
    if (product.quantity < item.quantity) return res.status(400).json({ message: `Insufficient stock for ${product.itemName}` });

    // Calculate total with tax
    const itemTotal = (item.price + (item.tax || 0)) * item.quantity;
    totalAmount += itemTotal;
  }

  const order = await Order.create({
    customerName,
    customerEmail,
    items,
    totalAmount,
    currency,
    shippingAddress,
    billingAddress,
    createdBy: req.user._id,
  });

  res.status(201).json(order);
});

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('items.inventory').populate('createdBy', 'name email');
  res.json(orders);
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('items.inventory').populate('createdBy', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, paymentStatus, returnReason } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (status) order.status = status;
  if (paymentStatus) order.paymentStatus = paymentStatus;
  if (returnReason) order.returnReason = returnReason;

  await order.save();
  res.json(order);
});

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private/Admin
const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  await order.remove();
  res.json({ message: 'Order deleted' });
});

module.exports = {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  deleteOrder,
}
