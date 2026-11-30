import axios from 'axios';

// Tên key lưu trữ trong localStorage của trình duyệt (KHÔNG phải token mặc định).
// Giá trị token thực tế (JWT) luôn được Backend sinh riêng cho từng tài khoản và trả về qua DangNhapResponse.maTruyCap.
export const AUTH_TOKEN_KEY = 'wwwtravel_access_token';

const API_BASE_URL =
    (import.meta.env.VITE_API_URL || 'http://localhost:8080') + '/api';

const axiosClient = axios.create({
    baseURL: API_BASE_URL,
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
