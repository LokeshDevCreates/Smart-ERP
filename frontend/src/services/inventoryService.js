import axios from 'axios';

// Create axios instance with base URL
const api = axios.create({
  baseURL: 'http://localhost:5000/api/inventory',
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Get all inventory items with pagination and filtering
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @param {object} filters - Filter parameters
 * @returns {Promise} - API response
 */
const getInventoryItems = async (page = 1, limit = 10, filters = {}) => {
  const { search, category, stockStatus } = filters;
  let queryParams = `?page=${page}&limit=${limit}`;
  
  if (search) queryParams += `&search=${search}`;
  if (category) queryParams += `&category=${category}`;
  if (stockStatus) queryParams += `&stockStatus=${stockStatus}`;
  
  const response = await api.get(queryParams);
  return response.data;
};

/**
 * Get a single inventory item by ID
 * @param {string} id - Inventory item ID
 * @returns {Promise} - API response
 */
const getInventoryItem = async (id) => {
  const response = await api.get(`/${id}`);
  return response.data;
};

/**
 * Create a new inventory item
 * @param {object} itemData - Inventory item data
 * @returns {Promise} - API response
 */
const createInventoryItem = async (itemData) => {
  const response = await api.post('/', itemData);
  return response.data;
};

/**
 * Update an existing inventory item
 * @param {string} id - Inventory item ID
 * @param {object} itemData - Updated inventory item data
 * @returns {Promise} - API response
 */
const updateInventoryItem = async (id, itemData) => {
  const response = await api.put(`/${id}`, itemData);
  return response.data;
};

/**
 * Delete an inventory item
 * @param {string} id - Inventory item ID
 * @returns {Promise} - API response
 */
const deleteInventoryItem = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

/**
 * Update stock level of an inventory item
 * @param {string} id - Inventory item ID
 * @param {number} quantity - New quantity
 * @returns {Promise} - API response
 */
const updateStockLevel = async (id, quantity) => {
  const response = await api.patch(`/${id}/stock`, { quantity });
  return response.data;
};

/**
 * Add maintenance record to an inventory item
 * @param {string} id - Inventory item ID
 * @param {object} maintenanceData - Maintenance record data
 * @returns {Promise} - API response
 */
const addMaintenanceRecord = async (id, maintenanceData) => {
  const response = await api.post(`/${id}/maintenance`, maintenanceData);
  return response.data;
};

/**
 * Get low stock items report
 * @returns {Promise} - API response
 */
const getLowStockItems = async () => {
  const response = await api.get('/reports/low-stock');
  return response.data;
};

/**
 * Get inventory valuation report
 * @returns {Promise} - API response
 */
const getInventoryValuation = async () => {
  const response = await api.get('/reports/valuation');
  return response.data;
};

/**
 * Get category-wise item count report
 * @returns {Promise} - API response
 */
const getCategoryCount = async () => {
  const response = await api.get('/reports/category-count');
  return response.data;
};

const inventoryService = {
  getInventoryItems,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  updateStockLevel,
  addMaintenanceRecord,
  getLowStockItems,
  getInventoryValuation,
  getCategoryCount,
};

export default inventoryService;