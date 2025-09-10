const Inventory = require('../models/Inventory');
const { sendEmailNotification } = require('../utils/emailService');

/**
 * Executes an automation rule based on its type
 * @param {Object} rule - AutomationRule document
 * @returns {Object} result of execution
 */
const executeAutomationRule = async (rule) => {
  let result = null;

  switch (rule.actionType) {
    case 'LOW_STOCK_ALERT':
      // Use aggregation to compare quantity with reorderLevel
      const lowStockItems = await Inventory.aggregate([
        {
          $match: {
            $expr: { $lte: ['$quantity', '$reorderLevel'] }
          }
        }
      ]);

      // Send email notification if low-stock items exist
      if (lowStockItems.length > 0 && rule.actionParams?.email) {
        await sendEmailNotification({
          to: rule.actionParams.email,
          subject: `Low Stock Alert: ${lowStockItems.length} items`,
          text: `Items below reorder level: ${lowStockItems.map(i => i.itemName).join(', ')}`
        });
      }

      result = lowStockItems;
      break;

    case 'CUSTOM_FUNCTION':
      if (typeof rule.actionParams?.customFn === 'function') {
        result = await rule.actionParams.customFn();
      }
      break;

    default:
      result = { message: 'No action executed' };
      break;
  }

  return result;
};

module.exports = { executeAutomationRule };
