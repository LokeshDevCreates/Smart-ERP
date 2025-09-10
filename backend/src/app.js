const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const colors = require('colors');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load env vars
dotenv.config({ path: '../../.env' });

// Route files
const inventoryRoutes = require('./routes/inventoryRoutes');
const authRoutes = require('./routes/authRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const procurementRoutes = require('./routes/procurementRoutes');
const orderRoutes = require('./routes/orderRoutes');
const warehouseRoutes = require('./routes/warehouseRoutes');
const reportRoutes = require('./routes/reportRoutes');
const automationRoutes = require('./routes/automationRoutes');
const integrationRoutes = require('./routes/integrationRoutes');
const returnRoutes = require('./routes/returnRoutes');
const serialBatchRoutes = require('./routes/serialBatchRoutes');
const uomRoutes = require('./routes/uomRoutes');
// Initialize express
const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Mount routers
app.use('/api/inventory', inventoryRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/procurement', procurementRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/warehouses', warehouseRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/automation', automationRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/returns', returnRoutes);
app.use('/api/serial-batches', serialBatchRoutes);
app.use('/api/uoms', uomRoutes);
// Base route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Inventory Management API',
  });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

module.exports = app;