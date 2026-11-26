import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { Provider } from 'react-redux';
import { store } from './src/redux/store';
import ListTourScreen from './src/screens/ListTourScreen';
import HomeScreen from './src/screens/HomeScreen';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {createNativeStackNavigator} from '@react-navigation/native-stack'
import { NavigationContainer } from '@react-navigation/native';
import DetailScreen from './src/screens/DetailScreen';
import MainTabs from './src/navigation/MainTabs';


export type RootStackParamList = {
  MainTabs: undefined,            
  Detail: { maTour: number };   
};

export type TabParamList={
  Home: undefined,
  List: undefined,
  Profile: undefined
}

const queryClient = new QueryClient();
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{headerShown: false}}></Stack.Screen>
            <Stack.Screen name="Detail" component={DetailScreen}></Stack.Screen>
          </Stack.Navigator>
        </NavigationContainer>
      </QueryClientProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
