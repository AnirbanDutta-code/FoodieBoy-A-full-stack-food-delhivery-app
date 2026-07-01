import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js"
import { User } from "../models/user.model.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"
import mongoose from "mongoose";
import bcrypt from "bcrypt"

// ================== Generate Access and Refresh Token ==================
//  ===== helper: generate access and refresh tokens for a user =====
const generateAccessAndRefreshToken = async (userId) => {
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })

        return { accessToken, refreshToken }
    }
    catch (error) {
        // throw new ApiError(500, `Something went wrong while generating referesh and access token ${error}`)
    }
}



// =========================== REGISTRATION HANDEL  ===============================

//  ===== register a new user (with avatar upload to cloudinary) =====
const registerUser = asyncHandler(async (req, res) => {

    // ============================== Validate Input Fields 
    const { fullName, userName, email, password } = req.body

    if ([fullName, userName, email, password].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "All fields are required")
    }

    // =============Check if User Already Exists 
    const existedUserName = await User.findOne({
        $or: [{ username: userName }]
    })

    const existedEmail = await User.findOne({
        $or: [{ email: email }]
    })


    if (existedUserName) {
        throw new ApiError(409, "username already existed , try diffrent one ")
    }
    else if (existedEmail) {
        throw new ApiError(409, "emailId  already existed , try diffrent one ")
    }


    // ================== Handle File Uploads 
    const avatarLocalPath = req.files?.avatar[0].path

    const coverImageLocalPath = null
    if (req.files?.coverImage) {
        const coverImageLocalPath = req.files?.coverImage[0]?.path;
    }

    if (!avatarLocalPath) {
        throw new ApiError(409, "avatar images is required")
    }

    let cloudAvatar;
    let cloudCoverImage;

    // ================= Uploads
    cloudAvatar = await uploadOnCloudinary(avatarLocalPath)


    if (coverImageLocalPath) {
        cloudCoverImage = await uploadOnCloudinary(coverImageLocalPath)
    }

    // =============== create new user 
    const newUser = await User.create({
        username: userName,
        email: email,
        fullName: fullName,
        avatar: cloudAvatar.url|| "",
        password: password,
        isRestaurent: false,
        address: 'no adress saved',
        coverImage: cloudCoverImage?.url || "",
    })

    const createdUser = await User.findById(newUser._id).select(
        "-password -refreshToken"
    )
    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user")
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser, "User registered Successfully")
    )
})

/*

================== POSTMAN REQUEST FORMAT FOR REGISTER USER ==================

Method: POST
URL: http://localhost:8000/api/users/register

Headers:
- Content-Type: multipart/form-data (automatically set when using form-data in Postman)

Body (form-data):
- fullName: "John Doe" (text)
- userName: "johndoe" (text)
- email: "john@example.com" (text)
- password: "SecurePassword123" (text)
- avatar: [select image file] (file)
- coverImage: [select image file] (file, optional)

Example Response on Success (201):
{
    "statusCode": 201,
    "data": {
        "_id": "507f1f77bcf86cd799439011",
        "username": "johndoe",
        "email": "john@example.com",
        "fullName": "John Doe",
        "avatar": "https://cloudinary.com/...",
        "coverImage": "https://cloudinary.com/...",
        "createdAt": "2026-06-10T10:30:00.000Z",
        "updatedAt": "2026-06-10T10:30:00.000Z"
    },
    "message": "User registered Successfully"
}

================== END DEMO ==================
*/
// ============================== LOGIN HANDEL =============================

//  ===== login user and return access + refresh tokens =====
const loginUser = asyncHandler(async (req, res) => {

    if (!req.body || Object.keys(req.body).length === 0) {
        throw new ApiError(400, "Request body is empty")
    }

    const { email, password } = req.body

    if ([email, password].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "All fields are required")
    }

    const userExists = await User.findOne({ email: email })

    if (!userExists) {
        throw new ApiError(500, "No user found with this email")
    }


    const isPasswordValid = await userExists.isPasswordCorrect(password)

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid password")
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(userExists._id)

    const loggedInUser = await User.findById(userExists._id).select("-password -refreshToken")


    return res
        .status(200)
        .cookie("accessToken", accessToken)
        .cookie("refreshToken", refreshToken)
        .json(
            new ApiResponse(200, {
                user: loggedInUser
            }, "user logged in successfully")
        )
}
)


//  ===== logout user and clear auth cookies =====
const logoutUser = asyncHandler(async (req, res) => {

    await User.findByIdAndUpdate(req.userDetails._id,
        {
            $unset: {
                refreshToken: 1
            }
        },
        {
            after: true
        }
    )

    const secure = {
        httpOnly: true,
        secure: true
    }

    return res
        .status(200)
        .clearCookie("accessToken")
        .clearCookie("refreshToken")
        .json(
            new ApiResponse(200, {}, "user logged out succesfully")
        )
})


//  ===== change user password (requires old password verification) =====
const changePassword = asyncHandler(async (req, res) => {

    const { oldPassword, newPassword } = req.body

    if (!oldPassword || !newPassword) {
        throw new ApiError(401, "all fields are required")
    }

    const userExists = await User.findOne(req.user?._id)

    if (!userExists) {
        throw new ApiError(500, "No user found , cannot change password ")
    }

    const isPasswordValid = await userExists.isPasswordCorrect(oldPassword)

    if (!isPasswordValid) {
        throw new ApiError(400, "incorret old password")
    }
    userExists.password = newPassword
    await userExists.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Password changed successfully"))
})


export { registerUser, loginUser, logoutUser, changePassword }