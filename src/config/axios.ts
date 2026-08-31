import axios from "axios";
import { isPublicPagePath } from "@/lib/auth-routes";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

let isRefreshing = false;

let failedQueue: {
  resolve: () => void;
  reject: (error: unknown) => void;
}[] = [];

const processQueue = (error: unknown = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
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
      !isPublicPage
    ) {
      if (isRefreshing) {
        return new Promise<void>(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return api(originalRequest);
          })
          .catch((error) => {
            return Promise.reject(error);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await axios.post(
          "/api/auth/refresh-token",
          {},
          {
            withCredentials: true,
          },
        );

        processQueue(null);

        return api(originalRequest);
      } catch (error) {
        processQueue(error);

        if (typeof window !== "undefined") {
          const currentPath = window.location.pathname;
          if (!isPublicPagePath(currentPath)) {
            window.location.href = "/login";
          }
        }
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  },
);

export default api;
