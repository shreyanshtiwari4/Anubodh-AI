import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
});

const safeParse = (text) => {
  try {
    let cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const start = cleaned.indexOf("{");
    if (start === -1) return null;

    // Quick truncation check — valid JSON must end with }
    const trimmed = cleaned.substring(start).trim();
    if (!trimmed.endsWith("}")) {
      console.warn("⚠️  Response appears truncated (doesn't end with })");
      return null;
    }

    return JSON.parse(trimmed);
  } catch {
    return null;
  }
};

//retry atleast two times, as the response can fail mid way due to multiple reasons
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

export const withRetry = async (fn, retries = 2) => {
    let lastError; //will be useful for debugging purpose
    for (let i = 1; i <= retries; i++) {
        try{
            return await fn();
        }catch(err){
            lastError = err;

            console.log(`Retry attempt ${i} failed:`, err.message);

            const shouldRetry =
                err.status === 503 ||
                err.status === 429 ||
                err.message.includes("Invalid JSON");

            if (!shouldRetry) {
                throw err; //no retry for logical or system errors
            }
            const delay = 1000 * i;
            console.log(`Retrying after ${delay}ms...`);
            await sleep(delay);
        }
    }
    throw lastError;
};

//course generation prompt
export const generateCourseAI = async (topic) => {
    return withRetry(async () => {
        const prompt = `
IMPORTANT:
- Return ONLY valid JSON
- Ensure JSON is complete and properly closed
- Do NOT truncate output
- Do NOT include any text before or after JSON

You are an expert curriculum designer.

Generate a structured course.

Topic: "${topic}"

FORMAT:
{
  "title": "string",
  "description": "string",
  "tags": ["string"],
  "modules": [
    {
      "title": "string",
      "lessons": [{ "title": "string" }]
    }
  ]
}

CONSTRAINTS:
- 4 to 6 modules
- each module must have 3 to 5 lessons
- logical progression from beginner to advanced
- keep titles concise (max 8–10 words)
- avoid overly long descriptions
- total lessons should not exceed 25

Return ONLY JSON.
`;

        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
                maxOutputTokens: 2000,
                temperature: 0.3,
            },
        });

        const text = result.response.text();

        console.log("AI Course Raw:", text);

        const parsed = safeParse(text);

        if (!parsed) throw new Error("Invalid JSON from AI");

        return parsed;
    });
};

//lesson generation prompt
export const generateLessonAI = async ({ courseTitle, moduleTitle, lessonTitle }) => {
  return withRetry(async () => {
    const prompt = `
IMPORTANT: Return ONLY valid JSON. No markdown. No extra text.

Generate complete lesson content.

Course: "${courseTitle}"
Module: "${moduleTitle}"
Lesson: "${lessonTitle}"

FORMAT:
{
  "title": "string",
  "objectives": ["string", "string"],
  "content": [
    { "type": "heading", "text": "string" },
    { "type": "paragraph", "text": "string" },
    { "type": "video", "query": "string" },
    { "type": "code", "language": "string", "text": "string" },
    {
      "type": "mcq",
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "answer": 0,
      "explanation": "string"
    }
  ]
}

STRICT CONSTRAINTS:
- Max 2 headings, 3 paragraphs (each <= 2 lines)
- Exactly 1 video block
- Code block only if necessary
- Exactly 4 MCQ blocks at the end of content array
- Each MCQ question <= 12 words, each option <= 6 words
- Explanation <= 1 sentence

Return ONLY JSON.
`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: 3000,  //taking 3000 token as lesson content could be large
        temperature: 0.3,
      },
    });

    const text = result.response.text();
    console.log("AI Lesson Raw:", text);

    const parsed = safeParse(text);
    if (!parsed) throw new Error("Invalid JSON from AI");

    return parsed;
  });
};