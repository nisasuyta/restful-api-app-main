import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Otomatis mengirim JWT pada setiap request API
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getPelatihan = async () => {
  const response = await api.get("/Pelatihan");
  return response.data.data || [];
};

export const getLembaga = async () => {
  const response = await api.get("/Lembaga");
  return response.data;
};

export default api;
