const mongoose = require('mongoose');

// Maintenance history schema (sub-document)
const maintenanceHistorySchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    description: {
      type: String,
      required: true,
    },
    cost: {
      type: Number,
      required: true,
    },
    performedBy: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Supplier schema (sub-document)
const supplierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  contactPerson: {
    type: String,
  },
  email: {
    type: String,
  },
  phone: {
    type: String,
  },
  address: {
    type: String,
  },
});

// Main inventory schema
const inventorySchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: [true, 'Please add an item name'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please add a category'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Please add a quantity'],
      min: [0, 'Quantity cannot be negative'],
    },
    unitPrice: {
      type: Number,
      required: [true, 'Please add a unit price'],
      min: [0, 'Price cannot be negative'],
    },
    supplier: supplierSchema,
    location: {
      type: String,
      required: [true, 'Please add a storage location'],
      trim: true,
    },
    condition: {
      type: String,
      required: true,
      enum: ['New', 'Good', 'Fair', 'Poor'],
      default: 'New',
    },
    maintenanceHistory: [maintenanceHistorySchema],
    reorderLevel: {
      type: Number,
      required: true,
      default: 10,
      min: [1, 'Reorder level must be at least 1'],
    },
    sku: {
      type: String,
      unique: true,
      required: [true, 'Please add a SKU'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for total value
inventorySchema.virtual('totalValue').get(function () {
  return this.quantity * this.unitPrice;
});

// Virtual for stock status
inventorySchema.virtual('stockStatus').get(function () {
  if (this.quantity <= this.reorderLevel) {
    return 'Low';
  }
  return 'OK';
});

// Method to check if item needs reordering
inventorySchema.methods.needsReorder = function () {
  return this.quantity <= this.reorderLevel;
};

// Set virtuals to be included in JSON output
inventorySchema.set('toJSON', { virtuals: true });
inventorySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Inventory', inventorySchema);