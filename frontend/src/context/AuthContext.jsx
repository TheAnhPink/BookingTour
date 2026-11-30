import { createContext, useContext, useEffect, useState } from 'react';
import { AUTH_TOKEN_KEY, authApi } from '../api/auth/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(AUTH_TOKEN_KEY));
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!savedToken) {
      setLoadingSession(false);
      return;
    }

    authApi
      .getMe(savedToken)
      .then((userInfo) => {
        setToken(savedToken);
        setUser(userInfo);
      })
      .catch(() => {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        setLoadingSession(false);
      });
  }, []);

  async function login(dinhDanh, matKhau) {
    const res = await authApi.dangNhap({ dinhDanh, matKhau });
    const accessToken = res?.maTruyCap;

    if (accessToken) {
      localStorage.setItem(AUTH_TOKEN_KEY, accessToken);
      setToken(accessToken);
    }

    const userInfo =
      res?.nguoiDung || (accessToken ? await authApi.getMe(accessToken) : null);

    setUser(userInfo);
    return userInfo;
  }

  async function register(payload) {
    return authApi.dangKy(payload);
  }

  async function logout() {
    const currentToken = token || localStorage.getItem(AUTH_TOKEN_KEY);
    try {
      if (currentToken) {
        await authApi.dangXuat(currentToken);
      }
    } catch {
      // Bỏ qua lỗi mạng vì JWT là stateless
    } finally {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setToken(null);
      setUser(null);
    }
  }

  function updateUserLocal(nextUser) {
    setUser(nextUser);
  }

  const isAuthenticated = Boolean(user && token);
  const isAdmin = user?.vaiTro === 'QUAN_TRI_VIEN';
  const isCustomer = user?.vaiTro === 'KHACH_HANG';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loadingSession,
        isAuthenticated,
        isAdmin,
        isCustomer,
        login,
        register,
        logout,
        updateUserLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth phải được dùng bên trong AuthProvider');
  }
  return ctx;
}