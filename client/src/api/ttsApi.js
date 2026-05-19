import apiClient from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";

export const generateTTS = async (payload) => {
  const response = await apiClient.post(
    API_ENDPOINTS.TTS.GENERATE,
    payload,
    {
      responseType: "blob",
    }
  );

  return response.data;
};