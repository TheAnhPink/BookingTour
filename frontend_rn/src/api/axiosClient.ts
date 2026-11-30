import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const duongDan =
  Platform.OS === 'web'
    ? 'http://localhost:8080/api'
    : 'http://192.168.220.1:8080/api';

const axiosClient = axios.create({
  baseURL: duongDan,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
  withCredentials: true,
});

// Tự động gắn token vào mọi request
axiosClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Bắt lỗi từ Backend (giữ lại response để màn hình đọc được lỗi @Valid từng field)
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    }

    const message =
      error.response?.data?.message ||
      (typeof error.response?.data === 'string' && error.response.data.trim()
        ? error.response.data
        : 'Có lỗi xảy ra, vui lòng thử lại!');

    const customError: any = new Error(message);
    customError.response = error.response;
    return Promise.reject(customError);
  }
);

export default axiosClient;
