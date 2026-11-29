import React from 'react'
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../redux/store'
import { giamSoLuong, tangSoLuong, xoaKhoiGio, xoaTatCa } from '../redux/cartSlice'
import { formatPrice } from '../utils/tourUtils'
import { CartItem } from '../redux/cartSlice'

function CartScreen({ navigation }: any) {
  const dispatch = useDispatch()
  const items = useSelector((state: RootState) => state.cart.items)

  const tongTien = items.reduce((acc, i) => acc + i.giaNguoiLon * i.soLuong, 0)
  const tongSo = items.reduce((acc, i) => acc + i.soLuong, 0)

  const handleXoaTatCa = () => {
    Alert.alert(
      'Xóa giỏ hàng',
      'Bạn chắc chắn muốn xóa tất cả tour khỏi giỏ hàng?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa tất cả',
          style: 'destructive',
          onPress: () => dispatch(xoaTatCa()),
        },
      ]
    )
  }

  const renderItem = ({ item }: { item: CartItem }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.hinhAnhChinh }} style={styles.cardImg} resizeMode="cover" />
      <View style={styles.cardInfo}>
        <Text style={styles.cardName} numberOfLines={2}>{item.tenTour}</Text>
        <View style={styles.cardRow}>
          <Ionicons name="location-sharp" size={13} color="#e91e63" />
          <Text style={styles.cardDest} numberOfLines={1}>{item.diemDen}</Text>
        </View>
        <Text style={styles.cardPrice}>{formatPrice(item.giaNguoiLon)}/khách</Text>

        {/* Điều chỉnh số lượng */}
        <View style={styles.qtyRow}>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => dispatch(giamSoLuong(item.maTour))}
            activeOpacity={0.75}
          >
            <Ionicons name="remove" size={16} color="#c2185b" />
          </TouchableOpacity>
          <Text style={styles.qtyText}>{item.soLuong}</Text>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => dispatch(tangSoLuong(item.maTour))}
            activeOpacity={0.75}
          >
            <Ionicons name="add" size={16} color="#c2185b" />
          </TouchableOpacity>

          <View style={{ flex: 1 }} />

          {/* Tổng tiền từng mục */}
          <Text style={styles.itemTotal}>{formatPrice(item.giaNguoiLon * item.soLuong)}</Text>

          {/* Nút xóa */}
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() =>
              Alert.alert('Xóa tour', `Xóa "${item.tenTour}" khỏi giỏ?`, [
                { text: 'Hủy', style: 'cancel' },
                {
                  text: 'Xóa',
                  style: 'destructive',
                  onPress: () => dispatch(xoaKhoiGio(item.maTour)),
                },
              ])
            }
          >
            <Ionicons name="trash-outline" size={18} color="#e91e63" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#c2185b" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Ionicons name="cart" size={22} color="#e91e63" />
          <Text style={styles.headerTitle}>Giỏ hàng</Text>
          {tongSo > 0 && (
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>{tongSo}</Text>
            </View>
          )}
        </View>
        {items.length > 0 && (
          <TouchableOpacity onPress={handleXoaTatCa} style={styles.clearBtn}>
            <Ionicons name="trash" size={20} color="#f48fb1" />
          </TouchableOpacity>
        )}
        {items.length === 0 && <View style={{ width: 36 }} />}
      </View>

      {/* Danh sách tour */}
      {items.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={80} color="#f48fb1" />
          <Text style={styles.emptyTitle}>Giỏ hàng trống</Text>
          <Text style={styles.emptyDesc}>Hãy thêm tour yêu thích vào giỏ hàng nhé!</Text>
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => navigation.navigate('MainTabs')}
            activeOpacity={0.8}
          >
            <Ionicons name="map" size={18} color="#fff" style={{ marginRight: 7 }} />
            <Text style={styles.browseBtnText}>Khám phá tour</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => String(item.maTour)}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />

          {/* Footer tổng tiền + đặt */}
          <View style={styles.footer}>
            <View style={styles.footerInfo}>
              <Text style={styles.footerLabel}>Tổng cộng ({tongSo} tour)</Text>
              <Text style={styles.footerTotal}>{formatPrice(tongTien)}</Text>
            </View>
            <TouchableOpacity
              style={styles.orderBtn}
              activeOpacity={0.85}
              onPress={() =>
                Alert.alert(
                  'Đặt tour',
                  `Xác nhận đặt ${tongSo} tour với tổng tiền ${formatPrice(tongTien)}?`,
                  [
                    { text: 'Hủy', style: 'cancel' },
                    {
                      text: 'Xác nhận',
                      onPress: () => Alert.alert('Thành công', 'Đặt tour thành công! Chúng tôi sẽ liên hệ với bạn sớm.'),
                    },
                  ]
                )
              }
            >
              <Ionicons name="airplane" size={18} color="#fff" style={{ marginRight: 7 }} />
              <Text style={styles.orderBtnText}>Đặt tất cả</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff0f4' },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 52,
    paddingBottom: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#fce4ec',
    shadowColor: '#e91e63',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fce4ec',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ad1457',
  },
  headerBadge: {
    backgroundColor: '#e91e63',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  headerBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  clearBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* Danh sách */
  list: { padding: 14, gap: 12 },

  /* Card */
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#fce4ec',
    shadowColor: '#e91e63',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  cardImg: {
    width: 100,
    height: 130,
    backgroundColor: '#fce4ec',
  },
  cardInfo: {
    flex: 1,
    padding: 11,
    gap: 5,
  },
  cardName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a1a',
    lineHeight: 20,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardDest: {
    fontSize: 12,
    color: '#c2185b',
    fontWeight: '500',
    flex: 1,
  },
  cardPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: '#e91e63',
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#fce4ec',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f48fb1',
  },
  qtyText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ad1457',
    minWidth: 20,
    textAlign: 'center',
  },
  itemTotal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ad1457',
  },
  deleteBtn: {
    padding: 4,
  },

  /* Empty */
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 30,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ad1457',
  },
  emptyDesc: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
  browseBtn: {
    backgroundColor: '#e91e63',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 30,
    marginTop: 6,
    shadowColor: '#e91e63',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  browseBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },

  /* Footer */
  footer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: '#fce4ec',
    shadowColor: '#e91e63',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -3 },
    elevation: 10,
    gap: 12,
  },
  footerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  footerTotal: {
    fontSize: 20,
    fontWeight: '800',
    color: '#e91e63',
  },
  orderBtn: {
    backgroundColor: '#e91e63',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 30,
    shadowColor: '#e91e63',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  orderBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
})

export default CartScreen
