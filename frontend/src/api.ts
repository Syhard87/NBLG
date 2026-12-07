import axios from 'axios';
import { API_URL } from './config';

const api = axios.create({
    baseURL: `${API_URL}/api`, // L'adresse du backend (voir src/config.ts)
});

// L'intercepteur qui fait toute la magie 👇
api.interceptors.request.use(
    (config) => {
        // 1. On fouille dans la mémoire du navigateur pour trouver le token
        const token = localStorage.getItem('token');

        // 2. Si on le trouve, on l'attache à la requête comme un "Pass VIP"
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;