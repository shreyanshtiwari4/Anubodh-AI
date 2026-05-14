import express from "express";
import { generateTTS } from "../controllers/tts.controller.js";

const router = express.Router();

router.post("/", generateTTS);

export default router;