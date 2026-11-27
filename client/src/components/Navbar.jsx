import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar" aria-label="Main navigation">
      <div className="navbar-brand">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          HouseHunt
        </Link>
      </div>

      {/* Hamburger button — visible only on mobile */}
      <button
        className="navbar-hamburger"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        aria-controls="navbar-menu"
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span className="hamburger-line" />
        <span className="hamburger-line" />
        <span className="hamburger-line" />
      </button>

      {/* Nav links */}
      <div
        id="navbar-menu"
        className={`navbar-menu${menuOpen ? ' navbar-menu--open' : ''}`}
      >
        {user && user.role === 'landlord' && (
          <ul className="navbar-links" role="list">
            <li>
              <Link to="/landlord/dashboard" onClick={closeMenu}>
                Dashboard
              </Link>
            </li>
            <li>
              <Link to="/landlord/listings" onClick={closeMenu}>
                My Listings
              </Link>
            </li>
            <li>
              <Link to="/landlord/listings/new" onClick={closeMenu}>
                Add Property
              </Link>
            </li>
            <li>
              <Link to="/landlord/bookings" onClick={closeMenu}>
                Bookings
              </Link>
            </li>
          </ul>
        )}

        {user && user.role === 'renter' && (
          <ul className="navbar-links" role="list">
            <li>
              <Link to="/renter/browse" onClick={closeMenu}>
                Browse
              </Link>
            </li>
            <li>
              <Link to="/renter/favorites" onClick={closeMenu}>
                Favorites
              </Link>
            </li>
            <li>
              <Link to="/renter/bookings" onClick={closeMenu}>
                My Bookings
              </Link>
            </li>
          </ul>
        )}

        {user && (
          <div className="navbar-actions">
            <span className="navbar-username">{user.name}</span>
            <button
              className="navbar-logout"
              onClick={() => {
                closeMenu();
                handleLogout();
              }}
            >
              Logout
            </button>
          </div>
        )}

        {!user && (
          <ul className="navbar-links" role="list">
            <li>
              <Link to="/login" onClick={closeMenu}>
                Login
              </Link>
            </li>
            <li>
              <Link to="/register" onClick={closeMenu}>
                Register
              </Link>
            </li>
          </ul>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
