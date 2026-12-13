import mongoose from "mongoose";

const articleSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true },
        excerpt: { type: String, trim: true },
        content: { type: String, required: true },
        image: { type: String, required: true },

        category: {
            type: String,
            enum: ["دم‌آوری", "تجهیزات", "مبدأ‌شناسی", "اخبار"],
            required: true,
        },
        tags: [String],

        author: {
            name: { type: String, required: true },
            bio: { type: String },
        },

        readingTime: { type: Number, min: 1 },
        isFeatured: { type: Boolean, default: false },
        isPublished: { type: Boolean, default: false },
        publishedAt: { type: Date },
    },
    { timestamps: true }
);

// calculating reading time (every 200 words in 1 min)
articleSchema.pre("validate", function (next) {
    if (this.content) {
        const words = this.content.trim().split(/\s+/).length;
        this.readingTime = Math.max(1, Math.ceil(words / 200));
    }
    next();
});

export default mongoose.models.Article ||
mongoose.model("Article", articleSchema);