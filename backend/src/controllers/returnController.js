const Return = require('../models/Return');
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');

// 📌 Create a new return request
exports.createReturn = async (req, res, next) => {
  try {
    const returnRequest = new Return(req.body);
    await returnRequest.save();
    res.status(201).json({ success: true, data: returnRequest });
  } catch (error) {
    next(error);
  }
};

// 📌 Get all returns (with filters)
exports.getReturns = async (req, res, next) => {
  try {
    const returns = await Return.find()
      .populate('order customer items.inventoryItem');
    res.json({ success: true, data: returns });
  } catch (error) {
    next(error);
  }
};

// 📌 Get return by ID
exports.getReturnById = async (req, res, next) => {
  try {
    const returnRequest = await Return.findById(req.params.id)
      .populate('order customer items.inventoryItem');
    if (!returnRequest) {
      return res.status(404).json({ success: false, message: 'Return not found' });
    }
    res.json({ success: true, data: returnRequest });
  } catch (error) {
    next(error);
  }
};

// 📌 Update return status (approve/reject/complete)
exports.updateReturnStatus = async (req, res, next) => {
  try {
    const { status, refundAmount } = req.body;
    const returnRequest = await Return.findById(req.params.id);

    if (!returnRequest) {
      return res.status(404).json({ success: false, message: 'Return not found' });
    }

    returnRequest.status = status || returnRequest.status;
    if (refundAmount) returnRequest.refundAmount = refundAmount;

    await returnRequest.save();
    res.json({ success: true, data: returnRequest });
  } catch (error) {
    next(error);
  }
};
