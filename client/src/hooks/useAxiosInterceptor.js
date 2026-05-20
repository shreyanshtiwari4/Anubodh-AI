import { useEffect } from "react";

import apiClient from "@/api/apiClient";

import useAuthToken from "./useAuthToken";

function useAxiosInterceptor() {
  const { getToken } = useAuthToken();

  useEffect(() => {
    const interceptor = apiClient.interceptors.request.use(
      async (config) => {
        const token = await getToken();

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
      },

      (error) => Promise.reject(error)
    );

    return () => {
      apiClient.interceptors.request.eject(interceptor);
    };
  }, [getToken]);
}

export default useAxiosInterceptor;