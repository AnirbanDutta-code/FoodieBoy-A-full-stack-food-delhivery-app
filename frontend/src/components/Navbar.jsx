import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, X, ShoppingCart, User, Search, LogOut, ChefHat, LocateIcon, HelpCircle } from 'lucide-react'
import './Navbar.css'

export default function Navbar({ user, cartCount }) {
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()


  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Left Section: Logo & Location */}
        <div className="navbar-left">
          <Link to="/" className="navbar-logo">
            <span className="logo-icon">🥘</span>
            <span className="logo-text">FoodieBoy</span>
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <div className="menu-icon" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </div>

        {/* Right Section: Navigation links */}
        <ul className={`nav-menu ${isOpen ? 'active' : ''}`}>
          <li className="nav-item">
            <Link to="/restaurants" className="nav-link" onClick={() => setIsOpen(false)}>
              <Search size={18} />
              <span>Search</span>
            </Link>
          </li>
          {/* <li className="nav-item hide-mobile">
            <Link to="/restaurants" className="nav-link" onClick={() => setIsOpen(false)}>
              <Percent size={18} />
              <span>Offers</span>
            </Link>
          </li> */}
          <li className="nav-item hide-mobile">
            <Link to="/" className="nav-link" onClick={() => setIsOpen(false)}>
              <HelpCircle size={18} />
              <span>Help</span>
            </Link>
          </li>

          {/* User authenticated links */}
          {user ? (
            <>
              {user.isRestaurent && (
                <li className="nav-item">
                  <Link to="/yourorders" className="nav-link" onClick={() => setIsOpen(false)}>
                    <ChefHat size={18} />
                    <span>Orders</span>
                  </Link>
                </li>
              )}
              <li className="nav-item">
                <Link to="/profile" className="nav-link" onClick={() => setIsOpen(false)}>
                  <User size={18} />
                  <span>{user.username}</span>
                </Link>
              </li>

            </>
          ) : (
            <li className="nav-item">
              <Link to="/login" className="nav-link" onClick={() => setIsOpen(false)}>
                <User size={18} />
                <span>Sign In</span>
              </Link>
            </li>
          )}

          <li className="nav-item">
            <Link to="/cart" className="nav-link cart-link" onClick={() => setIsOpen(false)}>
              <div className="cart-icon-wrapper">
                <ShoppingCart size={18} />
                {cartCount > 0 && <span className="cart-count-badge">{cartCount}</span>}
              </div>
              <span>Cart</span>
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}
