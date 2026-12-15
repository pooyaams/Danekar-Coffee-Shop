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

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        purpose: {
            type: String,
            enum: ["login", "register", "add-phone"],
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
        },
    },
    {
        timestamps: true,
    }
);

otpSchema.index(
    { phone: 1, purpose: 1 },
    { unique: true }
);

otpSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const Otp = mongoose.models.Otp || mongoose.model("Otp", otpSchema);

export default Otp;