import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGioHang } from '../hooks/useGioHang';
import { formatPrice } from '../utils/tourUtils';

export default function CheckoutScreen({ route, navigation }: any) {
  const { maLichKhoiHanh, soLuongNguoiLon, soLuongTreEm, soLuongEmBe, tuGioHang } = route.params;
  const { data: cartItems = [] } = useGioHang();

  // Nếu đi từ Detail sang thì chỉ có 1 món, nếu đi từ Cart sang thì lấy toàn bộ giỏ
  const itemsToCheckout = tuGioHang ? cartItems : [{ maLichKhoiHanh, soLuongNguoiLon, soLuongTreEm, soLuongEmBe }];

  const [hoTen, setHoTen] = useState('');
  const [sdt, setSdt] = useState('');
  const [ghiChu, setGhiChu] = useState('');

  const tongTien = tuGioHang 
    ? cartItems.reduce((sum: number, item: any) => sum + item.tongTien, 0)
    : 0; // Tạm tính (nếu đi từ Detail, bạn có thể tính lại dựa vào giá tour)

  const xuLyThanhToan = () => {
    if (!hoTen || !sdt) {
      alert('Vui lòng nhập Họ tên và Số điện thoại liên hệ!');
      return;
    }
    // Gọi API thanh toán ở đây (Bước tiếp theo)
    alert('Đặt tour thành công! Chúng tôi sẽ liên hệ với bạn sớm nhất.');
    navigation.navigate('MainTabs'); // Về trang chủ
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thông tin đặt tour</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin liên hệ</Text>
        <TextInput style={styles.input} placeholder="Họ và tên người đặt *" value={hoTen} onChangeText={setHoTen} />
        <TextInput style={styles.input} placeholder="Số điện thoại *" value={sdt} onChangeText={setSdt} keyboardType="phone-pad" />
        <TextInput style={styles.input} placeholder="Ghi chú (VD: Ăn chay, dị ứng...)" value={ghiChu} onChangeText={setGhiChu} multiline />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Chi tiết đơn hàng</Text>
        {tuGioHang ? (
          cartItems.map((item: any, index: number) => (
            <View key={index} style={styles.dongTour}>
              <Text style={styles.tenTour}>{item.tenTour}</Text>
              <Text style={styles.gia}>{formatPrice(item.tongTien)}</Text>
            </View>
          ))
        ) : (
          <Text style={{ color: '#666' }}>Đang xử lý thông tin tour...</Text>
        )}
        
        <View style={styles.duongKe} />
        
        <View style={styles.dongTong}>
          <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Tổng thanh toán:</Text>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#d32f2f' }}>
            {tuGioHang ? formatPrice(tongTien) : 'Sẽ hiển thị sau'}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.btnDatTour} onPress={xuLyThanhToan}>
        <Text style={styles.btnText}>XÁC NHẬN ĐẶT TOUR</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15, paddingTop: 40, backgroundColor: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  section: { backgroundColor: '#fff', padding: 15, marginTop: 10 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 15, color: '#1976d2' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 12, backgroundColor: '#fafafa' },
  dongTour: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  tenTour: { flex: 1, color: '#333', marginRight: 10 },
  gia: { fontWeight: 'bold', color: '#333' },
  duongKe: { height: 1, backgroundColor: '#eee', marginVertical: 10 },
  dongTong: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  btnDatTour: { backgroundColor: '#e91e63', margin: 15, padding: 16, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});