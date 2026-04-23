import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaShieldAlt, FaBars, FaTimes, FaSignOutAlt, FaUser } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout, isAdmin, isAuthority } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <FaShieldAlt className="brand-icon" />
        <span>BlockchainID</span>
      </div>

      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu" aria-expanded={menuOpen}>
        {menuOpen ? <FaTimes /> : <FaBars />}
      </button>

      <ul className={`nav-links ${menuOpen ? 'open' : ''}`} role="menubar">
        <li role="none">
          <Link to="/dashboard" className={isActive('/dashboard')} role="menuitem"
            onClick={() => setMenuOpen(false)}>Dashboard</Link>
        </li>
        <li role="none">
          <Link to="/credentials" className={isActive('/credentials')} role="menuitem"
            onClick={() => setMenuOpen(false)}>Credentials</Link>
        </li>
        <li role="none">
          <Link to="/verify" className={isActive('/verify')} role="menuitem"
            onClick={() => setMenuOpen(false)}>Verify</Link>
        </li>
        {isAuthority() && (
          <li role="none">
            <Link to="/audit" className={isActive('/audit')} role="menuitem"
              onClick={() => setMenuOpen(false)}>Audit Trail</Link>
          </li>
        )}
        {isAdmin() && (
          <>
            <li role="none">
              <Link to="/admin" className={isActive('/admin')} role="menuitem"
                onClick={() => setMenuOpen(false)}>Admin</Link>
            </li>
            <li role="none">
              <Link to="/blockchain" className={isActive('/blockchain')} role="menuitem"
                onClick={() => setMenuOpen(false)}>Blockchain</Link>
            </li>
          </>
        )}
      </ul>

      <div className="navbar-user">
        <Link to="/profile" className="user-info" aria-label="View profile">
          <FaUser />
          <span>{user.fullName}</span>
          <span className={`role-badge role-${user.role.toLowerCase()}`}>{user.role}</span>
        </Link>
        <button onClick={handleLogout} className="btn-logout" aria-label="Logout">
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
