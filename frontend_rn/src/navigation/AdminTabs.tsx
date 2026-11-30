import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminOrderScreen from '../screens/admin/AdminOrderScreen';
import AdminPromotionScreen from '../screens/admin/AdminPromotionScreen';
import AdminUserScreen from '../screens/admin/AdminUserScreen';
import AdminTourScreen from '../screens/admin/AdminTourScreen';

export type AdminTabParamList = {
  AdminDashboard: undefined;
  AdminTours: undefined;
  AdminOrders: undefined;
  AdminPromotions: undefined;
  AdminUsers: undefined;
};

const Tab = createBottomTabNavigator<AdminTabParamList>();

const NAV_ITEMS: {
  key: keyof AdminTabParamList;
  label: string;
  icon: any;
  activeIcon: any;
}[] = [
  { key: 'AdminDashboard', label: 'Tổng quan', icon: 'grid-outline', activeIcon: 'grid' },
  { key: 'AdminTours', label: 'Quản lý Tour', icon: 'map-outline', activeIcon: 'map' },
  { key: 'AdminOrders', label: 'Quản lý Đơn hàng', icon: 'receipt-outline', activeIcon: 'receipt' },
  { key: 'AdminPromotions', label: 'Quản lý Khuyến mãi', icon: 'pricetag-outline', activeIcon: 'pricetag' },
  { key: 'AdminUsers', label: 'Quản lý Tài khoản', icon: 'people-outline', activeIcon: 'people' },
];

export default function AdminTabs() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const navigation = useNavigation<any>();
  const { user, dangXuat } = useAuth();
  const [activeKey, setActiveKey] = useState<keyof AdminTabParamList>('AdminDashboard');

  const handleLogout = async () => {
    await dangXuat();
    navigation.navigate('MainTabs');
  };

  // Trên màn hình rộng (Web / Tablet): dùng bố cục Sidebar + Topbar giống frontend web
  if (isWide) {
    const fakeNav = {
      navigate: (screen: keyof AdminTabParamList) => setActiveKey(screen),
    };

    return (
      <View style={styles.desktopLayout}>
        {/* Sidebar trái */}
        <View style={styles.sidebar}>
          <View style={styles.sidebarHeader}>
            <Ionicons name="shield-checkmark-outline" size={22} color="#ffffff" />
            <Text style={styles.sidebarLogo}>Admin Panel</Text>
          </View>

          <View style={styles.sidebarNav}>
            {NAV_ITEMS.map((item) => {
              const active = activeKey === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.navItem, active && styles.navItemActive]}
                  onPress={() => setActiveKey(item.key)}
                >
                  <Ionicons
                    name={active ? item.activeIcon : item.icon}
                    size={18}
                    color={active ? '#ffffff' : '#94a3b8'}
                  />
                  <Text style={[styles.navText, active && styles.navTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={styles.backHomeBtn}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back-outline" size={16} color="#94a3b8" />
            <Text style={styles.backHomeText}>Về trang chủ</Text>
          </TouchableOpacity>
        </View>

        {/* Nội dung chính bên phải */}
        <View style={styles.desktopMain}>
          <View style={styles.topbar}>
            <Text style={styles.topbarTitle}>Hệ thống Quản trị Tour</Text>
            <View style={styles.topbarRight}>
              <View style={styles.userPill}>
                <Ionicons name="person-circle-outline" size={20} color="#1e293b" />
                <Text style={styles.userName}>{user?.hoTen || 'Quản trị viên'}</Text>
              </View>
              <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={15} color="#334155" />
                <Text style={styles.logoutBtnText}>Đăng xuất</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.desktopContentWrap}>
            <View style={styles.desktopContentInner}>
              {activeKey === 'AdminDashboard' && <AdminDashboardScreen navigation={fakeNav} />}
              {activeKey === 'AdminTours' && <AdminTourScreen />}
              {activeKey === 'AdminOrders' && <AdminOrderScreen />}
              {activeKey === 'AdminPromotions' && <AdminPromotionScreen />}
              {activeKey === 'AdminUsers' && <AdminUserScreen />}
            </View>
          </View>
        </View>
      </View>
    );
  }

  // Trên điện thoại: dùng Bottom Tab Navigator gọn gàng
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: '#1e293b' },
        headerTintColor: '#ffffff',
        headerTitleStyle: { fontWeight: '700', fontSize: 16 },
        headerRight: () => (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.exitBtn}>
            <Ionicons name="exit-outline" size={16} color="#e2e8f0" />
            <Text style={styles.exitText}>Trang khách</Text>
          </TouchableOpacity>
        ),
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#64748b',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          const found = NAV_ITEMS.find((i) => i.key === route.name);
          const name = focused ? found?.activeIcon || 'grid' : found?.icon || 'grid-outline';
          return <Ionicons name={name} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ title: 'Tổng quan', tabBarLabel: 'Tổng quan' }} />
      <Tab.Screen name="AdminTours" component={AdminTourScreen} options={{ title: 'Quản lý Tour', tabBarLabel: 'Tour' }} />
      <Tab.Screen name="AdminOrders" component={AdminOrderScreen} options={{ title: 'Quản lý Đơn hàng', tabBarLabel: 'Đơn hàng' }} />
      <Tab.Screen name="AdminPromotions" component={AdminPromotionScreen} options={{ title: 'Quản lý Khuyến mãi', tabBarLabel: 'Khuyến mãi' }} />
      <Tab.Screen name="AdminUsers" component={AdminUserScreen} options={{ title: 'Quản lý Tài khoản', tabBarLabel: 'Tài khoản' }} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  desktopLayout: { flex: 1, flexDirection: 'row', backgroundColor: '#f8fafc' },
  sidebar: {
    width: 250,
    backgroundColor: '#1e293b',
    justifyContent: 'space-between',
  },
  sidebarHeader: {
    height: 66,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  sidebarLogo: { color: '#ffffff', fontSize: 19, fontWeight: '700' },
  sidebarNav: { flex: 1, paddingVertical: 14, gap: 4 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderLeftWidth: 4,
    borderLeftColor: 'transparent',
  },
  navItemActive: {
    backgroundColor: '#3b82f6',
    borderLeftColor: '#60a5fa',
  },
  navText: { color: '#94a3b8', fontSize: 14.5, fontWeight: '500' },
  navTextActive: { color: '#ffffff', fontWeight: '600' },
  backHomeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  backHomeText: { color: '#94a3b8', fontSize: 14 },
  desktopMain: { flex: 1, backgroundColor: '#f8fafc' },
  topbar: {
    height: 66,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topbarTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b' },
  topbarRight: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  userPill: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  userName: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  logoutBtnText: { fontSize: 13.5, fontWeight: '500', color: '#334155' },
  desktopContentWrap: { flex: 1, alignItems: 'center' },
  desktopContentInner: { flex: 1, width: '100%', maxWidth: 1180 },
  exitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginRight: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#334155',
  },
  exitText: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '600' },
});
