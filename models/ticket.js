
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        from: {
            type: String,
            enum: ["user", "support"],
            required: true,
        },
        text: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 5000,
        },
        createdAt: {
            type: Date,
            default: Date.now,
        },
    }
);

const ticketSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        subject: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 150,
        },
        department: {
            type: String,
            required: true,
            enum: [
                "پیگیری سفارش",
                "مشکل پرداخت",
                "سوال درباره‌ی محصول",
                "مرجوعی کالا",
                "سایر",
            ],
        },
        status: {
            type: String,
            enum: ["open", "answered", "closed"],
            default: "open",
        },
        messages: {
            type: [messageSchema],
            validate: {
                validator: (messages) => messages.length > 0,
                message: "هر تیکت باید حداقل یک پیام داشته باشد.",
            },
        },
        ticketNumber: {
            type: Number,
            unique: true,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

ticketSchema.index({ user: 1, createdAt: -1 });
ticketSchema.index({ status: 1, updatedAt: -1 });
ticketSchema.index({ ticketNumber: 1 }, { unique: true });

const Ticket =
    mongoose.models.Ticket ||
    mongoose.model("Ticket", ticketSchema);

export default Ticket;
