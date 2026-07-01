import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const restaurentSchema = new Schema(
  {
    belongsTo: {
      type: mongoose.Types.ObjectId,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      ref: "resturent rating",
    },
    openingTime: {
      type: Number,
      required: true,
    },
    closingTime: {
      type: Number,
      required: true,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
      },
      coordinates: {
        type: [Number],    // [longitude, latitude]  ← note: lng first, then lat
        required: true,
      }
    },
  },
  {
    timestamps: true,
  }
);

restaurentSchema.plugin(mongooseAggregatePaginate);

// 2dsphere index enables geospatial queries ($nearSphere, $geoWithin etc.)
restaurentSchema.index({ location: "2dsphere" });

export const Restaurent = mongoose.model("Restaurent", restaurentSchema);
