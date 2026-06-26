import mongoose, { model, Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const order = new Schema(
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
        paymentMethod: {
            type: String,
            enum: ["UPI", "CASH"],
            required: true
        },
        bill: {
            type: String,
            // required: true
        },
        restaurant: {
            type: Schema.Types.ObjectId,
            ref: "Restaurent",
            required: true,

        },
        status: {
            type: String,
            enum: ["PENDING", "ACCEPTED AND PREPEARING", "DELIVERED", "CANCELLED BY RESTAURENT"],
            default: "PENDING",

        },
        deliveryAddress: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true,

    }
)


order.pre("save", async function () {
    if (this.isNew) {
        return;
    }
    const original = await this.constructor.findById(this._id);
    if (original && (original.status === "CANCELLED BY RESTAURANT" || original.status === "DELIVERED")) {
        throw new Error("Cannot modify a cancelled or delivered order");
    }
});

order.plugin(mongooseAggregatePaginate);

export const Order = mongoose.model("orders", order)