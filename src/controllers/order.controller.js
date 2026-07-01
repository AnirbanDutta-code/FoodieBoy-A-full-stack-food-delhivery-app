import { Order } from "../models/order.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Food } from "../models/foodItems.model.js";
import { Restaurent } from "../models/restaurents.model.js";



//  ===== helper: calculate total price from orderItems array =====
const calculateOrderPrice = async (orderItems) => {
    let foodIds;
    let foods;
    try {
        // Extract foodIds from the array
        foodIds = orderItems.map(item => item.foodItem);
        const uniqueFoodIds = [...new Set(foodIds)];

        // Fetch all foods in one query
        foods = await Food.find({ _id: { $in: uniqueFoodIds } });
    }
    catch (error) {
        throw new ApiError(400, "food Data is not in format ::  orderItems = [{ foodItem:foodId, quantity: 2 },{ foodItem:foodId, quantity: 3 },{ foodItem: foodId, quantity: 1 }]")
    }

    const uniqueFoodIds = [...new Set(foodIds)];
    if (!foods || foods.length !== uniqueFoodIds.length) {
        throw new ApiError(404, "Some food items not found");
    }

    // Create a map for quick price lookup
    const foodPriceMap = {};
    foods.forEach(food => {
        foodPriceMap[food._id.toString()] = food.price;
    });

    // Calculate total price: price × quantity for each item
    const totalPrice = orderItems.reduce((sum, item) => {
        const price = foodPriceMap[item.foodItem.toString()];
        return sum + (price * item.quantity);
    }, 0);

    return totalPrice;
};


//  ===== place a new food order (supports UPI and CASH payment) =====
const orderFood = asyncHandler(async (req, res) => {
    const { foodInfo, restaurentId, paymentType } = req.body;

    if (!foodInfo || !restaurentId || !paymentType) {
        throw new ApiError(400, "all fields are required");
    }
    const validPaymentTypes = ["UPI", "CASH"];

    if (!validPaymentTypes.includes(paymentType)) {
        throw new ApiError(400, "payment type must be UPI or CASH")
    }

    const totalPrice = await calculateOrderPrice(foodInfo);

    const restaurentChck = await Restaurent.findById(restaurentId).select(" _id")
    if (!restaurentChck) {
        throw new ApiError(400, "Restaurent not found ")
    }

    const order = await Order.create({
        user: req.userDetails._id,
        orderItems: foodInfo,
        totalPrice: totalPrice,
        paymentMethod: paymentType,
        restaurant: restaurentId,
        deliveryAddress: req.userDetails.address
    });

    res.status(201).json(new ApiResponse(201, order, "Order created successfully"));
});


//  ===== get all orders for the logged-in restaurent owner =====
const getOrders = asyncHandler(async (req, res) => {

    const userId = req.userDetails._id
    if (!req.userDetails.isRestaurent) {
        throw new ApiError(400, "only restaurent can access this route")
    }

    const restaurent = await Restaurent.findOne({ "belongsTo": userId })

    if (!restaurent) {
        throw new ApiError(400, "no restaurent found associated with you")
    }

    const order = await Order.find({
        "restaurant": restaurent._id
    })
        .populate("orderItems.foodItem")
        .populate("restaurant")
        .populate("user", "username email");

    return res.status(200).json(new ApiResponse(200, order, "order fetch successfully"))

})


//  ===== list all orders placed by the logged-in user =====
const listOrders = asyncHandler(async (req, res) => {

    const userId = req.userDetails._id
    const order = await Order.find({
        "user": userId
    })
        .populate("orderItems.foodItem")
        .populate("restaurant")
        .populate("user", "username email");

    return res.status(200).json(new ApiResponse(200, order, "order fetch successfully"))

})

//  ===== update the status of an order (restaurent owner only) =====
const updateOrderStatus = asyncHandler(async (req, res) => {
    const { orderId, status } = req.body;

    if (!orderId || !status) {
        throw new ApiError(400, "Order ID and status are required");
    }

    const validStatuses = ["PENDING", "ACCEPTED AND PREPEARING", "DELIVERED", "CANCELLED BY RESTAURENT"];
    if (!validStatuses.includes(status)) {
        throw new ApiError(400, "Invalid status value");
    }

    const order = await Order.findById(orderId);
    if (!order) {
        throw new ApiError(404, "Order not found");
    }

    // Verify restaurant owner
    const restaurent = await Restaurent.findOne({ "belongsTo": req.userDetails._id });
    if (!restaurent || order.restaurant.toString() !== restaurent._id.toString()) {
        throw new ApiError(403, "You do not have permission to update this order");
    }

    order.status = status;
    await order.save();

    const updatedOrder = await Order.findById(orderId)
        .populate("orderItems.foodItem")
        .populate("restaurant")
        .populate("user", "username email");

    return res.status(200).json(new ApiResponse(200, updatedOrder, "Order status updated successfully"));
});

export { orderFood, calculateOrderPrice, getOrders, listOrders, updateOrderStatus }