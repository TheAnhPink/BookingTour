
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { Provider } from 'react-redux';
import { store } from './src/redux/store';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';

import MainTabs from './src/navigation/MainTabs';
import AdminTabs from './src/navigation/AdminTabs';
import DetailScreen from './src/screens/DetailScreen';
import CartScreen from './src/screens/CartScreen';
import CartButton from './src/components/CartButton';
import BongBongChatAi from './src/components/BongBongChatAi';
import { AuthProvider } from './src/contexts/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';

export type TabParamList = {
  Home: undefined;
  List: { tenTim?: string; maLoaiTim?: number; maKhuyenMai?: number; tenKM?: string } | undefined;
  Deals: undefined;
  Account: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  AdminTabs: undefined;
  Detail: { maTour: number };
  Cart: undefined;
  Login: undefined;
  Register: undefined;
  Checkout: {
    maLichKhoiHanh?: number;
    maTour?: number;
    tenTour?: string;
    ngayKhoiHanh?: string;
    soChoConLai?: number;
    giaNguoiLon?: number;
    giaTreEm?: number;
    giaEmBe?: number;
    soLuongNguoiLon?: number;
    soLuongTreEm?: number;
    soLuongEmBe?: number;
    tuGioHang?: boolean;
  };
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationRef = createNavigationContainerRef<RootStackParamList>();

export default function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <NavigationContainer ref={navigationRef}>
            <Stack.Navigator>
              {/* 3 màn hình chính */}
              <Stack.Screen
                name="MainTabs"
                component={MainTabs}
                options={{ headerShown: false }}
              />

              <Stack.Screen
                name="Detail"
                component={DetailScreen}
                options={{
                  headerRight: () => <CartButton />,
                  headerStyle: { backgroundColor: '#ffffff' },
                  headerTintColor: '#0f172a',
                  headerTitle: 'Chi tiết tour',
                  headerTitleStyle: {
                    fontWeight: '800',
                    color: '#0f172a',
                  },
                }}
              />

              <Stack.Screen
                name="Cart"
                component={CartScreen}
                options={{ headerShown: false }}
              />

              {/* Màn hình đăng nhập / đăng ký */}
              <Stack.Screen
                name="Login"
                component={LoginScreen}
                options={{
                  title: 'Đăng nhập',
                  headerTintColor: '#0f172a',
                }}
              />

              <Stack.Screen
                name="Register"
                component={RegisterScreen}
                options={{
                  title: 'Tạo tài khoản',
                  headerTintColor: '#0f172a',
                }}
              />

              {/* Màn hình thanh toán */}
              <Stack.Screen
                name="Checkout"
                component={CheckoutScreen}
                options={{ headerShown: false }}
              />

              {/* Khu vực quản trị Admin */}
              <Stack.Screen
                name="AdminTabs"
                component={AdminTabs}
                options={{ headerShown: false }}
              />
            </Stack.Navigator>
            <BongBongChatAi navigationRef={navigationRef} />
          </NavigationContainer>
        </AuthProvider>
      </QueryClientProvider>
    </Provider>
  );
}
