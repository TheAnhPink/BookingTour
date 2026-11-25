import React from 'react'
import { ActivityIndicator, Image, Text, View } from 'react-native'
import ListTourScreen from './ListTourScreen'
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
      console.log(resp.data)
      return resp.data
    }
  })

  if(isLoading) {
    return (
    <View>
      <ActivityIndicator></ActivityIndicator>
      <Text>Đang tải dữ liệu</Text>
    </View>
    )
  }

  if(isError || !data){
    return (
      <View >
        <Text style={{ color: 'red' }}>Không tìm thấy tour này!</Text>
      </View>
    );
  }
  
  return (
    <View>
      <Image source={{uri: data.hinhAnhChinh}} style={{height: 150, aspectRatio:3/4}}></Image>
      <Text >{data.tenTour}</Text>
      <Text >{data.diemDen}</Text>
      <Text >{formatPrice(data.giaNguoiLon)} / khách</Text>

      {data.lichTrinhs?.map((lt,index)=>(
        <View key={index}>
          <Text>Ngày {lt.ngayThu}: {lt.tieuDe}</Text>
          <Text>Nội dung: {lt.noiDung}</Text>
        </View>
      ))}

      {data.lichKhoiHanhs?.map((lkh,index)=>(
        <View key={index}>
          <Text>Danh sách lịch khởi hành:</Text>
          <Text>{formatDate(lkh.ngayKhoiHanh)}</Text>
          <Text>{formatDate(lkh.ngayKetThuc)}</Text>
          <Text>{lkh.soChoToiDa}</Text>
          <Text>{formatChoNgoi(lkh.soChoConLai)}</Text>
          <Text>{lkh.trangThai}</Text>
          <Text>{lkh.tenKhachSan}</Text>
          <Text>{lkh.hangSaoKhachSan}</Text>

        </View>
      ))}
    </View>
  )
}

export default DetailScreen
