import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Clock, MapPin, Banknote, ShoppingBag } from "lucide-react";
import { orderAPI } from "../services/api";
import "./OrderHistory.css";

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await orderAPI.listOrders();
        setOrders(response.data.data || []);
      } catch (err) {
        console.error("Error fetching order history:", err);
        setError("Failed to fetch order history. Please try again later.");
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusClass = (status) => {
    const formatted = (status || "").toUpperCase();
    if (formatted.includes("CANCELLED")) return "status-cancelled";
    if (formatted === "DELIVERED") return "status-delivered";
    if (formatted === "READY") return "status-ready";
    if (formatted.includes("PREPARING") || formatted.includes("PREPEARING")) return "status-preparing";
    if (formatted === "CONFIRMED") return "status-confirmed";
    return "status-pending";
  };

  if (loading) {
    return (
      <div className="order-history-loading">
        <div className="loading-spinner"></div>
        <p>Loading your order history...</p>
      </div>
    );
  }

  return (
    <div className="order-history-page">
      <h1>Your Order History</h1>

      {error && <div className="order-history-error">{error}</div>}

      {orders.length === 0 ? (
        <div className="order-history-empty">
          <ClipboardList size={60} />
          <h2>No orders placed yet</h2>
          <p>Explore our menu and place your first order!</p>
          <Link to="/restaurants" className="btn btn-primary">
            Browse Restaurants
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-card">
              <div className="order-card-header">
                <div className="header-left">
                  <h3>{order.restaurant?.name || "Restaurant"}</h3>
                  <div className="order-date">
                    <Clock size={14} />
                    <span>{formatDate(order.createdAt)}</span>
                  </div>
                </div>
                <div className="header-right">
                  <span className={`status-pill ${getStatusClass(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="order-card-body">
                <div className="order-items-summary">
                  {order.orderItems.map((item) => (
                    <div key={item._id} className="order-item-row">
                      <span className="item-name-quantity">
                        <ShoppingBag size={14} />
                        <strong>{item.quantity}x</strong> {item.foodItem?.name || "Food Item"}
                      </span>
                      <span className="item-price-sum">
                        ₹{(item.foodItem?.price || 0) * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="order-footer-details">
                  <div className="detail-item">
                    <MapPin size={14} />
                    <span><strong>Delivery to:</strong> {order.deliveryAddress}</span>
                  </div>
                  <div className="detail-item">
                    <Banknote size={14} />
                    <span><strong>Payment Method:</strong> {order.paymentMethod}</span>
                  </div>
                </div>
              </div>

              <div className="order-card-footer">
                <span>Total Paid</span>
                <span className="footer-total">₹{order.totalPrice}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
