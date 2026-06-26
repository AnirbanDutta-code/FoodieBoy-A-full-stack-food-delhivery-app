import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const commentSchema = new Schema(
    {
        content: {
            type: String,
            required: true
        },
        food: {
            type: Schema.Types.ObjectId,
        },
        reataurent: {
            type: Schema.Types.ObjectId,
            ref: "User"
        },
        rating: {
            type: Number,
            required: true
        },
        reviewedBy: {
            type: mongoose.Types.ObjectId,
            required: true
        }
    },
    {
        timestamps: true
    }
)


export const Review = mongoose.model("Comment", commentSchema)