

export const addToCartByAI = (item, cart, setCart) => {
  console.log("running")
  const existingItemIndex = cart.findIndex(
    (cartItem) => (cartItem._id) === (item.foodId)
  );

  if (existingItemIndex > -1) {
    const newCart = [...cart];
    newCart[existingItemIndex] = {
      ...newCart[existingItemIndex],
      quantity: (newCart[existingItemIndex].quantity || 1) + 1,
    };
    setCart(newCart);
    navigate("/cart")
  } else {
    const cartItem = {
      ...item,
      quantity: 1,
      cartId: Date.now(),
    };
    setCart([...cart, cartItem]);
  }
};

const handlePlaceOrder = async () => {
  if (!paymentType) {
    setError("Please select a payment method to proceed.");
    return;
  }

  const foodInfo = cart.map((item) => ({
    foodItem: item._id || item.id,
    quantity: item.quantity || 1,
  }));

  try {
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


