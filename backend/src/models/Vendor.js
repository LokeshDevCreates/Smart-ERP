const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    line1: { type: String, required: true },
    line2: { type: String },
    city: { type: String },
    state: { type: String },
    postalCode: { type: String },
    country: { type: String, default: 'IN' },
  },
  { _id: false }
);

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String },
    designation: { type: String },
  },
  { _id: false }
);

/**
 * Per-vendor price list line:
 * - sku (required) OR item (ObjectId) — we keep sku compulsory to work even without item linkage
 * - currency, minQty, date range (validFrom/validTo), leadTimeDays, notes
 */
const priceLineSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, index: true, trim: true },
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory' },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    minQty: { type: Number, default: 1, min: 1 },
    validFrom: { type: Date, default: Date.now },
    validTo: { type: Date }, // optional open-ended
    leadTimeDays: { type: Number, default: 0, min: 0 },
    notes: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const vendorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true, // tenant/owner
      index: true,
    },

    name: {
      type: String,
      required: [true, 'Please add a vendor name'],
      trim: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
    },

    phone: { type: String, trim: true },

    gstin: { type: String, trim: true }, // optional India-specific tax id
    vatId: { type: String, trim: true },

    billingAddress: addressSchema,
    shippingAddress: addressSchema,

    contacts: [contactSchema],

    // Commercials
    defaultCurrency: { type: String, default: 'INR' },
    paymentTermsDays: { type: Number, default: 0, min: 0 },
    preferredShippingMethod: { type: String, trim: true },
    leadTimeDays: { type: Number, default: 0, min: 0 },

    // Lifecycle
    status: {
      type: String,
      enum: ['active', 'inactive', 'blacklisted'],
      default: 'active',
      index: true,
    },
    isPreferred: { type: Boolean, default: false },

    // Price list
    priceList: [priceLineSchema],

    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

// Ensure vendor name unique per user (tenant)
vendorSchema.index({ user: 1, name: 1 }, { unique: true });
// Basic text search on name/email/phone
vendorSchema.index({ name: 'text', email: 'text', phone: 'text' });

/**
 * Return the "best" active price line for given sku/qty/date.
 * Best = valid on the date, active, minQty <= qty, lowest price (ties => highest minQty).
 */
vendorSchema.methods.getBestPrice = function ({ sku, qty = 1, on = new Date() }) {
  const onTs = new Date(on).getTime();

  const candidates = this.priceList.filter((pl) => {
    if (!pl.isActive) return false;
    if (pl.sku !== sku) return false;
    if (qty < (pl.minQty || 1)) return false;

    const fromOk = !pl.validFrom || new Date(pl.validFrom).getTime() <= onTs;
    const toOk = !pl.validTo || new Date(pl.validTo).getTime() >= onTs;
    return fromOk && toOk;
  });

  if (!candidates.length) return null;

  // Sort by price ASC, then minQty DESC, then newest
  candidates.sort((a, b) => {
    if (a.price !== b.price) return a.price - b.price;
    if ((b.minQty || 1) !== (a.minQty || 1)) return (b.minQty || 1) - (a.minQty || 1);
    return new Date(b.updatedAt) - new Date(a.updatedAt);
  });

  return candidates[0];
};

module.exports = mongoose.model('Vendor', vendorSchema);
