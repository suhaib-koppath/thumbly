import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";

// Resolve API base URL from Vite environment variable with a local fallback
const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const baseURL = rawApiUrl
  ? `${rawApiUrl.replace(/\/+$/, "")}/api`
  : "http://localhost:5000/api";

// Create configured Axios instance for backend API requests
const api: AxiosInstance = axios.create({
  baseURL,
  timeout: 100000,
  headers: {
    // "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor: attach JWT bearer token from localStorage when available
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }

    return config;
  },
  (error: AxiosError): Promise<never> => {
    return Promise.reject(error);
  }
);

export default api;