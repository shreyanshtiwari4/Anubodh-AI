import apiClient from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";

export const generateCourse = async (payload) => {
  const response = await apiClient.post(
    API_ENDPOINTS.COURSES.GENERATE,
    payload
  );

  return response.data;
};

export const getUserCourses = async () => {
  const response = await apiClient.get(
    API_ENDPOINTS.COURSES.GET_USER_COURSES
  );

  return response.data;
};

export const getCourseById = async (courseId) => {
  const response = await apiClient.get(
    API_ENDPOINTS.COURSES.GET_COURSE(courseId)
  );

  return response.data;
};