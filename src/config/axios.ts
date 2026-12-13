import axios from "axios";
import { isPublicPagePath } from "@/lib/auth-routes";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

let refreshRequest: Promise<void> | null = null;

export const refreshSession = () => {
  if (!refreshRequest) {
    const refresh = async () => {
      await axios.post(
        "/api/auth/refresh-token",
        {},
        { withCredentials: true },
      );
    };
    const locks =
      typeof navigator !== "undefined" ? navigator.locks : undefined;
    refreshRequest = (async () => {
      if (locks) await locks.request("vds-tds-session-refresh", refresh);
      else await refresh();
    })().finally(() => {
      refreshRequest = null;
    });
  }
  return refreshRequest;
};

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;
    const isPublicPage =
      typeof window !== "undefined" &&
      isPublicPagePath(window.location.pathname);

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      originalRequest.url !== "/auth/login" &&
      originalRequest.url !== "/auth/logout" &&
      !isPublicPage
    ) {
      originalRequest._retry = true;
      try {
        await refreshSession();
        return api(originalRequest);
      } catch (error) {
        if (typeof window !== "undefined") {
          const currentPath = window.location.pathname;
          if (!isPublicPagePath(currentPath)) {
            window.location.href = "/login";
          }
        }
      }
    }
    return Promise.reject(error);
  },
);

export default api;
