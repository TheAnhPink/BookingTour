import React from 'react'
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons, MaterialIcons } from '@expo/vector-icons'
import { Tour } from '../types/tourTypes'
import { formatPrice } from '../utils/tourUtils'

type Props = {
  tour: Tour
  onPress: () => void
  onAddToCart?: () => void
}

function TourItem({ tour, onPress, onAddToCart }: Props) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      {/* Ảnh tour */}
      <Image source={{ uri: tour.hinhAnhChinh }} style={styles.image} resizeMode="cover" />

      {/* Badge loại tour */}
      <View style={styles.typeBadge}>
        <Ionicons name="pricetag" size={11} color="#fff" style={{ marginRight: 4 }} />
        <Text style={styles.typeText}>{tour.tenLoaiTour}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{tour.tenTour}</Text>

        {/* Điểm đến */}
        <View style={styles.row}>
          <Ionicons name="location-sharp" size={14} color="#e91e63" />
          <Text style={styles.destination}>{tour.diemDen}</Text>
        </View>

        {/* Footer: giá + nút giỏ */}
        <View style={styles.footer}>
          <View style={styles.priceBox}>
            <Ionicons name="cash-outline" size={14} color="#e91e63" style={{ marginRight: 4 }} />
            <Text style={styles.price}>{formatPrice(tour.giaNguoiLon)}</Text>
            <Text style={styles.perPerson}>/khách</Text>
          </View>

          <TouchableOpacity
            style={styles.cartBtn}
            onPress={(e) => {
              e.stopPropagation?.()
              onAddToCart?.()
            }}
            activeOpacity={0.75}
          >
            <Ionicons name="cart" size={15} color="#c2185b" />
            <Text style={styles.cartBtnText}>Thêm vào giỏ</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginHorizontal: 12,
    marginVertical: 7,
    overflow: 'hidden',
    shadowColor: '#e91e63',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    borderWidth: 1,
    borderColor: '#fce4ec',
  },
  cardPressed: { opacity: 0.88 },
  image: {
    width: '100%',
    height: 170,
    backgroundColor: '#fce4ec',
  },
  typeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#e91e63',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  typeText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '700',
  },
  info: {
    padding: 13,
    gap: 6,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a1a',
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  destination: {
    fontSize: 13,
    color: '#c2185b',
    fontWeight: '500',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: '#e91e63',
  },
  perPerson: {
    fontSize: 12,
    color: '#999',
    marginLeft: 2,
  },
  cartBtn: {
    backgroundColor: '#fce4ec',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#f48fb1',
  },
  cartBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#c2185b',
  },
})

export default TourItem
