import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { View } from 'react-native';
import { TabParamList } from '../../App';
import HomeScreen from '../screens/HomeScreen';
import ListTourScreen from '../screens/ListTourScreen';
import KhuyenMaiScreen from '../screens/KhuyenMaiScreen';
import AccountScreen from '../screens/AccountScreen';
import { Ionicons } from '@expo/vector-icons';
import CartButton from '../components/CartButton';

const Tab = createBottomTabNavigator<TabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle: { backgroundColor: '#ffffff' },
        headerTitleStyle: { fontWeight: '800', color: '#0f172a', fontSize: 17 },
        headerTintColor: '#0f172a',
        headerRight: () => (
          <View style={{ marginRight: 14 }}>
            <CartButton />
          </View>
        ),
        tabBarIcon: ({ focused, color, size }) => {
          if (route.name === 'Home') {
            return <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />;
          }
          if (route.name === 'List') {
            return <Ionicons name={focused ? 'map' : 'map-outline'} size={size} color={color} />;
          }
          if (route.name === 'Deals') {
            return <Ionicons name={focused ? 'pricetag' : 'pricetag-outline'} size={size} color={color} />;
          }
          return <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#0f172a',
        tabBarInactiveTintColor: '#64748b',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
          borderTopWidth: 1,
          elevation: 6,
          shadowColor: '#0f172a',
          shadowOpacity: 0.06,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: -2 },
          height: 60,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontWeight: '700',
          fontSize: 11,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Trang chủ', headerTitle: 'Trang chủ' }}
      />
      <Tab.Screen
        name="List"
        component={ListTourScreen}
        options={{ tabBarLabel: 'Danh sách tour', headerTitle: 'Danh sách tour' }}
      />
      <Tab.Screen
        name="Deals"
        component={KhuyenMaiScreen}
        options={{ tabBarLabel: 'Khuyến mãi', headerTitle: 'Khuyến mãi' }}
      />
      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{ tabBarLabel: 'Tài khoản', headerTitle: 'Tài khoản' }}
      />
    </Tab.Navigator>
  );
}

export default MainTabs;
