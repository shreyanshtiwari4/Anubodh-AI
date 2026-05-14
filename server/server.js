import 'dotenv/config';
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import testRoutes from "./routes/test.routes.js";
import jobRoutes from "./routes/job.routes.js";
import courseRoutes from "./routes/course.routes.js"
import lessonRoutes from "./routes/lesson.routes.js"
import youtubeRoutes from "./routes/youtube.routes.js"
import ttsRoutes from "./routes/tts.routes.js"

const app = express();

//Middlewares to be used
app.use(cors());
app.use(express.json());
app.use("/api/test", testRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/youtube", youtubeRoutes);
app.use("/api/tts", ttsRoutes);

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