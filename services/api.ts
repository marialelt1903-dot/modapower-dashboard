
import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/',
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Optional: Add response interceptor to handle 401s (token expiry)
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            // Check if we are already on login page to avoid loops
            if (!window.location.hash.includes('login')) {
                window.location.href = '#/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
