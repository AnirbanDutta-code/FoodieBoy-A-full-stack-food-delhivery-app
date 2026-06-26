import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, X, ShoppingCart, User, Home, LogOut, ClipboardList, ChefHat, Sun, Moon } from 'lucide-react'
import './Navbar.css'

export default function Navbar({ user, cartCount, themeColor, setThemeColor }) {
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    localStorage.removeItem('cart')
    window.location.href = '/'
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🥘</span>
          <span className="logo-text">FoodieBoy</span>
        </Link>

        <div className="menu-icon" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </div>

        <ul className={`nav-menu ${isOpen ? 'active' : ''}`}>
          <li className="nav-item">
            <Link to="/" className="nav-link" onClick={() => setIsOpen(false)}>
              <Home size={20} />
              <span>Home</span>
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/restaurants" className="nav-link" onClick={() => setIsOpen(false)}>
              <span>🍽️ Restaurants</span>
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/cart" className="nav-link cart-link" onClick={() => setIsOpen(false)}>
              <ShoppingCart size={20} />
              <span>Cart</span>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
          </li>

          {user ? (
            <>
              <li className="nav-item">
                <Link to="/orderhistory" className="nav-link" onClick={() => setIsOpen(false)}>
                  <ClipboardList size={20} />
                  <span>Order History</span>
                </Link>
              </li>

              {user.isRestaurent && (
                <li className="nav-item">
                  <Link to="/yourorders" className="nav-link" onClick={() => setIsOpen(false)}>
                    <ChefHat size={20} />
                    <span>Your Orders</span>
                  </Link>
                </li>
              )}

              <li className="nav-item">
                <Link to="/profile" className="nav-link" onClick={() => setIsOpen(false)}>
                  <User size={20} />
                  <span>{user.username}</span>
                </Link>
              </li>
              <li className="nav-item">
                <button className="nav-link logout-btn" onClick={() => {
                  handleLogout()
                  setIsOpen(false)
                }}>
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <Link to="/login" className="nav-link" onClick={() => setIsOpen(false)}>
                  Login
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/register" className="nav-link register-link" onClick={() => setIsOpen(false)}>
                  Sign Up
                </Link>
              </li>
            </>
          )}

          <li className="nav-item theme-controls-item">
            <div className="theme-switcher">
              {/* <button
                className="theme-mode-toggle"
                onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')}
                title={`Switch to ${themeMode === 'light' ? 'Dark' : 'Light'} Mode`}
              >
                {themeMode === 'light' ? <Moon size={20} /> : <Sun size={20} />}
              </button> */}

              <div className="color-presets">
                <button
                  className={`color-dot orange ${themeColor === 'orange' ? 'active' : ''}`}
                  onClick={() => setThemeColor('orange')}
                  title="Sunset Orange"
                />
                <button
                  className={`color-dot blue ${themeColor === 'blue' ? 'active' : ''}`}
                  onClick={() => setThemeColor('blue')}
                  title="Ocean Blue"
                />
                <button
                  className={`color-dot green ${themeColor === 'green' ? 'active' : ''}`}
                  onClick={() => setThemeColor('green')}
                  title="Emerald Green"
                />
                <button
                  className={`color-dot purple ${themeColor === 'purple' ? 'active' : ''}`}
                  onClick={() => setThemeColor('purple')}
                  title="Cyberpunk Purple"
                />
              </div>
            </div>
          </li>
        </ul>
      </div>
    </nav>
  )
}
