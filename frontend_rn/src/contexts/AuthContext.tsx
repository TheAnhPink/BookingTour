import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiDangNhap, apiDangXuat, apiLayCaNhan } from '../api/authApi';

// Khai báo kiểu dữ liệu
interface AuthContextType {
  user: any;
  loading: boolean;
  dangNhap: (dinhDanh: string, matKhau: string) => Promise<void>;
  dangXuat: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Mở app lên thì check xem có token chưa, có thì tự động đăng nhập
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          const data: any = await apiLayCaNhan();
          setUser(data);
        }
      } catch (error) {
        await AsyncStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };
    checkLogin();
  }, []);

  const dangNhap = async (dinhDanh: string, matKhau: string) => {
    // Gọi API, nếu Backend báo lỗi (VD: sai pass) thì hàm này sẽ ném lỗi (throw) ra ngoài
    const data: any = await apiDangNhap({ dinhDanh, matKhau });
    await AsyncStorage.setItem('token', data.maTruyCap);
    setUser(data.nguoiDung);
  };

  const dangXuat = async () => {
    try {
      await apiDangXuat(); // Gọi API cho đúng quy trình
    } catch (e) {}
    await AsyncStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, dangNhap, dangXuat }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook để dùng cho dễ
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth phải nằm trong AuthProvider');
  return context;
};