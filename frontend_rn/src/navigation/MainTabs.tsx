import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import React from 'react'
import { TabParamList } from '../../App'
import { Text, View } from 'react-native'
import HomeScreen from '../screens/HomeScreen'
import ListTourScreen from '../screens/ListTourScreen'

const Tab= createBottomTabNavigator<TabParamList>()
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({route})=>({
        headerShown: false,
        tabBarIcon: ({focused, color, size})=>{
          let iconName = route.name === 'Home' ? '🏠' : '📋';
          return <Text style={{ fontSize: size, color: color }}>{iconName}</Text>;
        },
        tabBarActiveTintColor: '#1976d2',
        tabBarInactiveTintColor: 'gray'
      })} 
    >
      <Tab.Screen name='Home' component={HomeScreen}/>
      <Tab.Screen name='List' component={ListTourScreen}/>      
    </Tab.Navigator>
  )
}

export default MainTabs
