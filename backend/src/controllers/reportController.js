const asyncHandler = require('express-async-handler');
const Inventory = require('../models/Inventory');
const Warehouse = require('../models/Warehouse');
const Order = require('../models/Order');
const PurchaseOrder = require('../models/PurchaseOrder');

/**
 * @desc    Get inventory valuation (total, per category, per warehouse)
 * @route   GET /api/reports/inventory-valuation
 * @access  Private
 */
const getInventoryValuation = asyncHandler(async (req, res) => {
  // Total valuation
  const totalValuation = await Inventory.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id: null,
        totalValue: { $sum: { $multiply: ['$quantity', '$unitPrice'] } },
        totalItems: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
      },
    },
  ]);

  // Category-wise
  const categoryValuation = await Inventory.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id: '$category',
        value: { $sum: { $multiply: ['$quantity', '$unitPrice'] } },
        totalQuantity: { $sum: '$quantity' },
        itemCount: { $sum: 1 },
      },
    },
    { $sort: { value: -1 } },
  ]);

  // Warehouse-wise
  const warehouseValuation = await Warehouse.aggregate([
    { $match: { user: req.user._id } },
    { $unwind: '$inventory' },
    {
      $lookup: {
        from: 'inventories',
        localField: 'inventory.item',
        foreignField: '_id',
        as: 'itemDetails',
      },
    },
    { $unwind: '$itemDetails' },
    {
      $group: {
        _id: '$name',
        totalValue: { $sum: { $multiply: ['$inventory.quantity', '$itemDetails.unitPrice'] } },
        totalQuantity: { $sum: '$inventory.quantity' },
        items: { $push: '$itemDetails.itemName' },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: {
      total: totalValuation[0] || { totalValue: 0, totalQuantity: 0, totalItems: 0 },
      category: categoryValuation,
      warehouse: warehouseValuation,
    },
  });
});

/**
 * @desc    Low stock items
 * @route   GET /api/reports/low-stock
 * @access  Private
 */
const getLowStockItems = asyncHandler(async (req, res) => {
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
 * @desc    Sales report (orders)
 * @route   GET /api/reports/sales
 * @access  Private
 */
const getSalesReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const filter = { createdBy: req.user._id };
  if (startDate || endDate) filter.createdAt = {};
  if (startDate) filter.createdAt.$gte = new Date(startDate);
  if (endDate) filter.createdAt.$lte = new Date(endDate);

  const sales = await Order.aggregate([
    { $match: filter },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$totalAmount' },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: sales[0] || { totalOrders: 0, totalRevenue: 0 },
  });
});

/**
 * @desc    Purchase report (POs)
 * @route   GET /api/reports/purchases
 * @access  Private
 */
const getPurchaseReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const filter = { user: req.user._id };
  if (startDate || endDate) filter.createdAt = {};
  if (startDate) filter.createdAt.$gte = new Date(startDate);
  if (endDate) filter.createdAt.$lte = new Date(endDate);

  const purchases = await PurchaseOrder.aggregate([
    { $match: filter },
    {
      $group: {
        _id: null,
        totalPOs: { $sum: 1 },
        totalAmount: { $sum: { $sum: '$items.unitPrice' } }, // optional: can calculate more accurately
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: purchases[0] || { totalPOs: 0, totalAmount: 0 },
  });
});

/**
 * @desc    Stock aging report
 * @route   GET /api/reports/stock-aging
 * @access  Private
 */
const getStockAgingReport = asyncHandler(async (req, res) => {
  const items = await Inventory.aggregate([
    { $match: { user: req.user._id } },
    {
      $project: {
        itemName: 1,
        quantity: 1,
        unitPrice: 1,
        ageDays: {
          $trunc: {
            $divide: [{ $subtract: [new Date(), '$createdAt'] }, 1000 * 60 * 60 * 24],
          },
        },
      },
    },
    { $sort: { ageDays: -1 } },
  ]);

  res.status(200).json({
    success: true,
    count: items.length,
    data: items,
  });
});

module.exports = {
  getInventoryValuation,
  getLowStockItems,
  getSalesReport,
  getPurchaseReport,
  getStockAgingReport,
};
