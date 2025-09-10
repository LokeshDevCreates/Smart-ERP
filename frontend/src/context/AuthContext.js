import React, { createContext, useReducer, useEffect } from 'react';
import authReducer from './authReducer';
import {
  REGISTER_SUCCESS,
  REGISTER_FAIL,
  LOGIN_SUCCESS,
  LOGIN_FAIL,
  LOGOUT,
  USER_LOADED,
  AUTH_ERROR,
  SET_LOADING,
  SET_ERROR,
  CLEAR_ERROR,
} from './types';
import authService from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const initialState = {
    token: localStorage.getItem('token'),
    isAuthenticated: null,
    user: null,
    loading: true,
    error: null,
  };

  const [state, dispatch] = useReducer(authReducer, initialState);

  // Load user on first render
  useEffect(() => {
    if (localStorage.getItem('token')) {
      loadUser();
    } else {
      dispatch({ type: AUTH_ERROR });
    }
    // eslint-disable-next-line
  }, []);

  // Load current user
  const loadUser = async () => {
    try {
      setLoading();
      const response = await authService.getUserProfile();

      dispatch({
        type: USER_LOADED,
        payload: {
          _id: response._id,
          name: response.name,
          email: response.email,
          role: response.role,
        },
      });
    } catch (error) {
      dispatch({ type: AUTH_ERROR });
    }
  };

  // Register user
  const register = async (formData) => {
    try {
      const res = await authService.register(formData);
  
      dispatch({
        type: REGISTER_SUCCESS,
        payload: res,
      });
  
      // Save token manually before calling loadUser
      localStorage.setItem('token', res.token);
  
      await loadUser(); // ensure it's called AFTER token is stored
    } catch (err) {
      dispatch({
        type: REGISTER_FAIL,
        payload: err.response?.data?.message || 'Register failed',
      });
    }
  };
  

  // Login user
  const login = async (formData) => {
    try {
      setLoading();
      const response = await authService.login(formData);

      dispatch({
        type: LOGIN_SUCCESS,
        payload: response, // { token }
      });
      // Save token manually before calling loadUser
      localStorage.setItem('token', response.token);
      await loadUser();
    } catch (error) {
      dispatch({
        type: LOGIN_FAIL,
        payload: error.response?.data?.message || 'Invalid credentials',
      });
    }
  };

  // Logout user
  const logout = () => {
    dispatch({ type: LOGOUT });
  };

  // Update profile
  const updateProfile = async (formData) => {
    try {
      setLoading();
      const response = await authService.updateProfile(formData);

      dispatch({
        type: USER_LOADED,
        payload: {
          _id: response._id,
          name: response.name,
          email: response.email,
          role: response.role,
        },
      });

      return response;
    } catch (error) {
      setError(error.response?.data?.message || 'Error updating profile');
      throw error;
    }
  };

  const setLoading = () => dispatch({ type: SET_LOADING });
  const setError = (error) => dispatch({ type: SET_ERROR, payload: error });
  const clearError = () => dispatch({ type: CLEAR_ERROR });

  return (
    <AuthContext.Provider
      value={{
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        loading: state.loading,
        error: state.error,
        register,
        login,
        logout,
        loadUser,
        updateProfile,
        setError,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
