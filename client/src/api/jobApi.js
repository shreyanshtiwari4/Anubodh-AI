import apiClient from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";

export const getJobStatus = async (jobId) => {
  const response = await apiClient.get(
    API_ENDPOINTS.JOBS.GET_JOB(jobId)
  );

  return response.data;
};