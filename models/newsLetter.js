import mongoose from "mongoose";

const newsLetterSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    }
}, {
    timestamps: true
});

export default mongoose.models.NewsLetter || mongoose.model('NewsLetter', newsLetterSchema);