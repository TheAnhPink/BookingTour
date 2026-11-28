import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import React from 'react'
import { TabParamList } from '../../App'
import HomeScreen from '../screens/HomeScreen'
import ListTourScreen from '../screens/ListTourScreen'
import { Ionicons } from '@expo/vector-icons'

const Tab = createBottomTabNavigator<TabParamList>()

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          if (route.name === 'Home') {
            return <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />
          }
          return <Ionicons name={focused ? 'map' : 'map-outline'} size={size} color={color} />
        },
        tabBarActiveTintColor: '#e91e63',
        tabBarInactiveTintColor: '#f48fb1',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#fce4ec',
          borderTopWidth: 1.5,
          elevation: 10,
          shadowColor: '#e91e63',
          shadowOpacity: 0.12,
          shadowRadius: 10,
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
      <Tab.Screen name='Home' component={HomeScreen} options={{ tabBarLabel: 'Trang chủ' }} />
      <Tab.Screen name='List' component={ListTourScreen} options={{ tabBarLabel: 'Danh sách tour' }} />
    </Tab.Navigator>
  )
}

export default MainTabs
