const mongoose = require('mongoose');

const automationRuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  triggerEvent: { type: String, required: true }, // e.g., "ORDER_CREATED", "LOW_STOCK"
  actionType: { type: String, required: true }, // e.g., "LOW_STOCK_ALERT", "CUSTOM_FUNCTION"
  conditions: { type: Object, default: {} }, // optional conditions
  actionParams: { type: Object, default: {} }, // e.g., email, webhook URL, custom function
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('AutomationRule', automationRuleSchema);
