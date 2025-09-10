import React, { useContext, useState, useEffect } from "react";
import { InventoryContext } from "../context/InventoryContext";
import { toast } from "react-toastify";
import inventoryService from "../services/inventoryService";

const Reports = () => {
  const { error } = useContext(InventoryContext);
  const [activeTab, setActiveTab] = useState("lowStock");
  const [reportData, setReportData] = useState({ type: "", items: [] });
  const [isLoading, setIsLoading] = useState(false);

  // Load report when tab changes
  useEffect(() => {
    loadReportData(activeTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Show error toast if context error exists
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Fetch reports safely
  const loadReportData = async (reportType) => {
    setIsLoading(true);
    try {
      let data;
      switch (reportType) {
        case "lowStock":
          data = await inventoryService.getLowStockItems();
          setReportData({ type: "lowStock", items: Array.isArray(data) ? data : [] });
          break;
        case "valuation":
          data = await inventoryService.getInventoryValuation();
          setReportData({
            type: "valuation",
            ...data,
            items: Array.isArray(data?.items) ? data.items : [],
          });
          break;
        case "categoryCount":
          data = await inventoryService.getCategoryCount();
          setReportData({
            type: "categoryCount",
            items: Array.isArray(data) ? data : [],
          });
          break;
        default:
          setReportData({ type: "none", items: [] });
      }
    } catch (err) {
      toast.error("Failed to load report data");
      setReportData({ type: "error", items: [] });
    } finally {
      setIsLoading(false);
    }
  };

  // --- Render helpers with safe checks ---
  const renderLowStockReport = () => {
    if (!reportData.items?.length) {
      return <p className="text-gray-600 text-center py-4">No low stock items found.</p>;
    }

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-3 text-left">Item Name</th>
              <th className="py-2 px-3 text-left">SKU</th>
              <th className="py-2 px-3 text-left">Category</th>
              <th className="py-2 px-3 text-left">Quantity</th>
              <th className="py-2 px-3 text-left">Reorder Level</th>
              <th className="py-2 px-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {reportData.items.map((item) => (
              <tr key={item._id}>
                <td className="py-2 px-3">{item.name}</td>
                <td className="py-2 px-3">{item.sku}</td>
                <td className="py-2 px-3">{item.category}</td>
                <td className="py-2 px-3">{item.quantity}</td>
                <td className="py-2 px-3">{item.reorderLevel}</td>
                <td className="py-2 px-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.quantity <= 0
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {item.quantity <= 0 ? "Out of Stock" : "Low Stock"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderValuationReport = () => {
    if (!reportData.items?.length) {
      return <p className="text-gray-600 text-center py-4">No valuation data available.</p>;
    }

    return (
      <div>
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-800">Total Items</h3>
            <p className="text-2xl font-bold text-blue-600">{reportData.totalItems ?? 0}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-semibold text-green-800">Total Quantity</h3>
            <p className="text-2xl font-bold text-green-600">{reportData.totalQuantity ?? 0}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="font-semibold text-purple-800">Total Value</h3>
            <p className="text-2xl font-bold text-purple-600">
              ${reportData.totalValue?.toFixed(2) ?? "0.00"}
            </p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-2 px-3 text-left">Item Name</th>
                <th className="py-2 px-3 text-left">Category</th>
                <th className="py-2 px-3 text-left">Quantity</th>
                <th className="py-2 px-3 text-left">Unit Price</th>
                <th className="py-2 px-3 text-left">Total Value</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {reportData.items.map((item) => (
                <tr key={item._id}>
                  <td className="py-2 px-3">{item.name}</td>
                  <td className="py-2 px-3">{item.category}</td>
                  <td className="py-2 px-3">{item.quantity}</td>
                  <td className="py-2 px-3">${item.price?.toFixed(2) ?? "0.00"}</td>
                  <td className="py-2 px-3 font-medium">
                    ${(item.price * item.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderCategoryCountReport = () => {
    if (!reportData.items?.length) {
      return <p className="text-gray-600 text-center py-4">No category data available.</p>;
    }

    const totalItems = reportData.items.reduce((sum, c) => sum + c.count, 0);

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Progress bars */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Items by Category</h3>
          {reportData.items.map((c) => {
            const percentage = totalItems > 0 ? (c.count / totalItems) * 100 : 0;
            return (
              <div key={c._id} className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span>{c._id}</span>
                  <span>{c.count} items</span>
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Data Table */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Category Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr>
                  <th className="py-2 px-3 text-left">Category</th>
                  <th className="py-2 px-3 text-left">Count</th>
                  <th className="py-2 px-3 text-left">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {reportData.items.map((c) => {
                  const percentage = totalItems > 0 ? (c.count / totalItems) * 100 : 0;
                  return (
                    <tr key={c._id}>
                      <td className="py-2 px-3">{c._id}</td>
                      <td className="py-2 px-3">{c.count}</td>
                      <td className="py-2 px-3">{percentage.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Decide which report to render
  const renderReportContent = () => {
    if (isLoading) {
      return <p className="text-center py-6">Loading report...</p>;
    }

    switch (activeTab) {
      case "lowStock":
        return renderLowStockReport();
      case "valuation":
        return renderValuationReport();
      case "categoryCount":
        return renderCategoryCountReport();
      default:
        return <p>Select a report type.</p>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Inventory Reports</h1>

      {/* Tabs */}
      <div className="mb-6 border-b">
        <nav className="flex space-x-6">
          {[
            { key: "lowStock", label: "Low Stock" },
            { key: "valuation", label: "Valuation" },
            { key: "categoryCount", label: "Category Analysis" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`pb-2 border-b-2 ${
                activeTab === tab.key
                  ? "border-blue-500 text-blue-600 font-medium"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">{renderReportContent()}</div>
    </div>
  );
};

export default Reports;
