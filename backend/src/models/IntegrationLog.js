const mongoose = require('mongoose');

const integrationLogSchema = new mongoose.Schema({
  serviceName: { type: String, required: true },      // e.g., "Stripe", "DHL"
  endpoint: { type: String, required: true },        // API endpoint or action
  payload: { type: mongoose.Schema.Types.Mixed },    // Request payload
  response: { type: mongoose.Schema.Types.Mixed },   // API response
  status: { type: String, enum: ['success', 'failure'], required: true },
  error: { type: String },                           // Error message if any
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('IntegrationLog', integrationLogSchema);
