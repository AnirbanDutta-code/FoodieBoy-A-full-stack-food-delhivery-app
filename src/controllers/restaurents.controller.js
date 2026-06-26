import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Restaurent } from "../models/restaurents.model.js";
import { User } from "../models/user.model.js";
// import { Food } from "../models/foodItems.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";
// import { restaurantAPI } from "../../frontend/src/services/api.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const registerAsRestaurent = asyncHandler(async (req, res) => {
  const { name, openingTime, closingTime } = req.body;

  if ((!name, !openingTime, !closingTime)) {
    throw new ApiError(401, "all fileds are required ");
  }

  if (!req.userDetails) {
    throw new ApiError(401, "please login or register user frist");
  }

  const isNameAlreadyRegistered = await Restaurent.findOne({
    $or: [{ name: name }],
  });

  if (isNameAlreadyRegistered) {
    throw new ApiError(400, "name already registered please try diffrent name");
  }

  const isAlreadyHaveRestaurent = await Restaurent.findOne({
    belongsTo: req.userDetails?._id,
  });

  if (isAlreadyHaveRestaurent) {
    throw new ApiError(400, "only one retaurent can be registred per user");
  }

  let cloudImage;
  const imagePath = req.files?.image[0].path;
  cloudImage = await uploadOnCloudinary(imagePath);

  const createdRestaurent = await Restaurent.create({
    name: name,
    belongsTo: new mongoose.Types.ObjectId(req.userDetails?._id),
    openingTime: openingTime,
    closingTime: closingTime,
    image: cloudImage?.url,
  });

  if (!createdRestaurent) {
    throw new ApiError(
      500,
      "Something went wrong while registering as  restaurent "
    );
  }

  // ============= at last change user model ============
  const user = await User.findById(req.userDetails._id).select(
    "-password -refreshToken"
  );

  user.isRestaurent = true;
  user.restaurentId = createdRestaurent._id;
  await user.save({ validateBeforeSave: false });

  return res
    .status(201)
    .json(
      new ApiResponse(
        200,
        createdRestaurent,
        "registered as restaurent successfully"
      )
    );
});

const getAllRestaurent = asyncHandler(async (req, res) => {
  const restaurents = await Restaurent.find();

  if (!restaurents) {
    throw new ApiError(500, "Something went wrong while fetching restaurants");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, restaurents, "Restaurants fetched successfully")
    );
});

export { registerAsRestaurent, getAllRestaurent };
