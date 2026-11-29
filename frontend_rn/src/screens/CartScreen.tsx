import React from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatPrice, formatDate } from '../utils/tourUtils';
import { useAuth } from '../contexts/AuthContext';
import { useGioHang, useXoaKhoiGio } from '../hooks/useGioHang';

export default function CartScreen({ navigation }: any) {
  const { user } = useAuth();
  const { data: items = [], isLoading } = useGioHang();
  const { mutate: xoaTour } = useXoaKhoiGio();

  const xuLyDatHang = () => {
    if (!user) {
      alert('Vui lòng đăng nhập để tiến hành đặt tour!');
      navigation.navigate('Login');
      return;
    }
    // Chuyển sang Checkout với dữ liệu là toàn bộ giỏ hàng
    navigation.navigate('Checkout', { tuGioHang: true });
  };

  // Tính tổng tiền toàn bộ giỏ
  const tongTien = items.reduce((sum: number, item: any) => sum + item.tongTien, 0);

  if (isLoading) {
    return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" color="#1976d2" /></View>;
  }

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <Image source={{ uri: item.hinhAnh }} style={styles.img} />
      <View style={styles.info}>
        <Text style={styles.tenTour} numberOfLines={2}>{item.tenTour}</Text>
        <Text style={{ color: '#666', fontSize: 13, marginVertical: 4 }}>Khởi hành: {formatDate(item.ngayKhoiHanh)}</Text>
        
        {/* Chi tiết số lượng khách */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 8 }}>
          {item.soLuongNguoiLon > 0 && <Text style={styles.tagKhach}>NL: {item.soLuongNguoiLon}</Text>}
          {item.soLuongTreEm > 0 && <Text style={styles.tagKhach}>TE: {item.soLuongTreEm}</Text>}
          {item.soLuongEmBe > 0 && <Text style={styles.tagKhach}>EB: {item.soLuongEmBe}</Text>}
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.gia}>{formatPrice(item.tongTien)}</Text>
          <TouchableOpacity onPress={() => xoaTour(item.maLichKhoiHanh)}>
            <Ionicons name="trash-outline" size={20} color="red" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Giỏ hàng</Text>
        <View style={{ width: 24 }} />
      </View>

      {items.length === 0 ? (
        <View style={styles.trong}>
          <Ionicons name="cart-outline" size={80} color="#ccc" />
          <Text style={{ color: '#888', marginTop: 10 }}>Giỏ hàng trống</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.maLichKhoiHanh.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 10, paddingBottom: 100 }}
        />
      )}

      {items.length > 0 && (
        <View style={styles.bottomBar}>
          <View>
            <Text style={{ color: '#666' }}>Tổng cộng:</Text>
            <Text style={styles.tongTien}>{formatPrice(tongTien)}</Text>
          </View>
          <TouchableOpacity style={styles.btnDatHang} onPress={xuLyDatHang}>
            <Text style={styles.btnText}>ĐẶT HÀNG</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15, paddingTop: 40, backgroundColor: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  trong: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { flexDirection: 'row', backgroundColor: '#fff', padding: 10, borderRadius: 10, marginBottom: 10 },
  img: { width: 90, height: 90, borderRadius: 8, backgroundColor: '#eee' },
  info: { flex: 1, marginLeft: 10, justifyContent: 'space-between' },
  tenTour: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  tagKhach: { fontSize: 12, backgroundColor: '#f0f0f0', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, color: '#555' },
  gia: { fontSize: 15, color: '#d32f2f', fontWeight: 'bold' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderTopWidth: 1, borderColor: '#eee' },
  tongTien: { fontSize: 18, fontWeight: 'bold', color: '#d32f2f' },
  btnDatHang: { backgroundColor: '#e91e63', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});