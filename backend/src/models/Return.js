const mongoose = require('mongoose');

const returnSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // or Customer if you create a dedicated Customer model
    required: true,
  },
  items: [
    {
      inventoryItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Inventory',
        required: true,
      },
      quantity: { type: Number, required: true },
      reason: { type: String, enum: ['Damaged', 'Wrong Item', 'Customer Dissatisfied', 'Other'] },
    },
  ],
  returnType: {
    type: String,
    enum: ['Refund', 'Credit Note', 'Replacement'],
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Completed'],
    default: 'Pending',
  },
  refundAmount: { type: Number, default: 0 },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, { timestamps: true });

module.exports = mongoose.model('Return', returnSchema);
