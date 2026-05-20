import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";

import { queryClient } from "@/app/queryClient";

import AuthProvider from "./AuthProvider";
import useAxiosInterceptor from "@/hooks/useAxiosInterceptor";

function AxiosInterceptorProvider({ children }) {
  useAxiosInterceptor();

  return children;
}

function AppProviders({ children }) {
  return (
    <AuthProvider>
      <AxiosInterceptorProvider>
        <QueryClientProvider client={queryClient}>
          {children}
          <Toaster position="top-right" />
        </QueryClientProvider>
      </AxiosInterceptorProvider>
    </AuthProvider>
  );
}

export default AppProviders;