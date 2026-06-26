import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const verifyJwtToken = asyncHandler(async (req, _, next) => {
  const userAccesToken = req.cookies?.accessToken || ""


  if (!userAccesToken) {
    throw new ApiError(401, "Unauthorirzed request")
  }

 
  const decodedUserDetails = jwt.verify(userAccesToken, process.env.ACCESS_TOKEN_SECRET)

  if (!decodedUserDetails) {
    throw new ApiError(401, "invalid access token")
  }

  req.userDetails = await User.findById(decodedUserDetails._id).select("-password -refreshToken")

  next()
})

export { verifyJwtToken }