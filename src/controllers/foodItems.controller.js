import { Food } from "../models/foodItems.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { Restaurent } from "../models/restaurents.model.js";

const addFoodItem = asyncHandler(async (req, res) => {
  // console.log(req.body)

  const { name, price, isNonVeg, isSpicy, description } = req.body;
  console.log(req.body);

  if (price <= 10) {
    throw new ApiError(400, "price should not be les then 10  ");
  }

  if (!name || !isNonVeg || !isSpicy || !description) {
    throw new ApiError(400, "all fields are required");
  }

  const foodImgLocalPath = req.files?.foodImage[0].path;

  if (!foodImgLocalPath) {
    throw new ApiError(400, "food image is required");
  }

  let foodImgCLoudPath;

  if (foodImgLocalPath) {
    foodImgCLoudPath = await uploadOnCloudinary(foodImgLocalPath);
  }

  const restaurentId = await Restaurent.findOne({ "belongsTo": req.userDetails._id }).select("_id");
  const createdFood = Food.create({
    name: name,
    price: price,
    foodImage: foodImgCLoudPath.url,
    isNonVeg: isNonVeg,
    isSpicy: isSpicy,
    restaurent: restaurentId,
    description: description,
  });

  if (!createdFood) {
    throw new ApiError(404, "error while creating item ");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, "food item added sucessfully"));
});

const getAllFood = asyncHandler(async (req, res) => {
  const userId = req.userDetails._id

  const restaurentId = await Restaurent.findOne({ "belongsTo": userId }).select("_id");
  console.log(restaurentId._id)
  const food = await Food.find({ "restaurent": restaurentId }).select("-createdAt -__v -updatedAt");
  if (!food) {
    throw new ApiError(400, "No food belogs to this restaurent");
  }
  console.log(food)
  return res
    .status(200)
    .json(new ApiResponse(200, food, "foods fetched successful"));
});


const getFoodList = asyncHandler(async (req, res) => {
  // console.log(req.query)

  if (!req.query.id) {
    throw new ApiError(400, "please give restaurent id")
  }
  const restaurentId = req.query.id
  console.log(restaurentId)

  const foods = await Food.find({ "restaurent": restaurentId }).select("-createdAt -__v -updatedAt")
  console.log(foods)

  return res
    .status(200)
    .json(new ApiResponse(200, foods, "foods fetched successfully"))

})

const listFoods = asyncHandler(async (req, res) => {

  if (!req.body.sortby) {
    throw new ApiError(400, "please provide sortby and descending")
  }

  const { sortby, descending } = req.body

  let foods
  if (sortby == "price") {
    foods = await Food.find().sort({ [sortby]: descending })
  }
  else if (sortby == "updatedAt") {
    foods = await Food.find().sort({ [sortby]: descending })
  }

  return res
    .status(200)
    .json(new ApiResponse(200, foods, "foods fetched successfully"))

})

export { addFoodItem, getAllFood, getFoodList, listFoods };
