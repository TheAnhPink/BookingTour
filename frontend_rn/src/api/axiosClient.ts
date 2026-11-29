import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const duongDan = 'http://192.168.220.1:8080/api';

const axiosClient = axios.create({
    baseURL: duongDan || 'http://localhost:8080/api',
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 15000,
    // để trình duyệt gửi cookie (chứa JSESSIONID) từ FE sang BE khi gọi API khác origin
    withCredentials: true
});

// Tự động gắn token vào mọi request
axiosClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

//Bắt lỗi từ Backend (401 hoặc lỗi @Valid)
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    }
    
    // Bắt lỗi message từ Backend trả về
    const message = error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!';
    return Promise.reject(new Error(message));
  }
);

export default axiosClient;