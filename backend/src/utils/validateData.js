const Joi = require('joi');

/**
 * ========== INVENTORY ==========
 */

// Full validation for creating inventory
const validateInventoryItem = (data) => {
  const supplierSchema = Joi.object({
    name: Joi.string().required(),
    contactPerson: Joi.string().allow('', null),
    email: Joi.string().email().allow('', null),
    phone: Joi.string().allow('', null),
    address: Joi.string().allow('', null),
  });

  const schema = Joi.object({
    itemName: Joi.string().required().trim(),
    category: Joi.string().required().trim(),
    quantity: Joi.number().min(0).required(),
    unitPrice: Joi.number().min(0).required(),
    supplier: supplierSchema.required(),
    location: Joi.string().required().trim(),
    condition: Joi.string().valid('New', 'Good', 'Fair', 'Poor').required(),
    reorderLevel: Joi.number().min(1).required(),
    sku: Joi.string().required().trim(),
    description: Joi.string().allow('', null),
    isActive: Joi.boolean(),
  });

  return schema.validate(data);
};

// Partial validation for updating inventory
const validateInventoryUpdate = (data) => {
  const supplierSchema = Joi.object({
    name: Joi.string(),
    contactPerson: Joi.string().allow('', null),
    email: Joi.string().email().allow('', null),
    phone: Joi.string().allow('', null),
    address: Joi.string().allow('', null),
  });

  const schema = Joi.object({
    itemName: Joi.string().trim(),
    category: Joi.string().trim(),
    quantity: Joi.number().min(0),
    unitPrice: Joi.number().min(0),
    supplier: supplierSchema,
    location: Joi.string().trim(),
    condition: Joi.string().valid('New', 'Good', 'Fair', 'Poor'),
    reorderLevel: Joi.number().min(1),
    sku: Joi.string().trim(),
    description: Joi.string().allow('', null),
    isActive: Joi.boolean(),
  });

  return schema.validate(data);
};

const validateMaintenanceEntry = (data) => {
  const schema = Joi.object({
    date: Joi.date().default(Date.now),
    description: Joi.string().required(),
    cost: Joi.number().min(0).required(),
    performedBy: Joi.string().required(),
  });

  return schema.validate(data);
};

/**
 * ========== AUTH ==========
 */
const validateUserRegistration = (data) => {
  const schema = Joi.object({
    name: Joi.string().required().trim(),
    email: Joi.string().email().required().lowercase().trim(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('employee', 'admin'),
  });

  return schema.validate(data);
};

const validateUserLogin = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required().lowercase().trim(),
    password: Joi.string().required(),
  });

  return schema.validate(data);
};

/**
 * ========== VENDORS ==========
 */

const addressSchema = Joi.object({
  line1: Joi.string().required(),
  line2: Joi.string().allow('', null),
  city: Joi.string().allow('', null),
  state: Joi.string().allow('', null),
  postalCode: Joi.string().allow('', null),
  country: Joi.string().default('IN'),
});

const contactSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().allow('', null),
  phone: Joi.string().allow('', null),
  designation: Joi.string().allow('', null),
});

const vendorBase = {
  name: Joi.string().required().trim(),
  email: Joi.string().email().allow('', null).lowercase().trim(),
  phone: Joi.string().allow('', null),
  gstin: Joi.string().allow('', null),
  vatId: Joi.string().allow('', null),
  billingAddress: addressSchema.optional(),
  shippingAddress: addressSchema.optional(),
  contacts: Joi.array().items(contactSchema).default([]),
  defaultCurrency: Joi.string().default('INR'),
  paymentTermsDays: Joi.number().min(0).default(0),
  preferredShippingMethod: Joi.string().allow('', null),
  leadTimeDays: Joi.number().min(0).default(0),
  status: Joi.string().valid('active', 'inactive', 'blacklisted').default('active'),
  isPreferred: Joi.boolean().default(false),
  notes: Joi.string().allow('', null),
};

const validateVendorCreate = (data) => {
  return Joi.object(vendorBase).validate(data);
};

const validateVendorUpdate = (data) => {
  // All fields optional on update
  return Joi.object(
    Object.fromEntries(Object.entries(vendorBase).map(([k, v]) => [k, v.optional()]))
  ).validate(data);
};

const validateVendorPriceLine = (data) => {
  const schema = Joi.object({
    sku: Joi.string().required().trim(),
    item: Joi.string().regex(/^[a-f\d]{24}$/i).allow(null), // optional ObjectId
    price: Joi.number().min(0).required(),
    currency: Joi.string().default('INR'),
    minQty: Joi.number().integer().min(1).default(1),
    validFrom: Joi.date().default(Date.now),
    validTo: Joi.date().optional().allow(null),
    leadTimeDays: Joi.number().min(0).default(0),
    notes: Joi.string().allow('', null),
    isActive: Joi.boolean().default(true),
  });

  return schema.validate(data);
};

const validateVendorPriceQuoteQuery = (query) => {
  const schema = Joi.object({
    sku: Joi.string().required().trim(),
    qty: Joi.number().integer().min(1).default(1),
    on: Joi.date().default(Date.now),
  });

  return schema.validate(query);
};
/**
 * ========== PURCHASE ORDERS ==========
 */
const validatePOCreate = (data) => {
  const itemSchema = Joi.object({
    sku: Joi.string().required(),
    item: Joi.string().regex(/^[a-f\d]{24}$/i).allow(null),
    description: Joi.string().allow('', null),
    quantity: Joi.number().min(1).required(),
    unitPrice: Joi.number().min(0).required(),
    currency: Joi.string().default('INR'),
    receivedQty: Joi.number().min(0).default(0),
  });

  const schema = Joi.object({
    vendor: Joi.string().regex(/^[a-f\d]{24}$/i).required(),
    poNumber: Joi.string().required().trim(),
    items: Joi.array().items(itemSchema).min(1).required(),
    orderDate: Joi.date().default(Date.now),
    expectedDate: Joi.date().optional(),
    currency: Joi.string().default('INR'),
    paymentTermsDays: Joi.number().min(0).default(0),
    isDropShip: Joi.boolean().default(false),
    notes: Joi.string().allow('', null),
  });

  return schema.validate(data);
};

const validatePOUpdate = (data) => {
  const itemSchema = Joi.object({
    sku: Joi.string().optional(),
    item: Joi.string().regex(/^[a-f\d]{24}$/i).allow(null).optional(),
    description: Joi.string().allow('', null).optional(),
    quantity: Joi.number().min(1).optional(),
    unitPrice: Joi.number().min(0).optional(),
    currency: Joi.string().optional(),
    receivedQty: Joi.number().min(0).optional(),
  });

  const schema = Joi.object({
    vendor: Joi.string().regex(/^[a-f\d]{24}$/i).optional(),
    poNumber: Joi.string().optional().trim(),
    items: Joi.array().items(itemSchema).min(1).optional(),
    orderDate: Joi.date().optional(),
    expectedDate: Joi.date().optional(),
    currency: Joi.string().optional(),
    paymentTermsDays: Joi.number().min(0).optional(),
    isDropShip: Joi.boolean().optional(),
    notes: Joi.string().allow('', null).optional(),
    status: Joi.string().valid('draft', 'open', 'partially_received', 'received', 'cancelled').optional(),
  });

  return schema.validate(data);
};

const validatePOReceive = (data) => {
  const schema = Joi.object({
    items: Joi.array()
      .items(
        Joi.object({
          sku: Joi.string().required(),
          receivedQty: Joi.number().min(1).required(),
        })
      )
      .min(1)
      .required(),
  });

  return schema.validate(data);
};
// Order validation
const orderValidation = (data) => {
  const schema = Joi.object({
    customerName: Joi.string().required(),
    customerEmail: Joi.string().email().allow(''),
    shippingAddress: Joi.string().required(),
    billingAddress: Joi.string().required(),
    currency: Joi.string().default('USD'),
    items: Joi.array().items(
      Joi.object({
        inventory: Joi.string().required(),
        quantity: Joi.number().min(1).required(),
        price: Joi.number().required(),
        tax: Joi.number().default(0),
      })
    ).min(1).required(),
  });

  return schema.validate(data);
};


module.exports = {
  // inventory
  validateInventoryItem,
  validateInventoryUpdate,
  validateMaintenanceEntry,

  // auth
  validateUserRegistration,
  validateUserLogin,

  // vendors
  validateVendorCreate,
  validateVendorUpdate,
  validateVendorPriceLine,
  validateVendorPriceQuoteQuery,

  // PO
  validatePOCreate,
  validatePOUpdate,
  validatePOReceive,

  // order
  orderValidation,
};
