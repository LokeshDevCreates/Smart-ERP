const asyncHandler = require('express-async-handler');
const { callExternalService, getIntegrationLogs } = require('../services/integrationService');

/**
 * @desc Test an integration
 * @route POST /api/integrations/test
 * @access Private
 */
const testIntegration = asyncHandler(async (req, res) => {
  const { serviceName, endpoint, payload } = req.body;

  if (!serviceName || !endpoint) {
    res.status(400);
    throw new Error('serviceName and endpoint are required');
  }

  const response = await callExternalService({ serviceName, endpoint, payload });

  res.status(200).json({
    success: true,
    message: 'Integration executed and logged',
    data: response
  });
});

/**
 * @desc Get integration logs
 * @route GET /api/integrations/logs
 * @access Private
 */
const fetchIntegrationLogs = asyncHandler(async (req, res) => {
  const { serviceName } = req.query;
  const logs = await getIntegrationLogs(serviceName);

  res.status(200).json({
    success: true,
    count: logs.length,
    data: logs
  });
});

module.exports = { testIntegration, fetchIntegrationLogs };
