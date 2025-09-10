const mongoose = require('mongoose');

const serialBatchSchema = new mongoose.Schema({
  inventoryItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Inventory',
    required: true,
  },
  batchNumber: {
    type: String,
    required: true,
  },
  serialNumbers: [
    {
      type: String,
      unique: true, // each serial number must be unique
    }
  ],
  expiryDate: {
    type: Date,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  status: {
    type: String,
    enum: ['Active', 'Expired', 'Recalled', 'Consumed'],
    default: 'Active',
  }
}, { timestamps: true });

module.exports = mongoose.model('SerialBatch', serialBatchSchema);
