import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useGioHang } from '../hooks/useGioHang';

export default function CartButton() {
  const navigation = useNavigation<any>();
  // Lấy dữ liệu giỏ hàng từ TanStack
  const { data: items = [] } = useGioHang();

  const tongSoLuong = items.reduce((sum: number, item: any) => sum + item.soLuong, 0);

  return (
    <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={styles.container}>
      <Ionicons name="cart" size={26} color="#c2185b" />
      {tongSoLuong > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{tongSoLuong}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { marginRight: 15, padding: 5 },
  badge: { position: 'absolute', right: -2, top: -2, backgroundColor: 'red', borderRadius: 10, width: 18, height: 18, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
});