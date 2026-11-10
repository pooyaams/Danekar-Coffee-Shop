import mongoose from "mongoose";

const variantSchema = new mongoose.Schema({
    label: { type: String, trim: true },
    weight: { type: Number, min: 0 },
    price: { type: Number, required: true, min: 0 },
    oldPrice: {
        type: Number,
        min: 0,
        validate: {
            validator(value) {
                return value == null || value > this.price;
            },
            message: "قیمت قبلی باید بیشتر از قیمت فعلی باشد.",
        },
    },
    stock: { type: Number, default: 0, min: 0 },
});

variantSchema.pre("validate", function (next) {
    if (!this.label) {
        if (this.weight) {
            this.label =
                this.weight >= 1000 && this.weight % 1000 === 0
                    ? `${(this.weight / 1000).toLocaleString("fa-IR")} کیلوگرم`
                    : `${this.weight.toLocaleString("fa-IR")} گرم`;
        } else {
            this.label = "استاندارد";
        }
    }
    next();
});

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
        description: { type: String, default: "" },
        shortDescription: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },

        category: {
            type: String,
            enum: ["اسپرسو", "دان کامل", "آسیاب‌شده", "کپسول", "لوازم دم‌آوری"],
            required: true,
        },
        productType: { type: String, enum: ["coffee", "equipment"], required: true },

        details: {
            // for coffee
            origin: { type: String, trim: true },
            roast: { type: String, enum: ["روشن", "متوسط", "تیره"] },
            process: { type: String, enum: ["واشد", "طبیعی (خشک)", "هانی"] },
            altitude: { type: Number, min: 0 },
            tastingNotes: { type: [String], default: undefined },

            // for equipment
            material: { type: String, trim: true },
            capacity: { type: String, trim: true },
            color: { type: String, trim: true },
        },

        badge: { type: String, enum: ["پرفروش", "محدود", "جدید"] },

        images: {
            type: [String],
            validate: {
                validator: (list) => list.length > 0,
                message: "حداقل یک تصویر لازم است.",
            },
        },

        variants: {
            type: [variantSchema],
            validate: {
                validator: (list) => list.length > 0,
                message: "حداقل یک ورینت لازم است.",
            },
        },

        minPrice: { type: Number, min: 0 },

        ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
        ratingCount: { type: Number, default: 0, min: 0 },
        soldCount: { type: Number, default: 0, min: 0 },

        isActive: { type: Boolean, default: true },
        isFeatured: { type: Boolean, default: false },
    },
    { timestamps: true }
);

productSchema.pre("validate", function (next) {
    this.productType = this.category === "لوازم دم‌آوری" ? "equipment" : "coffee";

    const prices = this.variants
        .map((v) => v.price)
        .filter((p) => typeof p === "number");
    if (prices.length) this.minPrice = Math.min(...prices);

    next();
});

export default mongoose.models.Product || mongoose.model("Product", productSchema);