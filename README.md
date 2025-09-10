# Inventory Management Module

A comprehensive MERN stack Inventory Management Module designed for integration into larger ERP systems. This module provides complete inventory tracking, management, and reporting capabilities.

## Features

- **Complete CRUD Operations**: Create, read, update, and delete inventory items
- **Stock Management**: Track stock levels with automatic alerts for low inventory
- **Role-Based Access Control**: Admin and employee access levels
- **Supplier Management**: Track supplier information for each item
- **Maintenance History**: Record and track maintenance activities
- **Reporting**: Generate reports for low stock, inventory valuation, and category-wise counts
- **Responsive UI**: Professional interface that works on all devices

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose ODM
- JWT Authentication

### Frontend
- React.js (with Hooks and Context API)
- Axios for API calls
- TailwindCSS for styling

## Project Structure

```
inventory-module/
│
├── backend/                     # Node.js + Express + MongoDB
│   ├── src/
│   │   ├── config/              # DB connection, env config
│   │   │   └── db.js
│   │   │
│   │   ├── controllers/         # Logic for handling requests
│   │   │   └── inventoryController.js
│   │   │
│   │   ├── models/              # MongoDB schemas
│   │   │   └── Inventory.js
│   │   │
│   │   ├── routes/              # API routes
│   │   │   └── inventoryRoutes.js
│   │   │
│   │   ├── middleware/          # Auth, error handling
│   │   │   └── authMiddleware.js
│   │   │
│   │   ├── utils/               # Helper functions
│   │   │   └── validateData.js
│   │   │
│   │   ├── app.js               # Express app config
│   │   └── server.js            # Entry point
│   │
│   └── package.json
│
├── frontend/                    # React/Next.js
│   ├── public/                  # Static files
│   │
│   ├── src/
│   │   ├── components/          # Reusable UI parts
│   │   │   ├── InventoryList.jsx
│   │   │   ├── InventoryForm.jsx
│   │   │   └── InventoryCard.jsx
│   │   │
│   │   ├── pages/               # Page-level components
│   │   │   └── InventoryPage.jsx
│   │   │
│   │   ├── services/            # API calls
│   │   │   └── inventoryService.js
│   │   │
│   │   ├── context/             # State management (React Context/Redux)
│   │   │   └── InventoryContext.js
│   │   │
│   │   ├── hooks/               # Custom hooks
│   │   │   └── useInventory.js
│   │   │
│   │   ├── utils/               # Helper functions
│   │   │   └── formatDate.js
│   │   │
│   │   └── App.js               # Main React entry
│   │
│   └── package.json
│
├── .env                         # Environment variables
├── .gitignore
└── README.md
```

## API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get token

### Inventory Endpoints

- `GET /api/inventory` - Get all inventory items
- `GET /api/inventory/:id` - Get a specific inventory item
- `POST /api/inventory` - Create a new inventory item
- `PUT /api/inventory/:id` - Update an inventory item
- `DELETE /api/inventory/:id` - Delete an inventory item
- `GET /api/inventory/low-stock` - Get items with stock below reorder level
- `GET /api/inventory/valuation` - Get total inventory valuation
- `GET /api/inventory/category-count` - Get count of items by category

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. Clone the repository
   ```
   git clone <repository-url>
   cd inventory-module
   ```

2. Install backend dependencies
   ```
   cd backend
   npm install
   ```

3. Install frontend dependencies
   ```
   cd ../frontend
   npm install
   ```

4. Set up environment variables
   - Copy `.env.example` to `.env`
   - Update the values as needed

5. Start the development servers
   - Backend: `npm run dev` (from the backend directory)
   - Frontend: `npm start` (from the frontend directory)

## License

MIT