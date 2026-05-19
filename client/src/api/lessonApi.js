import apiClient from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";

export const getLessonById = async (lessonId) => {
  const response = await apiClient.get(
    API_ENDPOINTS.LESSONS.GET_LESSON(lessonId)
  );

  return response.data;
};

export const generateLesson = async (payload) => {
  const response = await apiClient.post(
    API_ENDPOINTS.LESSONS.GENERATE,
    payload
  );

  return response.data;
};