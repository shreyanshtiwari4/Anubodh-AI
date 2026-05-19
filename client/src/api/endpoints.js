export const API_ENDPOINTS = {
  COURSES: {
    GENERATE: "/api/courses/generate",
    GET_USER_COURSES: "/api/courses/user",
    GET_COURSE: (courseId) => `/api/courses/${courseId}`,
  },

  LESSONS: {
    GET_LESSON: (lessonId) => `/api/lessons/${lessonId}`,
    GENERATE: "/api/lessons/generate",
  },

  JOBS: {
    GET_JOB: (jobId) => `/api/jobs/${jobId}`,
  },

  YOUTUBE: {
    SEARCH: "/api/youtube",
  },

  TTS: {
    GENERATE: "/api/tts",
  },
};