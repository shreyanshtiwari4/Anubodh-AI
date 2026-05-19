import apiClient from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";

export const searchYoutubeVideo = async (query) => {
  const response = await apiClient.get(
    API_ENDPOINTS.YOUTUBE.SEARCH,
    {
      params: { query },
    }
  );

  return response.data;
};