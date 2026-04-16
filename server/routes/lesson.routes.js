import express from "express";
import {
    generateLesson,
    getLesson,
} from "../controllers/lesson.controller.js";

const router = express.Router();

//POST /api/lessons/generate
router.post("/generate", generateLesson);

//GET /api/lessons/lessonId
router.get("/:lessonId", getLesson);

export default router;