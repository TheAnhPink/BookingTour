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
          <Ionicons name="location-outline" size={14} color="#64748b" />
          <Text style={styles.destination}>{tour.diemDen}</Text>
        </View>

        {/* Footer: giá + nút chi tiết */}
        <View style={styles.footer}>
          <View style={styles.priceBox}>
            <Text style={styles.price}>{formatPrice(tour.giaNguoiLon)}</Text>
            <Text style={styles.perPerson}>/khách</Text>
          </View>

          <TouchableOpacity
            style={styles.cartBtn}
            onPress={onPress}
            activeOpacity={0.75}
          >
            <Text style={styles.cartBtnText}>Xem chi tiết</Text>
            <Ionicons name="chevron-forward" size={14} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    marginHorizontal: 12,
    marginVertical: 7,
    overflow: 'hidden',
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardPressed: { opacity: 0.9 },
  image: {
    width: '100%',
    height: 175,
    backgroundColor: '#f1f5f9',
  },
  typeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  typeText: {
    fontSize: 11.5,
    color: '#ffffff',
    fontWeight: '700',
  },
  info: {
    padding: 14,
    gap: 6,
  },
  name: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0f172a',
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  destination: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: '#dc2626',
  },
  perPerson: {
    fontSize: 12,
    color: '#64748b',
    marginLeft: 2,
  },
  cartBtn: {
    backgroundColor: '#0f172a',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 8,
  },
  cartBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#ffffff',
  },
})

export default TourItem
