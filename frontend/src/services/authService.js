import axios from 'axios';

// Create axios instance with base URL
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Add auth token to requests if present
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
 * Register a new user
 */
const register = async (userData) => {
  const response = await api.post('/register', userData);
  return response.data; // { success, token }
};

/**
 * Login a user
 */
const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data; // { success, token }
};

/**
 * Get current user profile
 */
const getUserProfile = async () => {
  const response = await api.get('/auth/profile');
  return response.data; // { success, _id, name, email, role }
};

/**
 * Update user profile
 */
const updateProfile = async (userData) => {
  const response = await api.put('/auth/profile', userData);
  return response.data;
};

const authService = {
  register,
  login,
  getUserProfile,
  updateProfile,
};

export default authService;
