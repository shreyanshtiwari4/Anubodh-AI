import express from "express";
import { generateCourse } from "../controllers/course.controller.js";

const router = express.Router();

//Post /api/courses/generate
router.post("/generate", generateCourse);

export default router;