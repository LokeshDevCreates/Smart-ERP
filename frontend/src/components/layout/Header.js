import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const Header = () => {
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const authLinks = (
    <>
      <li className="px-4 py-2 hover:bg-blue-700 rounded">
        <Link to="/inventory" className="block" onClick={() => setIsMenuOpen(false)}>
          Inventory
        </Link>
      </li>
      <li className="px-4 py-2 hover:bg-blue-700 rounded">
        <Link to="/reports" className="block" onClick={() => setIsMenuOpen(false)}>
          Reports
        </Link>
      </li>
      <li className="px-4 py-2 hover:bg-blue-700 rounded">
        <Link to="/profile" className="block" onClick={() => setIsMenuOpen(false)}>
          Profile
        </Link>
      </li>
      <li className="px-4 py-2 hover:bg-blue-700 rounded">
        <button onClick={handleLogout} className="block w-full text-left">
          Logout
        </button>
      </li>
    </>
  );

  const guestLinks = (
    <>
      <li className="px-4 py-2 hover:bg-blue-700 rounded">
        <Link to="/login" className="block" onClick={() => setIsMenuOpen(false)}>
          Login
        </Link>
      </li>
      <li className="px-4 py-2 hover:bg-blue-700 rounded">
        <Link to="/register" className="block" onClick={() => setIsMenuOpen(false)}>
          Register
        </Link>
      </li>
    </>
  );

  return (
    <header className="bg-blue-600 text-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold">
              Smart-ERP
            </Link>
            {isAuthenticated && user && (
              <span className="ml-4 text-sm hidden md:block">
                Welcome, {user.name}
              </span>
            )}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:block">
            <ul className="flex space-x-4">
              {isAuthenticated ? authLinks : guestLinks}
            </ul>
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-white focus:outline-none"
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden pb-4">
            <ul className="space-y-2">
              {isAuthenticated ? authLinks : guestLinks}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;