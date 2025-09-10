const UoM = require('../models/UoM');

// 📌 Create UoM
exports.createUoM = async (req, res, next) => {
  try {
    const uom = new UoM(req.body);
    await uom.save();
    res.status(201).json({ success: true, data: uom });
  } catch (error) {
    next(error);
  }
};

// 📌 Get all UoMs
exports.getUoMs = async (req, res, next) => {
  try {
    const uoms = await UoM.find();
    res.json({ success: true, data: uoms });
  } catch (error) {
    next(error);
  }
};

// 📌 Get single UoM
exports.getUoMById = async (req, res, next) => {
  try {
    const uom = await UoM.findById(req.params.id);
    if (!uom) return res.status(404).json({ success: false, message: 'UoM not found' });
    res.json({ success: true, data: uom });
  } catch (error) {
    next(error);
  }
};

// 📌 Update UoM
exports.updateUoM = async (req, res, next) => {
  try {
    const uom = await UoM.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!uom) return res.status(404).json({ success: false, message: 'UoM not found' });
    res.json({ success: true, data: uom });
  } catch (error) {
    next(error);
  }
};

// 📌 Delete UoM
exports.deleteUoM = async (req, res, next) => {
  try {
    const uom = await UoM.findByIdAndDelete(req.params.id);
    if (!uom) return res.status(404).json({ success: false, message: 'UoM not found' });
    res.json({ success: true, message: 'UoM deleted successfully' });
  } catch (error) {
    next(error);
  }
};
