import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL);
        console.log("DB is connected");
    } catch (err) {
        console.error("Database connection failed:", err);
        process.exit(1); // Exit if the database connection fails
    }
};

export default connectDB;