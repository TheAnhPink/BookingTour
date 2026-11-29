import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useSelector } from 'react-redux'
import { RootState } from '../redux/store'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { RootStackParamList } from '../../App'

/**
 * Nút giỏ hàng floating – đặt vào bất kỳ màn hình nào cần hiển thị.
 * Tự đọc số lượng từ Redux, tự điều hướng sang CartScreen.
 */
function CartButton() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const tongSo = useSelector((state: RootState) =>
    state.cart.items.reduce((acc, i) => acc + i.soLuong, 0)
  )

  return (
    <TouchableOpacity
      style={styles.btn}
      activeOpacity={0.85}
      onPress={() => navigation.navigate('Cart')}
    >
      <Ionicons name="cart" size={22} color="#fff" />
      {tongSo > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{tongSo > 99 ? '99+' : tongSo}</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e91e63',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#e91e63',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#fff',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#e91e63',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#e91e63',
  },
})

export default CartButton
