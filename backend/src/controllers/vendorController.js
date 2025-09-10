const asyncHandler = require('express-async-handler');
const Vendor = require('../models/Vendor');
const {
  validateVendorCreate,
  validateVendorUpdate,
  validateVendorPriceLine,
  validateVendorPriceQuoteQuery,
} = require('../utils/validateData');

/**
 * @desc    Create vendor
 * @route   POST /api/vendors
 * @access  Private
 */
const createVendor = asyncHandler(async (req, res) => {
  const { error, value } = validateVendorCreate(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  const vendor = await Vendor.create({
    ...value,
    user: req.user._id,
  });

  res.status(201).json({ success: true, data: vendor });
});

/**
 * @desc    Get vendors (list) with pagination, search, filters
 * @route   GET /api/vendors
 * @access  Private
 * @query   page, limit, search, status (active/inactive/blacklisted), preferred (true/false)
 */
const getVendors = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 100);
  const skip = (page - 1) * limit;

  const query = { user: req.user._id };

  if (req.query.status) {
    query.status = req.query.status;
  }

  if (typeof req.query.preferred !== 'undefined') {
    query.isPreferred = req.query.preferred === 'true';
  }

  if (req.query.search) {
    // Use text index if present
    query.$text = { $search: req.query.search };
  }

  const [data, total] = await Promise.all([
    Vendor.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Vendor.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: data.length,
    total,
    pagination: { current: page, totalPages: Math.ceil(total / limit), limit },
    data,
  });
});

/**
 * @desc    Get single vendor
 * @route   GET /api/vendors/:id
 * @access  Private
 */
const getVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findOne({ _id: req.params.id, user: req.user._id });

  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found');
  }

  res.status(200).json({ success: true, data: vendor });
});

/**
 * @desc    Update vendor
 * @route   PUT /api/vendors/:id
 * @access  Private
 */
const updateVendor = asyncHandler(async (req, res) => {
  const { error, value } = validateVendorUpdate(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  // Ensure vendor exists & belongs to user
  let vendor = await Vendor.findOne({ _id: req.params.id, user: req.user._id });
  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found');
  }

  vendor = await Vendor.findByIdAndUpdate(req.params.id, value, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, data: vendor });
});

/**
 * @desc    Delete vendor (admin only)
 * @route   DELETE /api/vendors/:id
 * @access  Private/Admin
 */
const deleteVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findOne({ _id: req.params.id, user: req.user._id });
  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found');
  }

  await vendor.deleteOne();
  res.status(200).json({ success: true, message: 'Vendor removed' });
});

/**
 * @desc    Toggle vendor status
 * @route   PATCH /api/vendors/:id/status
 * @access  Private
 * @body    { status: 'active'|'inactive'|'blacklisted', isPreferred?: boolean }
 */
const updateVendorStatus = asyncHandler(async (req, res) => {
  const allowed = ['active', 'inactive', 'blacklisted'];
  const { status, isPreferred } = req.body;

  if (status && !allowed.includes(status)) {
    res.status(400);
    throw new Error('Invalid status');
  }

  let vendor = await Vendor.findOne({ _id: req.params.id, user: req.user._id });
  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found');
  }

  if (typeof status !== 'undefined') vendor.status = status;
  if (typeof isPreferred !== 'undefined') vendor.isPreferred = !!isPreferred;

  await vendor.save();
  res.status(200).json({ success: true, data: vendor });
});

/**
 * ======== PRICE LIST ENDPOINTS ========
 */

/**
 * @desc    List price lines (filter by sku optional)
 * @route   GET /api/vendors/:id/prices
 * @access  Private
 */
const listVendorPrices = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findOne({ _id: req.params.id, user: req.user._id });
  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found');
  }

  const sku = req.query.sku?.trim();
  const lines = sku ? vendor.priceList.filter((p) => p.sku === sku) : vendor.priceList;

  res.status(200).json({ success: true, count: lines.length, data: lines });
});

/**
 * @desc    Add a price line (upsert if same sku/minQty/validFrom)
 * @route   POST /api/vendors/:id/prices
 * @access  Private
 */
const addVendorPrice = asyncHandler(async (req, res) => {
  const { error, value } = validateVendorPriceLine(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  let vendor = await Vendor.findOne({ _id: req.params.id, user: req.user._id });
  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found');
  }

  // A simple upsert rule: same sku + minQty + validFrom -> update
  const idx = vendor.priceList.findIndex(
    (p) =>
      p.sku === value.sku &&
      (p.minQty || 1) === (value.minQty || 1) &&
      new Date(p.validFrom).toISOString() === new Date(value.validFrom || Date.now()).toISOString()
  );

  if (idx > -1) {
    vendor.priceList[idx] = { ...vendor.priceList[idx]._doc, ...value };
  } else {
    vendor.priceList.push(value);
  }

  await vendor.save();
  res.status(201).json({ success: true, data: vendor.priceList });
});

/**
 * @desc    Update a specific price line
 * @route   PUT /api/vendors/:id/prices/:priceId
 * @access  Private
 */
const updateVendorPrice = asyncHandler(async (req, res) => {
  const { error, value } = validateVendorPriceLine(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  let vendor = await Vendor.findOne({ _id: req.params.id, user: req.user._id });
  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found');
  }

  const line = vendor.priceList.id(req.params.priceId);
  if (!line) {
    res.status(404);
    throw new Error('Price line not found');
  }

  Object.assign(line, value);
  await vendor.save();

  res.status(200).json({ success: true, data: line });
});

/**
 * @desc    Delete a price line
 * @route   DELETE /api/vendors/:id/prices/:priceId
 * @access  Private
 */
const deleteVendorPrice = asyncHandler(async (req, res) => {
  let vendor = await Vendor.findOne({ _id: req.params.id, user: req.user._id });
  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found');
  }

  const line = vendor.priceList.id(req.params.priceId);
  if (!line) {
    res.status(404);
    throw new Error('Price line not found');
  }

  line.deleteOne();
  await vendor.save();
  res.status(200).json({ success: true, message: 'Price line removed' });
});

/**
 * @desc    Get best price quote for a sku/qty at a date
 * @route   GET /api/vendors/:id/prices/quote?sku=XXX&qty=10&on=2025-09-01
 * @access  Private
 */
const getVendorBestPrice = asyncHandler(async (req, res) => {
  const { error, value } = validateVendorPriceQuoteQuery(req.query);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  const vendor = await Vendor.findOne({ _id: req.params.id, user: req.user._id });
  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found');
  }

  const best = vendor.getBestPrice(value);

  res.status(200).json({
    success: true,
    found: !!best,
    data: best,
  });
});

module.exports = {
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
};
