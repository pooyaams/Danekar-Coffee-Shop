import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            maxlength: 30,
            minlength: 3,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true,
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

const Otp = mongoose.models.Otp || mongoose.model("Otp", otpSchema);

export default Otp;