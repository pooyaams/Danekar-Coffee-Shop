import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
    {
        phone: {
            type: String,
            required: true,
            trim: true,
        },

        fullName: {
            type: String,
            trim: true,
        },

        purpose: {
            type: String,
            enum: ["login", "register"],
            required: true,
        },

        code: {
            type: String,
            required: true,
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        attempts: {
            type: Number,
            default: 0,
        }
    },
    {
        timestamps: true,
    }
);

// برای هر شماره و هدف فقط یک کد فعال
otpSchema.index(
    {phone: 1, purpose: 1},
    {unique: true}
);

// حذف خودکار رکوردهای منقضی‌شده
otpSchema.index(
    {expiresAt: 1},
    {expireAfterSeconds: 0}
);

const Otp = mongoose.models.Otp || mongoose.model("Otp", otpSchema);

export default Otp;