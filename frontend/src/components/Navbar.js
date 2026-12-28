import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SweetyIcon } from './AuthLayout';
import ThemeToggle from './ThemeToggle';
import './Navbar.css';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/home" className="navbar-brand">
          <SweetyIcon className="navbar-logo" />
          <h1>Sweety</h1>
        </Link>

        <div className="navbar-menu">
          <Link to="/home" className={`nav-link ${pathname === '/home' ? 'active' : ''}`}>
            Home
          </Link>
          <Link to="/readings" className={`nav-link ${pathname === '/readings' ? 'active' : ''}`}>
            Readings
          </Link>
          <Link to="/dashboard" className={`nav-link ${pathname === '/dashboard' ? 'active' : ''}`}>
            Dashboard
          </Link>
          <Link to="/reports" className={`nav-link ${pathname === '/reports' ? 'active' : ''}`}>
            Reports
          </Link>
          {user?.role === 'doctor' && (
            <Link to="/doctor" className={`nav-link ${pathname === '/doctor' ? 'active' : ''}`}>
              Patients
            </Link>
          )}
        </div>

        <div className="navbar-user">
          <ThemeToggle compact />
          {user?.name && <span className="user-name">{user.name}</span>}
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
