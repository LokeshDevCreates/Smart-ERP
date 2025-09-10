import React, { useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { InventoryContext } from '../context/InventoryContext';
import InventoryItem from '../components/inventory/InventoryItem';
import InventoryForm from '../components/inventory/InventoryForm';
import InventoryFilter from '../components/inventory/InventoryFilter';
import Pagination from '../components/common/Pagination';

const Inventory = () => {
  const {
    inventoryItems,
    pagination,
    currentPage,
    totalPages,
    filters,
    loading,
    error,
    getInventoryItems,
    createInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    updateStockLevel,
    addMaintenanceRecord,
    filterInventory,
    resetFilter,
    setCurrentPage,
  } = useContext(InventoryContext);

  const [showForm, setShowForm] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);

  // Load inventory items on component mount
  useEffect(() => {
    getInventoryItems();
    // eslint-disable-next-line
  }, []);

  // Show error toast if operation fails
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Handle form submission for create/update
  const handleFormSubmit = async (formData) => {
    try {
      if (currentItem) {
        // Update existing item
        await updateInventoryItem(currentItem._id, formData);
        toast.success('Inventory item updated successfully');
      } else {
        // Create new item
        await createInventoryItem(formData);
        toast.success('Inventory item created successfully');
      }
      
      // Close form and reset current item
      setShowForm(false);
      setCurrentItem(null);
    } catch (err) {
      // Error is handled by the context
    }
  };

  // Handle edit button click
  const handleEdit = (item) => {
    setCurrentItem(item);
    setShowForm(true);
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    try {
      await deleteInventoryItem(id);
      toast.success('Inventory item deleted successfully');
    } catch (err) {
      // Error is handled by the context
    }
  };

  // Handle stock level update
  const handleStockUpdate = async (id, quantity) => {
    try {
      await updateStockLevel(id, quantity);
      toast.success('Stock level updated successfully');
    } catch (err) {
      // Error is handled by the context
    }
  };

  // Handle maintenance record addition
  const handleAddMaintenance = async (id, maintenanceData) => {
    try {
      await addMaintenanceRecord(id, maintenanceData);
      toast.success('Maintenance record added successfully');
    } catch (err) {
      // Error is handled by the context
    }
  };

  // Handle page change
  const handlePageChange = (page) => {
    if (page >= 1 && page <= pagination.totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Inventory Management</h1>
        
        <button
          onClick={() => {
            setCurrentItem(null);
            setShowForm(!showForm);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        >
          {showForm ? 'Cancel' : 'Add New Item'}
        </button>
      </div>

      {/* Inventory Form */}
      {showForm && (
        <div className="mb-8">
          <InventoryForm
            currentItem={currentItem}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setCurrentItem(null);
            }}
          />
        </div>
      )}

      {/* Inventory Filters */}
      <InventoryFilter
        onFilter={filterInventory}
        onResetFilter={resetFilter}
        initialFilters={filters}
      />

      {/* Loading Indicator */}
      {loading && (
        <div className="flex justify-center my-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}

      {/* Inventory Items List */}
      {!loading && inventoryItems.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600 text-lg">
            No inventory items found. {filters?.search || filters?.category || filters?.stockStatus ? 'Try adjusting your filters.' : 'Add your first item!'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {inventoryItems.map((item) => (
            <InventoryItem
              key={item._id}
              item={item}
              onDelete={handleDelete}
              onUpdate={handleEdit}
              onUpdateStock={handleStockUpdate}
              onAddMaintenance={handleAddMaintenance}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {/* Pagination */}
      {!loading && inventoryItems.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}

    </div>
  );
};

export default Inventory;