import { Router } from "express";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Restaurent } from "../models/restaurents.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
const router = Router();

const test = asyncHandler(
    async (req, res) => {
        console.log('running 1')
        const query = req.body.query

        const restaurants = await Restaurent.find({
            name: { $regex: query, $options: "i" }
        }).select("_id name rating openingTime closingTime image").limit(10);


        if (restaurants.length === 0) {
            return res.status(404).json(new ApiResponse(404, [], `No restaurants found matching "${query}"`));
        }

        return res
        .json(new ApiResponse(200 , restaurants))
    },)


// Protected route — user must be logged in so we know their userId
router.route("/test").post(verifyJwtToken, test);

export default router;


