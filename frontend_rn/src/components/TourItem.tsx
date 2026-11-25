import React from 'react'
import { Image, Pressable, Text, View } from 'react-native'
import { Tour } from '../types/tourTypes'
import { formatPrice } from '../utils/tourUtils'

type Props={
    tour: Tour
    onPress:()=> void
}
function TourItem({tour,onPress}: Props) {
  return (
    <Pressable onPress={onPress}>
        <Image source={{uri: tour.hinhAnhChinh}} style={{width: "100%", height: 150}}></Image>
        <Text>{tour.tenTour}</Text>
        <Text>{tour.diemDen}</Text>
        <Text>{formatPrice(tour.giaNguoiLon)}</Text>
        <Text>{tour.tenLoaiTour}</Text>
    </Pressable>
  )
}

export default TourItem
