import express from "express";
import { getYouTubeVideos } from "../controllers/youtube.controller.js";

const router = express.Router();

//GET /api/youtube?query=...
router.get("/", getYouTubeVideos);

export default router;