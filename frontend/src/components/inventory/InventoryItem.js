import React, { useState } from 'react';
import { toast } from 'react-toastify';

const InventoryItem = ({ item, onDelete, onUpdate, onUpdateStock, onAddMaintenance }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditingStock, setIsEditingStock] = useState(false);
  const [newQuantity, setNewQuantity] = useState(item.quantity);
  const [isAddingMaintenance, setIsAddingMaintenance] = useState(false);
  const [maintenanceData, setMaintenanceData] = useState({
    type: '',
    description: '',
    cost: '',
    date: new Date().toISOString().split('T')[0],
  });
  const {
    name,
    sku,
    category,
    description,
    price = 0,
    quantity = 0,
    location,
    condition,
    supplier,
    reorderLevel = 0,
    maintenanceHistory = [],
  } = item;
  
  // Format date for display
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Handle stock update
  const handleStockUpdate = () => {
    if (newQuantity === '' || isNaN(newQuantity)) {
      toast.error('Please enter a valid quantity');
      return;
    }
    
    onUpdateStock(item._id, parseInt(newQuantity));
    setIsEditingStock(false);
  };

  // Handle maintenance form change
  const handleMaintenanceChange = (e) => {
    const { name, value } = e.target;
    setMaintenanceData({
      ...maintenanceData,
      [name]: value,
    });
  };

  // Handle maintenance form submit
  const handleMaintenanceSubmit = (e) => {
    e.preventDefault();
    
    if (!maintenanceData.type || !maintenanceData.description) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    onAddMaintenance(item._id, maintenanceData);
    setIsAddingMaintenance(false);
    setMaintenanceData({
      type: '',
      description: '',
      cost: '',
      date: new Date().toISOString().split('T')[0],
    });
  };

  // Determine stock status class
  const getStockStatusClass = () => {
    if (item.quantity <= 0) return 'bg-red-100 text-red-800';
    if (item.quantity <= item.reorderLevel) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden mb-4">
      {/* Item Header */}
      <div className="p-4 border-b flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
          <p className="text-sm text-gray-600">SKU: {item.sku}</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStockStatusClass()}`}>
            {item.quantity <= 0 ? 'Out of Stock' : 
             item.quantity <= item.reorderLevel ? 'Low Stock' : 'In Stock'}
          </span>
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-blue-600 hover:text-blue-800"
            aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
          >
            <svg
              className={`w-5 h-5 transform ${isExpanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-4 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Item Details</h4>
              <p className="text-sm"><span className="font-medium">Category:</span> {item.category}</p>
              <p className="text-sm"><span className="font-medium">Description:</span> {item.description}</p>
              <p className="text-sm"><span className="font-medium">Price:</span> ${price.toFixed(2)}</p>
              <p className="text-sm"><span className="font-medium">Total Value:</span> ${(price * quantity).toFixed(2)}</p>

            </div>
            
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Inventory Information</h4>
              <p className="text-sm"><span className="font-medium">Location:</span> {item.location}</p>
              <p className="text-sm"><span className="font-medium">Condition:</span> {item.condition}</p>
              <p className="text-sm"><span className="font-medium">Supplier:</span> {item.supplier?.name || 'N/A'}</p>
              <p className="text-sm"><span className="font-medium">Reorder Level:</span> {item.reorderLevel}</p>
            </div>
          </div>

          {/* Stock Management */}
          <div className="mb-4">
            <h4 className="font-semibold text-gray-700 mb-2">Stock Management</h4>
            
            {isEditingStock ? (
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(e.target.value)}
                  className="shadow border rounded py-1 px-2 text-gray-700 leading-tight focus:outline-none focus:shadow-outline w-24"
                  min="0"
                />
                <button
                  onClick={handleStockUpdate}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm py-1 px-3 rounded"
                >
                  Update
                </button>
                <button
                  onClick={() => {
                    setIsEditingStock(false);
                    setNewQuantity(item.quantity);
                  }}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 text-sm py-1 px-3 rounded"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <p className="text-sm"><span className="font-medium">Current Quantity:</span> {item.quantity}</p>
                <button
                  onClick={() => setIsEditingStock(true)}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Edit
                </button>
              </div>
            )}
          </div>

          {/* Maintenance Records */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-semibold text-gray-700">Maintenance Records</h4>
              <button
                onClick={() => setIsAddingMaintenance(!isAddingMaintenance)}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                {isAddingMaintenance ? 'Cancel' : 'Add Record'}
              </button>
            </div>
            
            {isAddingMaintenance && (
              <form onSubmit={handleMaintenanceSubmit} className="bg-white p-3 rounded border mb-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="type">
                      Type*
                    </label>
                    <input
                      type="text"
                      id="type"
                      name="type"
                      value={maintenanceData.type}
                      onChange={handleMaintenanceChange}
                      className="shadow border rounded w-full py-1 px-2 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="date">
                      Date
                    </label>
                    <input
                      type="date"
                      id="date"
                      name="date"
                      value={maintenanceData.date}
                      onChange={handleMaintenanceChange}
                      className="shadow border rounded w-full py-1 px-2 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                  </div>
                </div>
                
                <div className="mb-3">
                  <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="description">
                    Description*
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={maintenanceData.description}
                    onChange={handleMaintenanceChange}
                    className="shadow border rounded w-full py-1 px-2 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    rows="2"
                    required
                  ></textarea>
                </div>
                
                <div className="mb-3">
                  <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="cost">
                    Cost ($)
                  </label>
                  <input
                    type="number"
                    id="cost"
                    name="cost"
                    value={maintenanceData.cost}
                    onChange={handleMaintenanceChange}
                    className="shadow border rounded w-full py-1 px-2 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    min="0"
                    step="0.01"
                  />
                </div>
                
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm py-1 px-3 rounded"
                >
                  Add Record
                </button>
              </form>
            )}
            
            {item.maintenanceHistory && item.maintenanceHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white text-sm">
                  <thead>
                    <tr className="bg-gray-200 text-gray-700">
                      <th className="py-2 px-3 text-left">Type</th>
                      <th className="py-2 px-3 text-left">Date</th>
                      <th className="py-2 px-3 text-left">Description</th>
                      <th className="py-2 px-3 text-right">Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.maintenanceHistory.map((record, index) => (
                      <tr key={index} className="border-t">
                        <td className="py-2 px-3">{record.type}</td>
                        <td className="py-2 px-3">{formatDate(record.date)}</td>
                        <td className="py-2 px-3">{record.description}</td>
                        <td className="py-2 px-3 text-right">
                          {record.cost ? `$${parseFloat(record.cost).toFixed(2)}` : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-gray-500 italic">No maintenance records found.</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2 mt-4">
            <button
              onClick={() => onUpdate(item)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm py-1 px-3 rounded"
            >
              Edit Item
            </button>
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this item?')) {
                  onDelete(item._id);
                }
              }}
              className="bg-red-600 hover:bg-red-700 text-white text-sm py-1 px-3 rounded"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryItem;