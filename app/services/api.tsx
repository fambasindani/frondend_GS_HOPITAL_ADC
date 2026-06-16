// services/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL, // Remplace VITE_API_URL par NEXT_PUBLIC_API_URL
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  // Vérifie que localStorage est disponible (côté client uniquement)
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default api;