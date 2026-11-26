import React from 'react'
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { RootStackParamList } from '../../App'
import { useQuery } from '@tanstack/react-query'
import { ChiTietTour } from '../types/tourTypes'
import axiosClient from '../api/axiosClient'
import { formatChoNgoi, formatDate, formatPrice } from '../utils/tourUtils'

type Props= NativeStackScreenProps<RootStackParamList,'Detail'>
function DetailScreen({route}:Props) {
  const {maTour}= route.params
  
  const {data, isLoading, isError}= useQuery<ChiTietTour>({
    queryKey: ['tour', maTour],
    queryFn: async()=> {
      const resp=await axiosClient.get(`/tour/${maTour}`)
      return resp.data
    }
  })

  if(isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
      </View>
    )
  }

  if(isError || !data){
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>❌ Không tìm thấy tour này!</Text>
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Image source={{uri: data.hinhAnhChinh}} style={styles.image} />

      <View style={styles.section}>
        <Text style={styles.tourName}>{data.tenTour}</Text>
        <Text style={styles.destination}>📍 {data.diemDen}</Text>
        <Text style={styles.price}>{formatPrice(data.giaNguoiLon)} / khách</Text>
      </View>

      {data.lichTrinhs && data.lichTrinhs.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lịch trình</Text>
          {data.lichTrinhs.map((lt, index) => (
            <View key={index} style={styles.card}>
              <Text style={styles.cardTitle}>Ngày {lt.ngayThu}: {lt.tieuDe}</Text>
              <Text style={styles.cardBody}>{lt.noiDung}</Text>
            </View>
          ))}
        </View>
      )}

      {data.lichKhoiHanhs && data.lichKhoiHanhs.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lịch khởi hành</Text>
          {data.lichKhoiHanhs.map((lkh, index) => (
            <View key={index} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.label}>Khởi hành:</Text>
                <Text style={styles.value}>{formatDate(lkh.ngayKhoiHanh)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Kết thúc:</Text>
                <Text style={styles.value}>{formatDate(lkh.ngayKetThuc)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Chỗ còn:</Text>
                <Text style={styles.value}>{formatChoNgoi(lkh.soChoConLai)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Khách sạn:</Text>
                <Text style={styles.value}>{lkh.tenKhachSan} {'⭐'.repeat(Number(lkh.hangSaoKhachSan) || 0)}</Text>
              </View>
              <View style={[styles.statusBadge, lkh.trangThai === 'Còn chỗ' ? styles.statusOpen : styles.statusFull]}>
                <Text style={styles.statusText}>{lkh.trangThai}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    paddingBottom: 30,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    fontSize: 15,
    color: '#c0392b',
  },
  image: {
    width: '100%',
    height: 240,
    backgroundColor: '#e0e0e0',
  },
  section: {
    marginHorizontal: 14,
    marginTop: 16,
    gap: 6,
  },
  tourName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    lineHeight: 28,
  },
  destination: {
    fontSize: 14,
    color: '#555',
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1976d2',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#1976d2',
    paddingLeft: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    gap: 6,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  cardBody: {
    fontSize: 13,
    color: '#555',
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  label: {
    fontSize: 13,
    color: '#777',
    width: 90,
  },
  value: {
    fontSize: 13,
    color: '#1a1a1a',
    flex: 1,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 4,
  },
  statusOpen: {
    backgroundColor: '#e8f5e9',
  },
  statusFull: {
    backgroundColor: '#fce4ec',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
})

export default DetailScreen
