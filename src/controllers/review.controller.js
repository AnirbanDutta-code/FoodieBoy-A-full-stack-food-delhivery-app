import { Review } from "../models/review.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Food } from "../models/foodItems.model.js";

//  ===== add a review and rating for a food item =====
const addReview = asyncHandler(async (req, res) => {
    const { content, foodId, rating } = req.body


    if (!content || !foodId || !rating) {
        throw new ApiError(400, "all fileds are required")
    }

    if (rating > 5 || rating < 0) {
        throw new ApiError(401, "rating must be between 0 to 5")
    }

    const food = await Food.findById(foodId)

    if (!food) {
        throw new ApiError(400, "food id is not valid")
    }

    const reviewed = await Review.create({
        content: content,
        food: foodId,
        rating: rating,
        reviewedBy: req.userDetails._id
    })

    if (!reviewed) {
        throw new ApiError(400, "failed to upload review")
    }
    food.rating = Number(rating)
    food.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "rating updated successfully"))
})

export { addReview }
