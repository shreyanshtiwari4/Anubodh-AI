import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
});

//safe parsing the AI response
const safeParse = (text) => {
    try {
        let cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();

        const firstBrace = cleaned.indexOf("{");
        const lastBrace = cleaned.lastIndexOf("}");

        if (firstBrace === -1 || lastBrace === -1) return null;

        cleaned = cleaned.substring(firstBrace, lastBrace + 1);

        return JSON.parse(cleaned);
    }catch{
        return null;
    }
};

//retry atleast two times, as the response can fail mid way due to multiple reasons
const withRetry = async (fn, retries = 2) => {
    for (let i = 1; i <= retries; i++) {
        try{
            return await fn();
        }catch(err){
            if (i === retries) throw err;
        }
    }
};

//course generation prompt
export const generateCourseAI = async (topic) => {
    return withRetry(async () => {
        const prompt = `
You are an expert curriculum designer.

Generate a structured course.

Topic: "${topic}"

STRICT RULES:
- Output ONLY JSON
- No markdown
- No explanations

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
- each module 3 to 5 lessons
- logical progression from beginner to advanced
`;

        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
                maxOutputTokens: 1200,
                temperature: 0.6,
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
export const generateLessonAI = async ({
  courseTitle,
  moduleTitle,
  lessonTitle,
}) => {
    return withRetry(async () => {
        const prompt = `
You are an expert educator.

Course: "${courseTitle}"
Module: "${moduleTitle}"
Lesson: "${lessonTitle}"

STRICT RULES:
- Output ONLY JSON

FORMAT:
{
    "title": "string",
    "objectives": ["string"],
    "content": [
        { "type": "heading", "text": "string" },
        { "type": "paragraph", "text": "string" },
        { "type": "code", "language": "string", "text": "string" },
        { "type": "video", "query": "string" },
        {
            "type": "mcq",
            "question": "string",
            "options": ["string"],
            "answer": number,
            "explanation": "string"
        }
    ]
}

CONSTRAINTS:
- 3 to 5 objectives
- include 4 MCQs
- keep explanations concise
`;

        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
                maxOutputTokens: 1500,
                temperature: 0.7,
            },
        });

        const text = result.response.text();

        console.log("AI Lesson Raw:", text);

        const parsed = safeParse(text);

        if (!parsed) throw new Error("Invalid JSON from AI");

        return parsed;
    });
};