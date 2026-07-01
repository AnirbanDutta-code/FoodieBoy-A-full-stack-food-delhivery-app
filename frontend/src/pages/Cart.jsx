import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus } from 'lucide-react'
import './Cart.css'

export default function Cart({ cart, setCart }) {
  const navigate = useNavigate()
  const updateQuantity = (cartId, delta) => {
    setCart(cart.map(item =>
      item.cartId === cartId
        ? { ...item, quantity: Math.max(1, (item.quantity || 1) + delta) }
        : item
    ))
  }

  const removeFromCart = (cartId) => {
    setCart(cart.filter(item => item.cartId !== cartId))
  }

  const groupedByRestaurant = cart.reduce((acc, item) => {
    if (!acc[item.restaurantName]) {
      acc[item.restaurantName] = []
    }
    acc[item.restaurantName].push(item)
    return acc
  }, {})

  const subtotal = cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0)
  const deliveryFee = subtotal > 0 ? 50 : 0
  const tax = Math.round(subtotal * 0.05)
  const total = subtotal + deliveryFee + tax

  if (cart.length === 0) {
    return (
      <div className="cart-empty">
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <p>Add some delicious food to get started</p>
          <Link to="/restaurants" className="btn btn-primary">
            Browse Restaurants
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-container">
      <h1>Your Cart</h1>

      {/* cart layout */}
      <div className="cart-content">
        {/* cart items list */}
        <div className="cart-items">
          {Object.entries(groupedByRestaurant).map(([restaurant, items]) => (
            <div key={restaurant} className="restaurant-section">
              <h3>{restaurant}</h3>
              {items.map(item => (
                <div key={item.cartId} className="cart-item">
                  <div className="item-details">
                    <h4>{item.name}</h4>
                    <p>₹{item.price}</p>
                  </div>

                  <div className="item-controls">
                    <button onClick={() => updateQuantity(item.cartId, -1)}>
                      <Minus size={18} />
                    </button>
                    <span>{item.quantity || 1}</span>
                    <button onClick={() => updateQuantity(item.cartId, 1)}>
                      <Plus size={18} />
                    </button>
                  </div>

                  <div className="item-total">
                    ₹{item.price * (item.quantity || 1)}
                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.cartId)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          ))}
          <div>
            
          </div>
        </div>

        {/* order summary section */}
        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="summary-row">
            <span>Delivery Fee</span>
            <span>₹{deliveryFee}</span>
          </div>
          <div className="summary-row">
            <span>Tax (5%)</span>
            <span>₹{tax}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>₹{total}</span>
          </div>
          {/* checkout button */}
          <button
            className="btn btn-primary btn-checkout"
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  )
}
