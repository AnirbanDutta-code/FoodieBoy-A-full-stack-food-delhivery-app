import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import RestaurantBrowse from './pages/RestaurantBrowse'
import Cart from './pages/Cart'
import Profile from './pages/Profile'
import './App.css'
import RegisterRestaurent from './pages/RestaurentRegister'
import Checkout from './pages/Checkout'
import OrderHistory from './pages/OrderHistory'
import YourOrders from './pages/YourOrders'
import Razorpay from './pages/razorpay'
import PageTransition from './components/PageTransition'
import AiChatBubble from './components/AiChatBubble'

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart')
    return savedCart ? JSON.parse(savedCart) : []
  })

  const [themeMode, setThemeMode] = useState(() => {
    return 'light'
  })

  const [themeColor, setThemeColor] = useState(() => {
    return localStorage.getItem('theme-color') || 'orange'
  })

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem('user')
    }
  }, [user])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme-mode', themeMode)
    localStorage.setItem('theme-mode', themeMode)
  }, [themeMode])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme-color', themeColor)
    localStorage.setItem('theme-color', themeColor)
  }, [themeColor])

  const handleLogout = () => {
    setUser(null)
    setCart([])
    localStorage.removeItem('user')
    localStorage.removeItem('cart')
    localStorage.removeItem('token')
  }

  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0)

  return (
    <Router>
      <div className="app">
        <Navbar 
          user={user} 
          cartCount={cartCount} 
          // themeMode={themeMode}
          // setThemeMode={setThemeMode}
          themeColor={themeColor}
          setThemeColor={setThemeColor}
        />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<PageTransition><Home user={user} /></PageTransition>} />
            <Route path="/login" element={<PageTransition><Login setUser={setUser} /></PageTransition>} />
            <Route path="/register" element={<PageTransition><Register setUser={setUser} /></PageTransition>} />
            <Route path="/restaurants" element={<PageTransition><RestaurantBrowse cart={cart} setCart={setCart} /></PageTransition>} />
            <Route path="/cart" element={<PageTransition><Cart cart={cart} setCart={setCart} /></PageTransition>} />
            <Route path="/checkout" element={<PageTransition><Checkout cart={cart} setCart={setCart} /></PageTransition>} />
            <Route path="/orderhistory" element={<PageTransition><OrderHistory /></PageTransition>} />
            <Route path="/yourorders" element={<PageTransition><YourOrders /></PageTransition>} />
            <Route path="/profile" element={<PageTransition><Profile user={user} onLogout={handleLogout} /></PageTransition>} />
            <Route path="/razorpay" element={<PageTransition><Razorpay setCart={setCart} /></PageTransition>} />
            <Route path="/restaurentregister" element={<PageTransition><RegisterRestaurent /></PageTransition>} />
          </Routes>
        </main>
        <Footer />
        <AiChatBubble cart={cart} setCart={setCart} />
      </div>
    </Router>
  )
}

export default App
