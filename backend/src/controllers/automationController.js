const asyncHandler = require('express-async-handler');
const AutomationRule = require('../models/AutomationRule');
const { executeAutomationRule } = require('../services/automationService');

/**
 * @desc    Get all automation rules
 * @route   GET /api/automation/rules
 * @access  Private
 */
const getAutomationRules = asyncHandler(async (req, res) => {
  const rules = await AutomationRule.find({ user: req.user._id });
  res.status(200).json({ success: true, count: rules.length, data: rules });
});

/**
 * @desc    Create a new automation rule
 * @route   POST /api/automation/rules
 * @access  Private
 */
const createAutomationRule = asyncHandler(async (req, res) => {
  const { name, triggerEvent, actionType, conditions, actionParams } = req.body;

  const rule = await AutomationRule.create({
    name,
    triggerEvent,
    actionType,
    conditions,
    actionParams,
    user: req.user._id,
  });

  res.status(201).json({ success: true, data: rule });
});

/**
 * @desc    Update an automation rule
 * @route   PUT /api/automation/rules/:id
 * @access  Private
 */
const updateAutomationRule = asyncHandler(async (req, res) => {
  let rule = await AutomationRule.findOne({ _id: req.params.id, user: req.user._id });
  if (!rule) {
    res.status(404);
    throw new Error('Automation rule not found');
  }

  rule = await AutomationRule.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, data: rule });
});

/**
 * @desc    Delete an automation rule
 * @route   DELETE /api/automation/rules/:id
 * @access  Private
 */
const deleteAutomationRule = asyncHandler(async (req, res) => {
  const rule = await AutomationRule.findOne({ _id: req.params.id, user: req.user._id });
  if (!rule) {
    res.status(404);
    throw new Error('Automation rule not found');
  }

  await rule.deleteOne();

  res.status(200).json({ success: true, message: 'Automation rule removed' });
});

/**
 * @desc    Trigger a specific rule manually
 * @route   POST /api/automation/trigger/:id
 * @access  Private
 */
const triggerRuleManually = asyncHandler(async (req, res) => {
  const rule = await AutomationRule.findOne({ _id: req.params.id, user: req.user._id });
  if (!rule) {
    res.status(404);
    throw new Error('Automation rule not found');
  }

  const result = await executeAutomationRule(rule);

  res.status(200).json({ success: true, message: 'Rule executed', result });
});

module.exports = {
  getAutomationRules,
  createAutomationRule,
  updateAutomationRule,
  deleteAutomationRule,
  triggerRuleManually,
};
