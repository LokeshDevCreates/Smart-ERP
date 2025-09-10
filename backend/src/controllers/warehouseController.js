const asyncHandler = require('express-async-handler');
const Warehouse = require('../models/Warehouse');
const Inventory = require('../models/Inventory');

/**
 * @desc    Create new warehouse
 * @route   POST /api/warehouses
 * @access  Private
 */
const createWarehouse = asyncHandler(async (req, res) => {
  const { name, location, description } = req.body;

  const warehouse = await Warehouse.create({
    name,
    location,
    description,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    data: warehouse,
  });
});

/**
 * @desc    Get all warehouses
 * @route   GET /api/warehouses
 * @access  Private
 */
const getWarehouses = asyncHandler(async (req, res) => {
  const warehouses = await Warehouse.find({ user: req.user._id }).populate('inventory.item', 'itemName unitPrice');
  res.status(200).json({
    success: true,
    count: warehouses.length,
    data: warehouses,
  });
});

/**
 * @desc    Get single warehouse
 * @route   GET /api/warehouses/:id
 * @access  Private
 */
const getWarehouse = asyncHandler(async (req, res) => {
  const warehouse = await Warehouse.findOne({ _id: req.params.id, user: req.user._id }).populate('inventory.item', 'itemName unitPrice');
  if (!warehouse) {
    res.status(404);
    throw new Error('Warehouse not found');
  }
  res.status(200).json({ success: true, data: warehouse });
});

/**
 * @desc    Update warehouse
 * @route   PUT /api/warehouses/:id
 * @access  Private
 */
const updateWarehouse = asyncHandler(async (req, res) => {
  const { name, location, description } = req.body;

  let warehouse = await Warehouse.findOne({ _id: req.params.id, user: req.user._id });
  if (!warehouse) {
    res.status(404);
    throw new Error('Warehouse not found');
  }

  warehouse.name = name || warehouse.name;
  warehouse.location = location || warehouse.location;
  warehouse.description = description || warehouse.description;

  await warehouse.save();

  res.status(200).json({ success: true, data: warehouse });
});

/**
 * @desc    Delete warehouse
 * @route   DELETE /api/warehouses/:id
 * @access  Private
 */
const deleteWarehouse = asyncHandler(async (req, res) => {
  const warehouse = await Warehouse.findOne({ _id: req.params.id, user: req.user._id });
  if (!warehouse) {
    res.status(404);
    throw new Error('Warehouse not found');
  }

  await warehouse.remove();
  res.status(200).json({ success: true, message: 'Warehouse removed' });
});

/**
 * @desc    Assign inventory to warehouse
 * @route   POST /api/warehouses/:id/assign
 * @access  Private
 */
const assignInventory = asyncHandler(async (req, res) => {
  const { itemId, quantity } = req.body;

  const warehouse = await Warehouse.findOne({ _id: req.params.id, user: req.user._id });
  if (!warehouse) {
    res.status(404);
    throw new Error('Warehouse not found');
  }

  const inventoryItem = await Inventory.findById(itemId);
  if (!inventoryItem) {
    res.status(404);
    throw new Error('Inventory item not found');
  }

  // Check if item already exists in warehouse
  const existing = warehouse.inventory.find((i) => i.item.toString() === itemId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    warehouse.inventory.push({ item: itemId, quantity });
  }

  await warehouse.save();

  res.status(200).json({ success: true, data: warehouse.inventory });
});

/**
 * @desc    Transfer stock between warehouses
 * @route   POST /api/warehouses/transfer
 * @access  Private
 */
const transferStock = asyncHandler(async (req, res) => {
  const { fromWarehouseId, toWarehouseId, itemId, quantity } = req.body;

  const fromWarehouse = await Warehouse.findOne({ _id: fromWarehouseId, user: req.user._id });
  const toWarehouse = await Warehouse.findOne({ _id: toWarehouseId, user: req.user._id });
  if (!fromWarehouse || !toWarehouse) {
    res.status(404);
    throw new Error('One or both warehouses not found');
  }

  const fromItem = fromWarehouse.inventory.find((i) => i.item.toString() === itemId);
  if (!fromItem || fromItem.quantity < quantity) {
    res.status(400);
    throw new Error('Insufficient stock in source warehouse');
  }

  fromItem.quantity -= quantity;

  // Add to target warehouse
  const toItem = toWarehouse.inventory.find((i) => i.item.toString() === itemId);
  if (toItem) {
    toItem.quantity += quantity;
  } else {
    toWarehouse.inventory.push({ item: itemId, quantity });
  }

  await fromWarehouse.save();
  await toWarehouse.save();

  res.status(200).json({
    success: true,
    message: `Transferred ${quantity} units`,
    data: { fromWarehouse: fromWarehouse.inventory, toWarehouse: toWarehouse.inventory },
  });
});

module.exports = {
  createWarehouse,
  getWarehouses,
  getWarehouse,
  updateWarehouse,
  deleteWarehouse,
  assignInventory,
  transferStock,
};
