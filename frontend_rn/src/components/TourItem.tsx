import React from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { Tour } from '../types/tourTypes'
import { formatPrice } from '../utils/tourUtils'

type Props={
    tour: Tour
    onPress:()=> void
}
function TourItem({tour,onPress}: Props) {
  return (
    <Pressable onPress={onPress} style={({pressed}) => [styles.card, pressed && styles.cardPressed]}>
        <Image source={{uri: tour.hinhAnhChinh}} style={styles.image} />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>{tour.tenTour}</Text>
          <Text style={styles.destination}>📍 {tour.diemDen}</Text>
          <View style={styles.row}>
            <Text style={styles.price}>{formatPrice(tour.giaNguoiLon)}</Text>
            <Text style={styles.type}>{tour.tenLoaiTour}</Text>
          </View>
        </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginHorizontal: 12,
    marginVertical: 6,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.85,
  },
  image: {
    width: '100%',
    height: 160,
    backgroundColor: '#e0e0e0',
  },
  info: {
    padding: 12,
    gap: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
    lineHeight: 21,
  },
  destination: {
    fontSize: 13,
    color: '#555',
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1976d2',
  },
  type: {
    fontSize: 12,
    color: '#fff',
    backgroundColor: '#607d8b',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
})

export default TourItem
