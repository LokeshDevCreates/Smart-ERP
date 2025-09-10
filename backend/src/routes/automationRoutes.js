const express = require('express');
const router = express.Router();
const {
  getAutomationRules,
  createAutomationRule,
  updateAutomationRule,
  deleteAutomationRule,
  triggerRuleManually,
} = require('../controllers/automationController');

const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

router.route('/rules')
  .get(getAutomationRules)
  .post(createAutomationRule);

router.route('/rules/:id')
  .put(updateAutomationRule)
  .delete(deleteAutomationRule);

router.post('/trigger/:id', triggerRuleManually);

module.exports = router;
