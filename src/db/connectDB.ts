import mongoose from "mongoose";

const DB_URI = "mongodb://localhost:27017/";

export const connectDB = async () => {
  try {
    const con = await mongoose.connect(DB_URI);
    console.log(`db started at: ${con.connection.host}`);
  } catch (error) {
    console.log("something error while starting mongoDB ", error);
  }
};
