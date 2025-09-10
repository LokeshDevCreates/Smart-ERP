const SerialBatch = require('../models/SerialBatch');
const Inventory = require('../models/Inventory');

// 📌 Create a new batch/serial entry
exports.createBatch = async (req, res, next) => {
  try {
    const batch = new SerialBatch(req.body);
    await batch.save();
    res.status(201).json({ success: true, data: batch });
  } catch (error) {
    next(error);
  }
};

// 📌 Get all batches (with filters for expiry/active)
exports.getBatches = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.expired === 'true') filter.expiryDate = { $lt: new Date() };

    const batches = await SerialBatch.find(filter).populate('inventoryItem');
    res.json({ success: true, data: batches });
  } catch (error) {
    next(error);
  }
};

// 📌 Get batch by ID
exports.getBatchById = async (req, res, next) => {
  try {
    const batch = await SerialBatch.findById(req.params.id).populate('inventoryItem');
    if (!batch) return res.status(404).json({ success: false, message: 'Batch not found' });
    res.json({ success: true, data: batch });
  } catch (error) {
    next(error);
  }
};

// 📌 Update batch (e.g., mark expired/recalled)
exports.updateBatch = async (req, res, next) => {
  try {
    const batch = await SerialBatch.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!batch) return res.status(404).json({ success: false, message: 'Batch not found' });
    res.json({ success: true, data: batch });
  } catch (error) {
    next(error);
  }
};

// 📌 Delete batch
exports.deleteBatch = async (req, res, next) => {
  try {
    const batch = await SerialBatch.findByIdAndDelete(req.params.id);
    if (!batch) return res.status(404).json({ success: false, message: 'Batch not found' });
    res.json({ success: true, message: 'Batch deleted successfully' });
  } catch (error) {
    next(error);
  }
};
