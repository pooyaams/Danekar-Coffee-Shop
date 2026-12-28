
import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },

        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
            validate: {
                validator: Number.isInteger,
                message: "امتیاز باید عدد صحیحی بین ۱ تا ۵ باشد.",
            },
        },

        comment: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 2000,
        },

        status: {
            type: String,
            enum: ["approved", "pending", "rejected"],
            default: "pending",
        },
    },
    {
        timestamps: true,
    }
);

reviewSchema.index({ product: 1, status: 1, createdAt: -1 });
reviewSchema.index({ user: 1, createdAt: -1 });

const Review =
    mongoose.models.Review ||
    mongoose.model("Review", reviewSchema);

export default Review;
