const asyncHandler = require('express-async-handler');
const Inventory = require('../models/Inventory');
const { validateInventoryItem, validateMaintenanceEntry , validateInventoryUpdate} = require('../utils/validateData');

/**
 * @desc    Get all inventory items
 * @route   GET /api/inventory
 * @access  Private
 */
const getInventoryItems = asyncHandler(async (req, res) => {
  // Setup pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;
  
  // Setup query object
  const queryObj = { user: req.user._id };
  
  // Filter by category if provided
  if (req.query.category) {
    queryObj.category = req.query.category;
  }
  
  // Filter by search term if provided
  if (req.query.search) {
    queryObj.itemName = { $regex: req.query.search, $options: 'i' };
  }
  
  // Filter by stock status if provided
  if (req.query.stockStatus === 'low') {
    // Find items where quantity <= reorderLevel
    queryObj.$expr = { $lte: ['$quantity', '$reorderLevel'] };
  }

  // Execute query with pagination
  const items = await Inventory.find(queryObj)
    .sort({ createdAt: -1 })
    .skip(startIndex)
    .limit(limit);

  // Get total count for pagination
  const total = await Inventory.countDocuments(queryObj);

  // Send response
  res.status(200).json({
    success: true,
    count: items.length,
    total,
    pagination: {
      current: page,
      totalPages: Math.ceil(total / limit),
      limit,
    },
    data: items,
  });
});

/**
 * @desc    Get single inventory item
 * @route   GET /api/inventory/:id
 * @access  Private
 */
const getInventoryItem = asyncHandler(async (req, res) => {
  const item = await Inventory.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!item) {
    res.status(404);
    throw new Error('Inventory item not found');
  }

  res.status(200).json({
    success: true,
    data: item,
  });
});

/**
 * @desc    Create new inventory item
 * @route   POST /api/inventory
 * @access  Private
 */
const createInventoryItem = asyncHandler(async (req, res) => {
  // Validate request data
  const { error, value } = validateInventoryItem(req.body);
  
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  // Check if SKU already exists
  const existingSku = await Inventory.findOne({ sku: value.sku });
  if (existingSku) {
    res.status(400);
    throw new Error('Item with this SKU already exists');
  }

  // Create inventory item
  const item = await Inventory.create({
    ...value,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    data: item,
  });
});

/**
 * @desc    Update inventory item
 * @route   PUT /api/inventory/:id
 * @access  Private
 */
const updateInventoryItem = asyncHandler(async (req, res) => {
  // Find item first
  let item = await Inventory.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!item) {
    res.status(404);
    throw new Error('Inventory item not found');
  }

  // Validate request data
  const { error, value } = validateInventoryUpdate(req.body);
  
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  // Check if updating SKU and if it already exists
  if (value.sku !== item.sku) {
    const existingSku = await Inventory.findOne({ sku: value.sku });
    if (existingSku) {
      res.status(400);
      throw new Error('Item with this SKU already exists');
    }
  }

  // Update item
  item = await Inventory.findByIdAndUpdate(
    req.params.id,
    { ...value },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    data: item,
  });
});

/**
 * @desc    Delete inventory item
 * @route   DELETE /api/inventory/:id
 * @access  Private
 */
const deleteInventoryItem = asyncHandler(async (req, res) => {
  const item = await Inventory.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!item) {
    res.status(404);
    throw new Error('Inventory item not found');
  }

  await item.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
    message: 'Inventory item removed',
  });
});

/**
 * @desc    Update inventory stock levels
 * @route   PATCH /api/inventory/:id/stock
 * @access  Private
 */
const updateStockLevel = asyncHandler(async (req, res) => {
  // Validate request
  if (!req.body.quantity && req.body.quantity !== 0) {
    res.status(400);
    throw new Error('Please provide a quantity');
  }

  // Find item
  let item = await Inventory.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!item) {
    res.status(404);
    throw new Error('Inventory item not found');
  }

  // Update stock level
  item = await Inventory.findByIdAndUpdate(
    req.params.id,
    { quantity: req.body.quantity },
    { new: true, runValidators: true }
  );

  // Check if stock is below reorder level and include alert
  const needsReorder = item.needsReorder();

  res.status(200).json({
    success: true,
    data: item,
    alert: needsReorder ? 'Stock level is below reorder threshold' : null,
  });
});

/**
 * @desc    Add maintenance history entry
 * @route   POST /api/inventory/:id/maintenance
 * @access  Private
 */
const addMaintenanceRecord = asyncHandler(async (req, res) => {
  // Validate maintenance data
  const { error, value } = validateMaintenanceEntry(req.body);
  
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  // Find item
  let item = await Inventory.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!item) {
    res.status(404);
    throw new Error('Inventory item not found');
  }

  // Add maintenance record
  item = await Inventory.findByIdAndUpdate(
    req.params.id,
    { $push: { maintenanceHistory: value } },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    data: item.maintenanceHistory,
  });
});

/**
 * @desc    Get low stock items
 * @route   GET /api/inventory/reports/low-stock
 * @access  Private
 */
const getLowStockItems = asyncHandler(async (req, res) => {
  // Find items where quantity <= reorderLevel
  const items = await Inventory.find({
    user: req.user._id,
    $expr: { $lte: ['$quantity', '$reorderLevel'] },
  }).sort({ quantity: 1 });

  res.status(200).json({
    success: true,
    count: items.length,
    data: items,
  });
});

/**
 * @desc    Get inventory valuation
 * @route   GET /api/inventory/reports/valuation
 * @access  Private
 */
const getInventoryValuation = asyncHandler(async (req, res) => {
  // Aggregate to calculate total value
  const result = await Inventory.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id: null,
        totalItems: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
        totalValue: { $sum: { $multiply: ['$quantity', '$unitPrice'] } },
      },
    },
  ]);

  // Get category breakdown
  const categoryValuation = await Inventory.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id: '$category',
        itemCount: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
        value: { $sum: { $multiply: ['$quantity', '$unitPrice'] } },
      },
    },
    { $sort: { value: -1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      summary: result.length ? result[0] : { totalItems: 0, totalQuantity: 0, totalValue: 0 },
      categoryBreakdown: categoryValuation,
    },
  });
});

/**
 * @desc    Get category-wise item count
 * @route   GET /api/inventory/reports/category-count
 * @access  Private
 */
const getCategoryCount = asyncHandler(async (req, res) => {
  const categories = await Inventory.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories,
  });
});

module.exports = {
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
};