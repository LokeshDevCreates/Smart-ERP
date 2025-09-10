const mongoose = require('mongoose');

const poItemSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true },
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory' },
    description: { type: String, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    receivedQty: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const purchaseOrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },

    poNumber: { type: String, required: true, unique: true, trim: true },

    items: [poItemSchema],

    status: {
      type: String,
      enum: ['draft', 'submitted', 'approved', 'partially_received', 'received', 'cancelled'],
      default: 'draft',
    },

    orderDate: { type: Date, default: Date.now },
    expectedDate: { type: Date },

    currency: { type: String, default: 'INR' },
    paymentTermsDays: { type: Number, default: 0 },

    totalAmount: { type: Number, default: 0 },
    receivedAmount: { type: Number, default: 0 },

    isDropShip: { type: Boolean, default: false },

    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

// Calculate total before save
purchaseOrderSchema.pre('save', function (next) {
  this.totalAmount = this.items.reduce(
    (sum, i) => sum + i.quantity * i.unitPrice,
    0
  );
  this.receivedAmount = this.items.reduce(
    (sum, i) => sum + (i.receivedQty || 0) * i.unitPrice,
    0
  );
  next();
});

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
