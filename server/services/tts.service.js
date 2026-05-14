import { GoogleGenerativeAI } from "@google/generative-ai";
import googleTTS from "google-tts-api";
import axios from "axios";
import { withRetry } from "./ai.service.js"
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";
import fs from "fs/promises";
import path from "path";

ffmpeg.setFfmpegPath(ffmpegPath);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

//First translating English to Hinglish
const translateToHinglish = async (text) => {
  const prompt = `
Convert the following English text into Hinglish (Hindi written in Latin script).

Rules:
- Keep it natural and conversational
- Do NOT translate technical terms unnecessarily
- Maintain meaning

Text:
"${text}"

Return ONLY the converted text.
`;

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
  });

  return result.response.text();
};

//Second Generating Audio
const generateAudio = async (text) => {
  // Generate Google TTS URL
  const url = googleTTS.getAudioUrl(text, {
    lang: "hi",
    slow: false,
    host: "https://translate.google.com",
  });

  // Fetch audio as binary
  const response = await axios.get(url, {
    responseType: "arraybuffer",
  });

  return Buffer.from(response.data);
};

const convertMp3ToWav = async (mp3Buffer) => {
  const inputPath = path.join(process.cwd(), "temp-input.mp3");
  const outputPath = path.join(process.cwd(), "temp-output.wav");

  await fs.writeFile(inputPath, mp3Buffer);

  await new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .toFormat("wav")
      .on("end", resolve)
      .on("error", reject)
      .save(outputPath);
  });

  const wavBuffer = await fs.readFile(outputPath);

  // cleanup
  await fs.unlink(inputPath);
  await fs.unlink(outputPath);

  return wavBuffer;
};

//combining both the pipeline
export const generateHinglishAudio = async ({ text, voiceName }) => {
  //english->hinglish
  const hinglishText = await withRetry(() =>
    translateToHinglish(text)
  );

  //hinglish text->audio (first mp3 format is generated then it is being converted to .wav format)
  const mp3Buffer = await withRetry(() =>
    generateAudio(hinglishText)
  );

  const wavBuffer = await convertMp3ToWav(mp3Buffer);

  return wavBuffer;
};