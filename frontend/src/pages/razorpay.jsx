import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CreditCard, ShieldCheck, IndianRupee, CheckCircle2, AlertOctagon } from "lucide-react";
import "./razorpay.css";
import "./Checkout.css";
import { razorpayAPI } from "../services/api";

function loadScript(src) {
    return new Promise((resolve) => {
        ``
        const script = document.createElement('script')
        script.src = src
        script.onload = () => {
            resolve(true)
        }
        script.onerror = () => {
            resolve(false)
        }
        document.body.appendChild(script)
    })
}

export default function Razorpay({ setCart }) {
    const location = useLocation();
    const navigate = useNavigate();
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        amount: location.state?.amount || "",
        currency: "INR",
        receipt: `receipt#${location.state?.orderId || 1}`,
        notes: { orderId: location.state?.orderId }
    })

    async function displayRazorpay() {
        const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js')

        if (!res) {
            alert('Razorpay failed to load!!')
            return
        }

        try {
            const { data: payment } = await razorpayAPI.createOrder(formData)

            const options = {
                key: payment.key,
                amount: payment.amount,
                currency: payment.currency,
                name: "Anirban Dutta",
                description: "Test Transaction",
                order_id: payment.id,
                callback_url: "http://127.0.0.1:8000/api/payment/paymentverify",
                prefill: {
                    name: "Anirban Dutta",
                    email: "anirban@email.com",
                    contact: "1122334456"
                },
                notes: {
                    address: "Kolkata"
                },
                theme: {
                    color: "#ff5200"
                },
                handler: function (response) {
                    razorpayAPI.verifyPayment({
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature
                    })
                        .then((res) => {
                            const data = res.data;
                            console.log(data)
                            if (data.status === "ok") {
                                console.log("success");
                                setSuccess(true);
                                if (setCart) {
                                    setCart([]);
                                }
                                localStorage.removeItem("cart");
                                setTimeout(() => {
                                    navigate("/orderhistory");
                                }, 3000);
                            } else {
                                alert("Payment verification failed");
                            }
                        })
                        .catch((error) => {
                            console.error("Error:", error);
                            alert("Error verifying payment");
                        });
                },
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();
        } catch (error) {
            console.error("Error initiating payment:", error);
            alert("Failed to initialize payment");
        }
    }

    if (success) {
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
        <div className="payment-page-container">
            <div className="payment-glass-card">
                <div className="payment-card-header">
                    <AlertOctagon size={50} className="redalert" />
                    <h1 className="redalert-text"> This payment getway is For test only  , No real money will be debited</h1>
                    {/* <p className="security-badge">Enter the amount below to donate or support </p> */}
                </div>

                <div className="payment-card-body">
                    <div className="amount-input-wrapper">
                        <span className="currency-symbol">₹</span>
                        <input
                            type="number"
                            className="amount-field"
                            placeholder="0.00"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        />
                    </div>

                    <button className="pay-now-button" onClick={displayRazorpay}>
                        <span>Pay Now</span>
                        <IndianRupee size={18} />
                    </button>
                </div>

                <div className="payment-card-footer">
                    <div className="security-badge">
                        <ShieldCheck size={16} />
                        <span className="secure">Secured by Rzorpay</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
