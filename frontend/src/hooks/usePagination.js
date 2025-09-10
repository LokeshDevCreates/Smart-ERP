import { useState, useEffect, useMemo } from 'react';

/**
 * Custom hook for handling pagination
 * @param {array} items - The array of items to paginate
 * @param {number} itemsPerPage - Number of items per page
 * @param {number} initialPage - Initial page number (1-based)
 * @returns {object} Pagination state and handlers
 */
const usePagination = (items = [], itemsPerPage = 10, initialPage = 1) => {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [perPage, setPerPage] = useState(itemsPerPage);
  
  // Calculate total pages
  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(items.length / perPage));
  }, [items.length, perPage]);
  
  // Ensure current page is valid when items or perPage changes
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);
  
  // Get current items for the page
  const currentItems = useMemo(() => {
    const startIndex = (currentPage - 1) * perPage;
    const endIndex = startIndex + perPage;
    return items.slice(startIndex, endIndex);
  }, [items, currentPage, perPage]);
  
  // Change page
  const goToPage = (pageNumber) => {
    const page = Math.max(1, Math.min(pageNumber, totalPages));
    setCurrentPage(page);
  };
  
  // Go to next page
  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };
  
  // Go to previous page
  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };
  
  // Change items per page
  const changeItemsPerPage = (newPerPage) => {
    setPerPage(newPerPage);
    // Reset to first page when changing items per page
    setCurrentPage(1);
  };
  
  return {
    currentPage,
    totalPages,
    perPage,
    currentItems,
    goToPage,
    nextPage,
    prevPage,
    changeItemsPerPage,
  };
};

export default usePagination;