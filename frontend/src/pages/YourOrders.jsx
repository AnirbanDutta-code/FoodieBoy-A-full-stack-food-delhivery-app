import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChefHat, Clock, MapPin, Banknote, User, ShoppingBag, Check, XCircle } from "lucide-react";
import { orderAPI } from "../services/api";
import "./YourOrders.css";

export default function YourOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await orderAPI.getOrders();
        // Sort orders so the newest are first
        const sortedOrders = (response.data.data || []).sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setOrders(sortedOrders);
      } catch (err) {
        console.error("Error fetching restaurant orders:", err);
        setError("Failed to load restaurant orders. Please make sure you are logged in as a restaurant owner.");
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setError("");
      setSuccessMessage("");
      const response = await orderAPI.updateOrderStatus({
        orderId,
        status: newStatus
      });

      if (response.data.success) {
        // Update the order in state
        setOrders(prevOrders =>
          prevOrders.map(o => (o._id === orderId ? response.data.data : o))
        );
        setSuccessMessage("Order status updated successfully!");
        setTimeout(() => setSuccessMessage(""), 3000);
      }
    } catch (err) {
      console.error("Error updating order status:", err);
      setError(err.response?.data?.message || "Failed to update order status.");
    }
  };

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
      <div className="your-orders-loading">
        <div className="loading-spinner"></div>
        <p>Loading incoming orders...</p>
      </div>
    );
  }

  return (
    <div className="your-orders-page">
      <h1>Incoming Orders</h1>

      {successMessage && (
        <div className="orders-success-toast">
          <Check size={16} />
          <span>{successMessage}</span>
        </div>
      )}

      {error && <div className="orders-error-banner">{error}</div>}

      {orders.length === 0 ? (
        <div className="your-orders-empty">
          <ChefHat size={60} />
          <h2>No orders received yet</h2>
          <p>Once customers place orders at your restaurant, they will show up here!</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-card">
              <div className="order-card-header">
                <div className="header-left">
                  <div className="customer-info">
                    <User size={16} />
                    <span>
                      <strong>{order.user?.username || "Guest"}</strong> ({order.user?.email || "No email"})
                    </span>
                  </div>
                  <div className="order-date">
                    <Clock size={14} />
                    <span>{formatDate(order.createdAt)}</span>
                  </div>
                </div>
                <div className="header-right">
                  <div className="status-selector-container">
                    {/* Show status pill if order is not PENDING */}
                    {order.status !== "PENDING" && (
                      <span className={`status-pill ${getStatusClass(order.status)}`}>
                        {order.status}
                      </span>
                    )}

                    {/* Show Accept button only if PENDING */}
                    {order.status === "PENDING" && (
                      <button 
                        className="accept-order" 
                        onClick={(e) => handleStatusChange(order._id, "ACCEPTED AND PREPEARING")}
                        title="Accept Order"
                      >
                        <Check size={16} />
                      </button>
                    )}

                    {/* Show Cancel button if PENDING or ACCEPTED AND PREPEARING */}
                    {(order.status === "PENDING" || order.status === "ACCEPTED AND PREPEARING") && (
                      <button 
                        className="cancel-order" 
                        onClick={(e) => handleStatusChange(order._id, "CANCELLED BY RESTAURENT")}
                        title="Cancel Order"
                      >
                        <XCircle size={16} />
                      </button>
                    )}
                  </div>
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
                    <span><strong>Delivery Address:</strong> {order.deliveryAddress}</span>
                  </div>
                  <div className="detail-item">
                    <Banknote size={14} />
                    <span><strong>Payment Method:</strong> {order.paymentMethod}</span>
                  </div>
                </div>
              </div>

              <div className="order-card-footer">
                <span>Grand Total</span>
                <span className="footer-total">₹{order.totalPrice}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
