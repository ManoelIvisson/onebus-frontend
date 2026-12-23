import axios from "axios";
import { camelizeKeys, decamelizeKeys } from "humps";

const apiUrl = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: apiUrl,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("@onebus:token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (config.data) {
    config.data = decamelizeKeys(config.data);
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (response.data) {
      response.data = camelizeKeys(response.data);
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== "/login") {
      localStorage.removeItem("@onebus:token");
      localStorage.removeItem("@onebus:usuario");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
