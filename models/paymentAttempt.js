import mongoose from "mongoose";

const paymentAttemptSchema = new mongoose.Schema(
    {
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true,
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        amount: {
            type: Number,
            required: true,
            min: 0,
        },

        provider: {
            type: String,
            required: true,
            enum: ["mock", "zarinpal"],
            default: "mock",
        },

        status: {
            type: String,
            required: true,
            enum: [
                "pending",
                "successful",
                "failed",
                "unknown",
            ],
            default: "pending",
        },

        authority: {
            type: String,
            default: null,
        },

        referenceId: {
            type: String,
            default: null,
        },

        failureReason: {
            type: String,
            default: null,
        },

        paidAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

paymentAttemptSchema.index({
    order: 1,
    createdAt: -1,
});

paymentAttemptSchema.index(
    { referenceId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            referenceId: { $type: "string" },
        },
    }
);

const PaymentAttempt =
    mongoose.models.PaymentAttempt ||
    mongoose.model("PaymentAttempt", paymentAttemptSchema);

export default PaymentAttempt;
