import mongoose from "mongoose";

export async function connectToDB() {
    if (mongoose.connections[0].readyState) return;

    try {
        await mongoose.connect(process.env.MONGODB_URI);
    }catch (err) {
        console.log("mongo db error: ", err)
    }

    console.log("Connected to DB!");
}