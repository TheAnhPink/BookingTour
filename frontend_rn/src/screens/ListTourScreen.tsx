import React, { useEffect } from 'react'
import { ActivityIndicator, FlatList, View } from 'react-native'
import { useDispatch, useSelector } from 'react-redux'
import { fetchTour } from '../redux/tourSlice';
import TourItem from '../components/TourItem';

function ListTourScreen({navigation}: any) {
    const dispatch= useDispatch<any>();
    const {list, loading}= useSelector((state: any)=> state.tours)

    useEffect(()=>{
        dispatch(fetchTour())
    },[])
    
  return (
    loading==true? <ActivityIndicator></ActivityIndicator> :
    <View>
      <FlatList data={list} 
                renderItem={({item})=>(
                    <TourItem tour={item} onPress={()=>navigation.navigate("Detail",{maTour:item.maTour})}
                    >
                    </TourItem>
                )}
                keyExtractor={(item)=>String(item.maTour)}
        ></FlatList>
    </View>
  )
}

export default ListTourScreen
