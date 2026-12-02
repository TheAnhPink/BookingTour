import axios from 'axios';
export const AUTH_TOKEN_KEY = 'wwwtravel_access_token';

const duongDanLocal =(import.meta.env.VITE_API_URL || 'http://localhost:8080') + '/api';

const duongDanRender = 'https://backendbookingtour-deploy.onrender.com/api';

const axiosClient = axios.create({
    baseURL: duongDanRender,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true,
});

// Tự động đính kèm JWT từ localStorage vào mọi request gửi lên Backend
axiosClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        if (token && !config.headers.Authorization) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default axiosClient;
