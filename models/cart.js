import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
    },
    variantId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
    },
    grind: {
        type: String,
        enum: ["دان کامل (بدون آسیاب)", "آسیاب اسپرسو", "آسیاب درسیو / فیلتر", "آسیاب فرنچ‌پرس"],
        default: "دان کامل (بدون آسیاب)",
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
    },
});

const cartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
    },
    items: [cartItemSchema],
});

export default mongoose.models.Cart ||
mongoose.model("Cart", cartSchema);