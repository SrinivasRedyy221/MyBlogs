import axios from "axios";
import { API_BASE_URL } from "../config";
import { getAccessToken, setAccessToken } from "./tokenStore";

export const http = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // so refresh cookie is sent
  headers: {
    "Content-Type": "application/json",
  },
});

http.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshingPromise = null;

http.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    const url = original?.url || "";
    const isAuthEndpoint =
      url.includes("/auth/login") ||
      url.includes("/auth/register") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/logout");

    if (status === 401 && original && !original.__isRetryRequest && !isAuthEndpoint) {
      original.__isRetryRequest = true;

      try {
        if (!refreshingPromise) {
          refreshingPromise = http
            .post("/auth/refresh")
            .then((r) => {
              setAccessToken(r.data.accessToken);
              return r;
            })
            .finally(() => {
              refreshingPromise = null;
            });
        }
        await refreshingPromise;
        return http(original);
      } catch (e) {
        setAccessToken(null);
        // If refresh fails, force user back to login
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
        return Promise.reject(e);
      }
    }

    return Promise.reject(error);
  }
);

