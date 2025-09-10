import React from 'react';

const Footer = () => {
  const year = new Date().getFullYear();
  
  return (
    <footer className="bg-gray-800 text-white py-6 mt-auto">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <h3 className="text-xl font-bold">Smart-ERP</h3>
            <p className="text-sm text-gray-400">Inventory Management System</p>
          </div>
          
          <div className="text-center md:text-right">
            <p className="text-sm">&copy; {year} Smart-ERP. All rights reserved.</p>
            <div className="mt-2">
              <a href="#privacy" className="text-gray-400 hover:text-white text-sm mx-2">Privacy Policy</a>
              <a href="#terms" className="text-gray-400 hover:text-white text-sm mx-2">Terms of Service</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;