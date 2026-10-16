import mongoose from "mongoose";

const variantSchema = new mongoose.Schema({
    weight: { type: Number, required: true },
    price: { type: Number, required: true },
    oldPrice: { type: Number },
    stock: { type: Number, default: 0 },
});

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true },
        description: { type: String },

        category: {
            type: String,
            enum: ["اسپرسو", "دان کامل", "آسیاب‌شده", "کپسول", "لوازم دم‌آوری"],
            required: true,
        },
        roast: { type: String, enum: ["روشن", "متوسط", "تیره"] },
        process: { type: String, enum: ["واشد", "طبیعی (خشک)", "هانی"] },
        badge: { type: String, enum: ["پرفروش", "محدود", "جدید"] },
        origin: { type: String },
        altitude: { type: Number, min: 0 },
        tastingNotes: [String],

        images: [String],
        variants: [variantSchema],

        ratingAverage: { type: Number, default: 0 },
        ratingCount: { type: Number, default: 0 },
        soldCount: { type: Number, default: 0 },

        isActive: { type: Boolean, default: true },
        isFeatured: { type: Boolean, default: false },
    },
    { timestamps: true }
);

const Product = mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product