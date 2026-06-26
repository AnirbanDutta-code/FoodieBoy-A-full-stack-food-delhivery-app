import mongoose, { Schema } from "mongoose";

const foodSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            ref: "User"
        },
        foodImage: {
            type: String, // cloudinery image url
            required: true
        },
        price: {
            type: Number,
            required: true
        },
        isNonVeg: {
            type: Boolean,
            ref: "Veg Nonveg"
        },
        isSpicy: {
            type: Boolean,
            ref: "Spicy"
        },
        restaurent: {
            type: Schema.Types.ObjectId,
            ref: "Resturent",
            required: true
        },
        description: {
            type: String,
            required: true
        },
        rating: {
            type: Number
        }
    },
    {
        timestamps: true
    }
)

foodSchema.index({ price: 1 })
foodSchema.index({ updatedAt: -1 })
foodSchema.index({ restaurent: 1 })

export const Food = mongoose.model("food", foodSchema)