const axios = require('axios');
const IntegrationLog = require('../models/IntegrationLog');

/**
 * Generic function to call an external API and log the request/response
 * @param {Object} params - { serviceName, endpoint, payload }
 * @returns {Object} API response
 */
const callExternalService = async ({ serviceName, endpoint, payload }) => {
  let log;
  try {
    const response = await axios.post(endpoint, payload);

    log = await IntegrationLog.create({
      serviceName,
      endpoint,
      payload,
      response: response.data,
      status: 'success'
    });

    return response.data;
  } catch (err) {
    log = await IntegrationLog.create({
      serviceName,
      endpoint,
      payload,
      response: null,
      status: 'failure',
      error: err.message
    });

    throw err;
  }
};

/**
 * Fetch integration logs
 */
const getIntegrationLogs = async (serviceName = null) => {
  const filter = serviceName ? { serviceName } : {};
  return await IntegrationLog.find(filter).sort({ createdAt: -1 });
};

module.exports = { callExternalService, getIntegrationLogs };
