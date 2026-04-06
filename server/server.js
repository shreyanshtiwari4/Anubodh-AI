import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

dotenv.config();

const app = express();

//Middlewares to be used
app.use(cors());
app.use(express.json());

//test route
app.get("/",(req,res) => {
    res.send("API is runnnig.......");
});

//connect DB
connectDB();

//Server start
const PORT = process.env.PORT || 5050;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});