const asyncHandler = require('express-async-handler');
const PurchaseOrder = require('../models/PurchaseOrder');
const Inventory = require('../models/Inventory');
const Vendor = require('../models/Vendor');
const {
  validatePOCreate,
  validatePOUpdate,
  validatePOReceive,
} = require('../utils/validateData');

/**
 * @desc Create a Purchase Order
 * @route POST /api/procurement
 * @access Private
 */
const createPO = asyncHandler(async (req, res) => {
  const { error, value } = validatePOCreate(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  // Ensure vendor exists
  const vendor = await Vendor.findOne({ _id: value.vendor, user: req.user._id });
  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found');
  }

  const po = await PurchaseOrder.create({
    ...value,
    user: req.user._id,
  });

  res.status(201).json({ success: true, data: po });
});

/**
 * @desc Get all Purchase Orders
 * @route GET /api/procurement
 * @access Private
 */
const getPOs = asyncHandler(async (req, res) => {
  const pos = await PurchaseOrder.find({ user: req.user._id })
    .populate('vendor', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, count: pos.length, data: pos });
});

/**
 * @desc Get single Purchase Order
 * @route GET /api/procurement/:id
 * @access Private
 */
const getPO = asyncHandler(async (req, res) => {
  const po = await PurchaseOrder.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('vendor', 'name email');

  if (!po) {
    res.status(404);
    throw new Error('Purchase Order not found');
  }

  res.status(200).json({ success: true, data: po });
});

/**
 * @desc Update a Purchase Order
 * @route PUT /api/procurement/:id
 * @access Private
 */
const updatePO = asyncHandler(async (req, res) => {
  const { error, value } = validatePOUpdate(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  let po = await PurchaseOrder.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!po) {
    res.status(404);
    throw new Error('Purchase Order not found');
  }

  po = await PurchaseOrder.findByIdAndUpdate(req.params.id, value, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, data: po });
});

/**
 * @desc Delete a Purchase Order
 * @route DELETE /api/procurement/:id
 * @access Private/Admin
 */
const deletePO = asyncHandler(async (req, res) => {
  const po = await PurchaseOrder.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!po) {
    res.status(404);
    throw new Error('Purchase Order not found');
  }

  await po.deleteOne();
  res.status(200).json({ success: true, message: 'Purchase Order removed' });
});

/**
 * @desc Receive items into Inventory
 * @route PATCH /api/procurement/:id/receive
 * @access Private
 */
const receivePO = asyncHandler(async (req, res) => {
  const { error, value } = validatePOReceive(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  const po = await PurchaseOrder.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!po) {
    res.status(404);
    throw new Error('Purchase Order not found');
  }

  // Update received qty
  value.items.forEach((recv) => {
    const item = po.items.find((i) => i.sku === recv.sku);
    if (item) {
      item.receivedQty += recv.receivedQty;
      if (item.receivedQty > item.quantity) {
        item.receivedQty = item.quantity;
      }
    }
  });

  // Update status
  const fullyReceived = po.items.every((i) => i.receivedQty >= i.quantity);
  const partiallyReceived = po.items.some((i) => i.receivedQty > 0);

  if (fullyReceived) po.status = 'received';
  else if (partiallyReceived) po.status = 'partially_received';

  // Save PO
  await po.save();

  // Update Inventory stock
  for (const recv of value.items) {
    const invItem = await Inventory.findOne({ sku: recv.sku, user: req.user._id });
    if (invItem) {
      invItem.quantity += recv.receivedQty;
      await invItem.save();
    }
  }

  res.status(200).json({ success: true, data: po });
});

module.exports = {
  createPO,
  getPOs,
  getPO,
  updatePO,
  deletePO,
  receivePO,
};
