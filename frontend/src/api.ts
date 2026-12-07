import axios from 'axios';

const api = axios.create({
    baseURL: 'http://192.168.1.81:3000/api', // L'adresse de ton Backend Node.js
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