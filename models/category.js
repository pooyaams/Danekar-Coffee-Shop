
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },

        slug: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            maxlength: 100,
            match: [
                /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                "شناسه دسته‌بندی معتبر نیست.",
            ],
        },

        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: 500,
        },

        productType: {
            type: String,
            enum: ["coffee", "equipment"],
            required: true,
        },

        requiresGrind: {
            type: Boolean,
            default: false,
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        sortOrder: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

categorySchema.index({ name: 1 }, { unique: true });
categorySchema.index({ slug: 1 }, { unique: true });
categorySchema.index({ sortOrder: 1, _id: 1 });

const Category =
    mongoose.models.Category ||
    mongoose.model("Category", categorySchema);

export default Category;
