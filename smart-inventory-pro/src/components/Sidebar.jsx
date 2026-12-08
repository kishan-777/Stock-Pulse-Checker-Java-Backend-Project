import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FiGrid, 
  FiTrendingUp, 
  FiRefreshCw, 
  FiShoppingCart, 
  FiLayers,
  FiTruck,
  FiX,
  FiLogOut
} from 'react-icons/fi';

export default function Sidebar({ isOpen = false, onClose = () => {}, user = null, onLogout = () => {} }) {
  return (
    <aside className={`sidebar-container ${isOpen ? 'open' : ''}`}>
      {/* Brand Header with Animated Official SPC 3D Logo */}
      <div className="sidebar-brand">
        <div className="brand-logo-spc-wrap" title="Stock Pulse Checker (SPC)">
          <img 
            src="/spc-logo.jpg" 
            alt="Stock Pulse Checker Logo" 
            className="brand-spc-img animated-logo-pulse" 
          />
        </div>

        <div className="brand-text">
          <div className="brand-title-row">
            <span className="brand-title">StockPulse</span>
            <span className="brand-edition-tag">CHECKER</span>
          </div>
          <span className="brand-subtitle">Monitor • Analyze • Refill</span>
        </div>

        <button
          type="button"
          className="btn-sidebar-close"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <FiX size={20} />
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">OPERATIONS</div>

        <NavLink to="/" onClick={onClose} className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')} end>
          <FiGrid className="link-icon" />
          <span>Executive Dashboard</span>
        </NavLink>

        <NavLink to="/products" onClick={onClose} className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}>
          <FiLayers className="link-icon" />
          <span>Product Catalog</span>
        </NavLink>

        <NavLink to="/stock" onClick={onClose} className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}>
          <FiRefreshCw className="link-icon" />
          <span>Stock In / Out</span>
        </NavLink>

        <NavLink to="/sales" onClick={onClose} className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}>
          <FiShoppingCart className="link-icon" />
          <span>Point of Sale (POS)</span>
        </NavLink>

        <NavLink to="/deliveries" onClick={onClose} className={({ isActive }) => (isActive ? 'sidebar-link active badge-link' : 'sidebar-link badge-link')}>
          <FiTruck className="link-icon" />
          <span>Deliveries</span>
          <span className="sidebar-nav-pill">COD</span>
        </NavLink>

        <div className="nav-section-label" style={{ marginTop: '1.4rem' }}>FORECASTING</div>

        <NavLink to="/demand-predictor" onClick={onClose} className={({ isActive }) => (isActive ? 'sidebar-link active badge-link' : 'sidebar-link badge-link')}>
          <FiTrendingUp className="link-icon" />
          <span>Demand Predictor</span>
          <span className="sidebar-nav-pill">ROP</span>
        </NavLink>
      </nav>

      {/* Signed-In User Footer */}
      {user && (
        <div className="sidebar-user-card">
          <div className="sidebar-user-avatar">
            {(user.name || user.email || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name" title={user.name}>{user.name}</div>
            <div className="sidebar-user-email" title={user.email}>{user.email}</div>
          </div>
          <button
            type="button"
            className="btn-sidebar-logout"
            onClick={onLogout}
            title="Sign Out"
            aria-label="Sign Out"
          >
            <FiLogOut size={16} />
          </button>
        </div>
      )}
    </aside>
  );
}
