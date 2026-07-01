import { Cart } from "../models/cart.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Restaurent } from "../models/restaurents.model.js";
import { calculateOrderPrice } from "./order.controller.js";


//  ===== handel reqests for handeling cart  by user ===
const addToCart = asyncHandler(async (req, res) => {

    const { foodInfo, restaurentId } = req.body;

    if (!foodInfo || !restaurentId) {
        throw new ApiError(400, "all fields are required");
    }

    const totalPrice = await calculateOrderPrice(foodInfo);

    const restaurentChck = await Restaurent.findById(restaurentId).select(" _id")
    if (!restaurentChck) {
        throw new ApiError(400, "Restaurent not found ")
    }

    const cart = await Cart.create({
        user: req.userDetails._id,
        orderItems: foodInfo,
        totalPrice: totalPrice,
        restaurant: restaurentId,
    });

    res.status(201).json(new ApiResponse(201, cart, "cart created successfully"));
});

export { addToCart }