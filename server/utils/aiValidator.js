//course validator
export const validateCourse = (data) => {
  if (!data || typeof data !== "object") {
    return { valid: false, error: "Response is not an object" };
  }

  if (!data.title || typeof data.title !== "string" || !data.title.trim()) {
    return { valid: false, error: "Invalid course title" };
  }

  if (!Array.isArray(data.modules) || data.modules.length === 0) {
    return { valid: false, error: "Modules must be a non-empty array" };
  }

  if (data.modules.length > 10) {
    return { valid: false, error: "Too many modules" };
  }

  for (let i = 0; i < data.modules.length; i++) {
    const module = data.modules[i];

    if (!module.title || !module.title.trim()) {
      return { valid: false, error: `Module ${i} missing title` };
    }

    if (!Array.isArray(module.lessons) || module.lessons.length === 0) {
      return { valid: false, error: `Module ${i} has invalid lessons` };
    }

    for (let j = 0; j < module.lessons.length; j++) {
      const lesson = module.lessons[j];

      if (!lesson.title || !lesson.title.trim()) {
        return {
          valid: false,
          error: `Lesson ${j} in module ${i} missing title`,
        };
      }
    }
  }

  return { valid: true };
};

//lesson validator
export const validateLesson = (data) => {
  if (!data || typeof data !== "object") {
    return { valid: false, error: "Response is not an object" };
  }

  if (!data.title || !data.title.trim()) {
    return { valid: false, error: "Missing lesson title" };
  }

  if (!Array.isArray(data.objectives) || data.objectives.length === 0) {
    return { valid: false, error: "Objectives must be a non-empty array" };
  }

  for (const obj of data.objectives) {
    if (!obj || typeof obj !== "string" || !obj.trim()) {
      return { valid: false, error: "Invalid objective" };
    }
  }

  if (!Array.isArray(data.content) || data.content.length === 0) {
    return { valid: false, error: "Content must be a non-empty array" };
  }

  if (data.content.length > 50) {
    return { valid: false, error: "Content too large" };
  }

  let mcqCount = 0;

  for (let i = 0; i < data.content.length; i++) {
    const block = data.content[i];

    if (!block.type) {
      return { valid: false, error: `Block ${i} missing type` };
    }

    switch (block.type) {
      case "heading":
      case "paragraph":
        if (!block.text || !block.text.trim()) {
          return {
            valid: false,
            error: `${block.type} block ${i} missing text`,
          };
        }
        break;

      case "code":
        if (!block.text || !block.language) {
          return {
            valid: false,
            error: `Code block ${i} missing text or language`,
          };
        }
        break;

      case "video":
        if (!block.query || !block.query.trim()) {
          return {
            valid: false,
            error: `Video block ${i} missing query`,
          };
        }
        break;

      case "mcq":
        mcqCount++;

        if (
          !block.question ||
          !block.question.trim() ||
          !Array.isArray(block.options) ||
          block.options.length < 2 ||
          typeof block.answer !== "number"
        ) {
          return {
            valid: false,
            error: `MCQ block ${i} invalid structure`,
          };
        }

        for (const opt of block.options) {
          if (!opt || !opt.trim()) {
            return {
              valid: false,
              error: `MCQ block ${i} has invalid option`,
            };
          }
        }

        if (block.answer < 0 || block.answer >= block.options.length) {
          return {
            valid: false,
            error: `MCQ block ${i} has invalid answer index`,
          };
        }

        break;

      default:
        return {
          valid: false,
          error: `Unknown block type: ${block.type}`,
        };
    }
  }

  if (mcqCount < 4) {
    return {
      valid: false,
      error: "At least 4 MCQs required",
    };
  }

  return { valid: true };
};