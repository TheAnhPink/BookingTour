import React from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import ListTourScreen from './ListTourScreen'

function HomeScreen({navigation}:any) {
  return (
    <View>
    <Text>Day la Home</Text>
    <TouchableOpacity onPress={()=>navigation.navigate("List")}>
      <Text>Danh sach san pham</Text>
    </TouchableOpacity>
    </View>
  )
}

export default HomeScreen
