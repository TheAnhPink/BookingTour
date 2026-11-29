
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { Provider } from 'react-redux';
import { store } from './src/redux/store';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';

import MainTabs from './src/navigation/MainTabs';
import DetailScreen from './src/screens/DetailScreen';
import CartScreen from './src/screens/CartScreen';
import CartButton from './src/components/CartButton';
import { AuthProvider } from './src/contexts/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';

export type RootStackParamList = {
  MainTabs: undefined;
  Detail: { maTour: number };
  Cart: undefined;
  Login: undefined;
  Register: undefined;
  Checkout: {
    maLichKhoiHanh?: number;
    soLuongNguoiLon?: number;
    soLuongTreEm?: number;
    soLuongEmBe?: number;
    tuGioHang?: boolean;
  };
};

const queryClient = new QueryClient();
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <NavigationContainer>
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
                  headerStyle: { backgroundColor: '#fff' },
                  headerTintColor: '#c2185b',
                  headerTitle: 'Chi tiết tour',
                  headerTitleStyle: {
                    fontWeight: '800',
                    color: '#ad1457',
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
                  headerTintColor: '#c2185b',
                }}
              />

              <Stack.Screen
                name="Register"
                component={RegisterScreen}
                options={{
                  title: 'Tạo tài khoản',
                  headerTintColor: '#c2185b',
                }}
              />

              {/* Màn hình thanh toán */}
              <Stack.Screen
                name="Checkout"
                component={CheckoutScreen}
                options={{ headerShown: false }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </AuthProvider>
      </QueryClientProvider>
    </Provider>
  );
}
