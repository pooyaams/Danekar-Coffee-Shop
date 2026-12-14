import mongoose from "mongoose";

const contactMessageSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },

        phone: {
            type: String,
            required: true,
            trim: true,
            match: /^09\d{9}$/,
        },

        subject: {
            type: String,
            enum: ["order", "product", "wholesale", "other"],
            required: true,
        },

        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000,
        },

        status: {
            type: String,
            enum: ["unread", "read"],
            default: "unread",
        },

    },
    {
        timestamps: true,
    }
);

contactMessageSchema.index({ status: 1, createdAt: -1 });
contactMessageSchema.index({ phone: 1, createdAt: -1 });

export default mongoose.models.ContactMessage ||
mongoose.model("ContactMessage", contactMessageSchema);
