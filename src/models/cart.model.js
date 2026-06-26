import mongoose, { model, Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const cart = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        orderItems: [{
            foodItem: {
                type: Schema.Types.ObjectId,
                ref: "food",
                required: true
            },
            quantity: {
                type: Number,
                required: true,
                default: 1
            }
        }],
        totalPrice: {
            type: Number,
            required: true
        },
        restaurant: {
            type: Schema.Types.ObjectId,
            ref: "Restaurent",
            required: true,
        }
    },
    {
        timestamps: true,

    }
)



cart.plugin(mongooseAggregatePaginate);

export const Cart = mongoose.model("cart", cart) 