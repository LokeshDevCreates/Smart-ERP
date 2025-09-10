const mongoose = require('mongoose');

const uomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true, // e.g., "carton", "box", "piece"
  },
  baseUnit: {
    type: String,
    required: true, // e.g., "piece", "ml"
  },
  conversionFactor: {
    type: Number,
    required: true, // how many base units = 1 of this UoM
  },
  description: {
    type: String,
  }
}, { timestamps: true });

module.exports = mongoose.model('UoM', uomSchema);
