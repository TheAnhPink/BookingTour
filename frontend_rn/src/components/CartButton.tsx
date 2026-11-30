import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useGioHang } from '../hooks/useGioHang';

export default function CartButton() {
  const navigation = useNavigation<any>();
  const { data: items = [] } = useGioHang();

  const tongSoMuc = Array.isArray(items) ? items.length : 0;

  return (
    <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={styles.container}>
      <Ionicons name="cart-outline" size={25} color="#0f172a" />
      {tongSoMuc > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{tongSoMuc}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { marginRight: 10, padding: 5 },
  badge: {
    position: 'absolute',
    right: -1,
    top: -1,
    backgroundColor: '#dc2626',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: { color: '#ffffff', fontSize: 10, fontWeight: '700' },
});
