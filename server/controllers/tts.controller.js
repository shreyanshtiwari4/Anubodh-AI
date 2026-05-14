import Lesson from "../models/lesson.model.js";
import { generateHinglishAudio } from "../services/tts.service.js";

export const generateTTS = async (req, res, next) => {
  try {
    //not to be confusted voiceName parameter is unused for now but later it might be used for the type of voice the user want
    //like male or female
    const { lessonId, text, voiceName } = req.body;

    let inputText = text;

    //if lessonId is provided then extracting lesson content
    if (lessonId) {
      const lesson = await Lesson.findById(lessonId);

      if (!lesson || lesson.status !== "ready") {
        return res.status(400).json({
          message: "Lesson not ready",
        });
      }

      //extracting text from structured content
      inputText = lesson.content
        .filter(
          (block) =>
            (block.type === "paragraph" || block.type === "heading") &&
            block.text &&
            block.text.trim()
        )
        .map((block) => block.text.trim())
        .join(". ");
    }

    //if no input text extracted or if lesson content is missing
    if (!inputText) {
      return res.status(400).json({
        message: "Text or lessonId required",
      });
    }

    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("TTS timeout")), 10000)
    );

    const audioBuffer = await Promise.race([
      generateHinglishAudio({ text: inputText }),
      timeout,
    ]);

    res.set({
      "Content-Type": "audio/wav",
      "Content-Disposition": "inline; filename=lesson.wav",
    });

    return res.send(audioBuffer);

  } catch (err) {
    next(err);
  }
};