import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Wallet, Banknote, ShieldCheck, ArrowLeft, Loader2 } from "lucide-react";
import { orderAPI } from "../services/api";
import "./Checkout.css";

export default function Checkout({ cart }) {
  const [paymentType, setPaymentType] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  // If cart is empty, redirect back to cart page
  useEffect(() => {
    if (cart.length === 0 && !success) {
      navigate("/cart");
    }
  }, [cart, success, navigate]);

  // Extract restaurant ID from cart items
  const restaurentId = cart[0]?.restaurent;

  const subtotal = cart.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
  const deliveryFee = subtotal > 0 ? 50 : 0;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;

  const handlePlaceOrder = async () => {
    if (!paymentType) {
      setError("Please select a payment method to proceed.");
      return;
    }
    setError("");
    setLoading(true);

    const foodInfo = cart.map((item) => ({
      foodItem: item._id || item.id,
      quantity: item.quantity || 1,
    }));

    try {
      console.log(cart)
      const response = await orderAPI.createOrder({
        foodInfo,
        restaurentId,
        paymentType,
      });

      if (response.status === 201 || response.data.statusCode === 201 || response.data.success) {
        if (paymentType === "UPI") {
          const orderId = response.data?.data?._id || response.data?.order?._id || response.data?._id;
          navigate("/razorpay", { state: { amount: total, orderId } });
        } else {
          setSuccess(true);
          // Clear cart locally and persist empty state
          setCart([]);
          localStorage.removeItem("cart");
          setTimeout(() => {
            navigate("/orderhistory");
          }, 3000);
        }
      } else {
        setError("Failed to place order. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Something went wrong while placing your order.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    {/* order success screen */ }
    return (

      <div className="order-success-screen">
        <div className="success-card">
          <div className="success-checkmark-wrapper">
            <CheckCircle2 size={80} className="success-icon" />
            <div className="pulse-ring"></div>
          </div>
          <h1>Order Placed!</h1>
          <p className="order-success-msg">
            Thank you for ordering with <strong>Delhivery</strong>.
          </p>
          <div className="order-details-summary">
            <p>Your food is being prepared and will be delivered shortly.</p>
            <p className="redirect-note">Redirecting to your orders profile page...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <button className="back-btn-link" onClick={() => navigate("/cart")}>
        <ArrowLeft size={16} /> Back to Cart
      </button>

      <h1>Checkout</h1>

      {/* checkout form and summary */}
      <div className="checkout-content">
        {/* payment selection section */}
        <div className="checkout-main">
          {error && <div className="checkout-error">{error}</div>}

          {/* Payment Selection */}
          <div className="checkout-section">
            <h3>Select Payment Method</h3>
            <p className="section-subtitle">Strictly choose from UPI or Cash on Delivery</p>

            <div className="payment-options">
              <div
                className={`payment-card ${paymentType === "UPI" ? "selected" : ""}`}
                onClick={() => setPaymentType("UPI")}
              >
                <div className="payment-radio">
                  <span className="radio-dot"></span>
                </div>
                <div className="payment-icon-wrapper">
                  <Wallet size={24} />
                </div>
                <div className="payment-info">
                  <h4>UPI (GPay, PhonePe, Paytm)</h4>
                  <p>Pay instantly using any UPI app</p>
                </div>
              </div>

              <div
                className={`payment-card ${paymentType === "CASH" ? "selected" : ""}`}
                onClick={() => setPaymentType("CASH")}
              >
                <div className="payment-radio">
                  <span className="radio-dot"></span>
                </div>
                <div className="payment-icon-wrapper">
                  <Banknote size={24} />
                </div>
                <div className="payment-info">
                  <h4>Cash on Delivery (CASH)</h4>
                  <p>Pay cash when your food arrives</p>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Banner */}
          <div className="security-banner">
            <ShieldCheck size={20} />
            <span>Secure & Safe Transactions. Delhivery guarantees fresh food delivery.</span>
          </div>
        </div>

        {/* order summary sidebar */}
        <div className="checkout-sidebar">
          <h3>Order Summary</h3>
          <div className="checkout-summary-items">
            {cart.map((item) => (
              <div key={item.cartId} className="summary-item-row">
                <div className="item-name-qty">
                  <span className="qty">{item.quantity}x</span>
                  <span className="name">{item.name}</span>
                </div>
                <span className="price">₹{item.price * (item.quantity || 1)}</span>
              </div>
            ))}
          </div>

          <div className="summary-billing">
            <div className="billing-row">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div className="billing-row">
              <span>Delivery Fee</span>
              <span>₹{deliveryFee}</span>
            </div>
            <div className="billing-row">
              <span>Tax (5%)</span>
              <span>₹{tax}</span>
            </div>
            <hr className="divider" />
            <div className="billing-row total">
              <span>Total to Pay</span>
              <span>₹{total}</span>
            </div>
          </div>

          <button
            className="btn btn-primary place-order-btn"
            onClick={handlePlaceOrder}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="spinner" size={18} />
                <span>Processing Order...</span>
              </>
            ) : (
              <span>Place Order (₹{total})</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
