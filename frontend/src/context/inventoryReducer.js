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

const inventoryReducer = (state, action) => {
  switch (action.type) {
    case GET_INVENTORY_ITEMS:
      return {
        ...state,
        inventoryItems: action.payload.items,
        filteredItems: action.payload.items,
        totalItems: action.payload.totalItems,
        currentPage: action.payload.currentPage,
        itemsPerPage: action.payload.itemsPerPage,
        totalPages: action.payload.totalPages,
        loading: false,
      };
    case GET_INVENTORY_ITEM:
      return {
        ...state,
        currentItem: action.payload,
        loading: false,
      };
    case CREATE_INVENTORY_ITEM:
      return {
        ...state,
        inventoryItems: [action.payload, ...state.inventoryItems],
        filteredItems: [action.payload, ...state.filteredItems],
        loading: false,
      };
    case UPDATE_INVENTORY_ITEM:
      return {
        ...state,
        inventoryItems: state.inventoryItems.map((item) =>
          item._id === action.payload._id ? action.payload : item
        ),
        filteredItems: state.filteredItems.map((item) =>
          item._id === action.payload._id ? action.payload : item
        ),
        currentItem: action.payload,
        loading: false,
      };
    case DELETE_INVENTORY_ITEM:
      return {
        ...state,
        inventoryItems: state.inventoryItems.filter(
          (item) => item._id !== action.payload
        ),
        filteredItems: state.filteredItems.filter(
          (item) => item._id !== action.payload
        ),
        loading: false,
      };
    case FILTER_INVENTORY:
      return {
        ...state,
        filter: {
          ...state.filter,
          ...action.payload,
        },
      };
    case RESET_FILTER:
      return {
        ...state,
        filteredItems: state.inventoryItems,
        filter: {
          search: '',
          category: '',
          stockStatus: '',
        },
      };
    case SET_CURRENT_PAGE:
      return {
        ...state,
        currentPage: action.payload,
      };
    case SET_LOADING:
      return {
        ...state,
        loading: true,
      };
    case SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };
    case CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
};

export default inventoryReducer;