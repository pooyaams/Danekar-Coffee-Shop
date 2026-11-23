
import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true,
            minlength: 3,
            maxlength: 30,
        },

        discountPercentage: {
            type: Number,
            required: true,
            min: 1,
            max: 100,
        },

        usageLimit: {
            type: Number,
            required: true,
            min: 1,
        },

        usedCount: {
            type: Number,
            default: 0,
            min: 0,
        },

        validityDays: {
            type: Number,
            required: true,
            min: 1,
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        minimumPurchase: {
            type: Number,
            default: 0,
            min: 0,
        },

        maximumDiscount: {
            type: Number,
            default: null,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

couponSchema.pre("validate", function () {
    if (this.isNew && !this.expiresAt && this.validityDays) {
        this.expiresAt = new Date(
            Date.now() + this.validityDays * 24 * 60 * 60 * 1000
        );
    }
});

couponSchema.index({ code: 1 }, { unique: true });

const Coupon =
    mongoose.models.Coupon ||
    mongoose.model("Coupon", couponSchema);

export default Coupon;
