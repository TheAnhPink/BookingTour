import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiDangNhap, apiDangXuat, apiLayCaNhan } from '../api/authApi';

interface AuthContextType {
  user: any;
  loading: boolean;
  isAdmin: boolean;
  dangNhap: (dinhDanh: string, matKhau: string) => Promise<any>;
  dangXuat: () => Promise<void>;
  capNhatUserLocal: (nextUser: any) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Mở app lên thì kiểm tra token để tự động khôi phục phiên đăng nhập
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          const res: any = await apiLayCaNhan();
          setUser(res?.data ?? res);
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
    const res: any = await apiDangNhap({ dinhDanh, matKhau });
    const data = res?.data ?? res;
    if (data?.maTruyCap) {
      await AsyncStorage.setItem('token', data.maTruyCap);
    }
    const userInfo = data?.nguoiDung || (await apiLayCaNhan()).data;
    setUser(userInfo);
    return userInfo;
  };

  const dangXuat = async () => {
    try {
      await apiDangXuat();
    } catch (e) { }
    await AsyncStorage.removeItem('token');
    setUser(null);
  };

  const capNhatUserLocal = (nextUser: any) => {
    setUser(nextUser);
  };

  const isAdmin = user?.vaiTro === 'QUAN_TRI_VIEN';

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, dangNhap, dangXuat, capNhatUserLocal }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  // lấy các dưc liệu trong AuthContext ở trên
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth phải nằm trong AuthProvider');
  return context;
};
