import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Button, FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { useDispatch, useSelector } from 'react-redux'
import { fetchTour } from '../redux/tourSlice';
import TourItem from '../components/TourItem';

function ListTourScreen({navigation}: any) {
    const dispatch= useDispatch<any>();
    const {list, loading, tongSoTrang}= useSelector((state: any)=> state.tours)

    const [page, setPage]= useState(0)
    const [size, setSize]= useState(10)

    useEffect(()=>{
        dispatch(fetchTour({trang: page, size: size}))
    },[page])

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={list}
        renderItem={({item})=>(
          <TourItem tour={item} onPress={()=>navigation.navigate("Detail",{maTour:item.maTour})} />
        )}
        keyExtractor={(item)=>String(item.maTour)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={styles.header}>Danh sách tour</Text>
        }
        ListFooterComponent={
    <View style={{
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        padding: 15
    }}>
        {Array.from({ length: tongSoTrang }, (_, i) => (
            <Button
                key={i}
                title={String(i + 1)}
                color={page === i ? 'pink' : 'gray'}
                onPress={() => setPage(i)}
            />
        ))}
    </View>
}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
  },
  list: {
    paddingBottom: 20,
  },
  header: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  pageBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1976d2',
  },
  pageBtnDisabled: {
    borderColor: '#ccc',
  },
  pageBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1976d2',
  },
  pageBtnTextDisabled: {
    color: '#bbb',
  },
  pageInfo: {
    fontSize: 14,
    color: '#555',
    fontWeight: '500',
  },
})

export default ListTourScreen
