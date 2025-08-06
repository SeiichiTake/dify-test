import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Header.css';

export const Header: React.FC = () => {
  const location = useLocation();

  return (
    <header className="header">
      <div className="header-left">
        <Link to="/" className="logo">
          <h1>Dify Clone</h1>
        </Link>
        <nav className="nav">
          <Link 
            to="/workflows" 
            className={location.pathname.startsWith('/workflows') ? 'nav-item active' : 'nav-item'}
          >
            Workflows
          </Link>
          <Link 
            to="/settings" 
            className={location.pathname.startsWith('/settings') ? 'nav-item active' : 'nav-item'}
          >
            Settings
          </Link>
        </nav>
      </div>
      <div className="header-right">
        <button type="button" className="user-menu">
          <span className="user-avatar">U</span>
        </button>
      </div>
    </header>
  );
};