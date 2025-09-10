const express = require('express');
const router = express.Router();
const { testIntegration, fetchIntegrationLogs } = require('../controllers/integrationController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Test integration
router.post('/test', testIntegration);

// Get integration logs
router.get('/logs', fetchIntegrationLogs);

module.exports = router;
