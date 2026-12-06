
import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },
        productName: {
            type: String,
            required: true,
            trim: true,
        },
        productImage: {
            type: String,
            default: "",
        },
        variantId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },
        variantLabel: {
            type: String,
            required: true,
        },
        weight: {
            type: Number,
            default: null,
        },
        grind: {
            type: String,
            default: null,
        },
        unitPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
        },
        totalPrice: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    {
        _id: false,
    }
);

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        fullName: { type: String, required: true, trim: true },
        phone: { type: String, required: true, trim: true },
        email: { type: String, default: "", trim: true },
        province: { type: String, required: true, trim: true },
        city: { type: String, required: true, trim: true },
        address: { type: String, required: true, trim: true },
        plaque: { type: String, default: "", trim: true },
        unit: { type: String, default: "", trim: true },
        postalCode: { type: String, required: true, trim: true },

        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (items) => items.length > 0,
                message: "سفارش باید حداقل یک محصول داشته باشد.",
            },
        },

        subtotal: { type: Number, required: true, min: 0 },
        discountAmount: { type: Number, default: 0, min: 0 },
        shippingFee: { type: Number, required: true, min: 0 },
        totalPrice: { type: Number, required: true, min: 0 },

        coupon: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Coupon",
            default: null,
        },
        couponCode: {
            type: String,
            default: null,
        },

        note: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: "",
        },

        status: {
            type: String,
            enum: [
                "pending",
                "processing",
                "review_required",
                "shipped",
                "delivered",
                "cancelled",
                "expired",
            ],
            default: "pending",
        },

        reviewReason: {
            type: String,
            enum: [
                "insufficient_stock",
                "coupon_unavailable",
                "fulfillment_error",
                null,
            ],
            default: null,
        },

        reviewNote: {
            type: String,
            default: "",
            trim: true,
        },

        reviewedAt: {
            type: Date,
            default: null,
        },

        cartClearedAt: {
            type: Date,
            default: null,
        },

        paymentStatus: {
            type: String,
            enum: [
                "unpaid",
                "paid",
                "failed",
                "refunded",
            ],
            default: "unpaid",
        },

        paymentReference: {
            type: String,
            default: null,
        },

        trackingCode: {
            type: String,
            required: true,
            unique: true,
            immutable: true,
            match: /^\d{8}$/,
        },
    },
    {
        timestamps: true,
    }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

const Order =
    mongoose.models.Order ||
    mongoose.model("Order", orderSchema);

export default Order;
