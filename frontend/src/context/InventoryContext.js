import React, { createContext, useReducer } from 'react';
import inventoryReducer from './inventoryReducer';
import {
  GET_INVENTORY_ITEMS,
  GET_INVENTORY_ITEM,
  CREATE_INVENTORY_ITEM,
  UPDATE_INVENTORY_ITEM,
  DELETE_INVENTORY_ITEM,
  SET_LOADING,
  SET_ERROR,
  CLEAR_ERROR,
  FILTER_INVENTORY,
  RESET_FILTER,
  SET_CURRENT_PAGE,
} from './types';
import inventoryService from '../services/inventoryService';

// Create context
export const InventoryContext = createContext();

export const InventoryProvider = ({ children }) => {
  const initialState = {
    inventoryItems: [],
    filteredItems: [],
    currentItem: null,
    loading: false,
    error: null,
    totalItems: 0,
    currentPage: 1,
    itemsPerPage: 10,
    totalPages: 1,
    filter: {
      search: '',
      category: '',
      stockStatus: '',
    },
  };

  const [state, dispatch] = useReducer(inventoryReducer, initialState);

  // Get all inventory items with pagination
  const getInventoryItems = async (page = 1, limit = 10, filters = {}) => {
    try {
      setLoading();
      const response = await inventoryService.getInventoryItems(page, limit, filters);
      
      dispatch({
        type: GET_INVENTORY_ITEMS,
        payload: {
          items: response.data,
          totalItems: response.total,
          currentPage: page,
          itemsPerPage: limit,
          totalPages: response.pagination.totalPages,
        },
      });
    } catch (error) {
      setError(error.response?.data?.message || 'Error fetching inventory items');
    }
  };

  // Get single inventory item
  const getInventoryItem = async (id) => {
    try {
      setLoading();
      const response = await inventoryService.getInventoryItem(id);
      
      dispatch({
        type: GET_INVENTORY_ITEM,
        payload: response.data,
      });
    } catch (error) {
      setError(error.response?.data?.message || 'Error fetching inventory item');
    }
  };

  // Create new inventory item
  const createInventoryItem = async (itemData) => {
    try {
      setLoading();
      const response = await inventoryService.createInventoryItem(itemData);
      
      dispatch({
        type: CREATE_INVENTORY_ITEM,
        payload: response.data,
      });
      
      return response.data;
    } catch (error) {
      setError(error.response?.data?.message || 'Error creating inventory item');
      throw error;
    }
  };

  // Update inventory item
  const updateInventoryItem = async (id, itemData) => {
    try {
      setLoading();
      const response = await inventoryService.updateInventoryItem(id, itemData);
      
      dispatch({
        type: UPDATE_INVENTORY_ITEM,
        payload: response.data,
      });
      
      return response.data;
    } catch (error) {
      setError(error.response?.data?.message || 'Error updating inventory item');
      throw error;
    }
  };

  // Delete inventory item
  const deleteInventoryItem = async (id) => {
    try {
      setLoading();
      await inventoryService.deleteInventoryItem(id);
      
      dispatch({
        type: DELETE_INVENTORY_ITEM,
        payload: id,
      });
    } catch (error) {
      setError(error.response?.data?.message || 'Error deleting inventory item');
    }
  };

  // Update stock level
  const updateStockLevel = async (id, quantity) => {
    try {
      setLoading();
      const response = await inventoryService.updateStockLevel(id, quantity);
      
      dispatch({
        type: UPDATE_INVENTORY_ITEM,
        payload: response.data,
      });
      
      return response;
    } catch (error) {
      setError(error.response?.data?.message || 'Error updating stock level');
      throw error;
    }
  };

  // Filter inventory items
  const filterInventory = (filterParams) => {
    dispatch({
      type: FILTER_INVENTORY,
      payload: filterParams,
    });
  };

  // Reset filters
  const resetFilter = () => {
    dispatch({ type: RESET_FILTER });
  };

  // Set current page
  const setCurrentPage = (page) => {
    dispatch({
      type: SET_CURRENT_PAGE,
      payload: page,
    });
  };

  // Set loading
  const setLoading = () => dispatch({ type: SET_LOADING });

  // Set error
  const setError = (error) => {
    dispatch({
      type: SET_ERROR,
      payload: error,
    });
  };

  // Clear error
  const clearError = () => dispatch({ type: CLEAR_ERROR });

  return (
    <InventoryContext.Provider
      value={{
        inventoryItems: state.inventoryItems,
        filteredItems: state.filteredItems,
        currentItem: state.currentItem,
        loading: state.loading,
        error: state.error,
        totalItems: state.totalItems,
        currentPage: state.currentPage,
        itemsPerPage: state.itemsPerPage,
        totalPages: state.totalPages,
        filter: state.filter,
        getInventoryItems,
        getInventoryItem,
        createInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,
        updateStockLevel,
        filterInventory,
        resetFilter,
        setCurrentPage,
        setError,
        clearError,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};