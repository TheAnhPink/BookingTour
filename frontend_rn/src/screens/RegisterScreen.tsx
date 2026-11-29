import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { apiDangKy } from '../api/authApi';

export default function RegisterScreen({ navigation }: any) {
  const [form, setForm] = useState({
    hoTen: '', email: '', matKhau: '', soDienThoai: '', ngaySinh: '', cccdHoChieu: ''
  });
  const [loading, setLoading] = useState(false);
  // State lưu lỗi của từng ô
  const [errors, setErrors] = useState<any>({});

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
    // Xóa lỗi của ô đó khi user bắt đầu gõ lại
    setErrors({ ...errors, [key]: '' });
  };

  const validateForm = () => {
    let loiMoi: any = {};
    if (!form.hoTen.trim()) loiMoi.hoTen = 'Họ tên không được để trống';
    if (!form.email.trim()) loiMoi.email = 'Email không được để trống';
    else if (!/\S+@\S+\.\S+/.test(form.email)) loiMoi.email = 'Email không hợp lệ';
    if (!form.matKhau) loiMoi.matKhau = 'Mật khẩu không được để trống';
    else if (form.matKhau.length < 6) loiMoi.matKhau = 'Mật khẩu phải từ 6 ký tự';
    if (!form.soDienThoai.trim()) loiMoi.soDienThoai = 'Số điện thoại không được để trống';
    if (!form.ngaySinh.trim()) loiMoi.ngaySinh = 'Ngày sinh không được để trống';
    if (!form.cccdHoChieu.trim()) loiMoi.cccdHoChieu = 'CCCD không được để trống';

    setErrors(loiMoi);
    return Object.keys(loiMoi).length === 0; // Trả về true nếu không có lỗi
  };

  const xuLyDangKy = async () => {
    if (!validateForm()) return; // Có lỗi thì dừng lại

    setLoading(true);
    try {
      await apiDangKy(form);
      alert('Đăng ký thành công!'); // Tạm dùng alert của trình duyệt cho thành công
      navigation.goBack();
    } catch (error: any) {
      // Lỗi từ Backend (VD: Số điện thoại đã tồn tại)
      setErrors({ ...errors, backend: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Đăng Ký</Text>

      {errors.backend && <Text style={styles.loiBackend}>⚠ {errors.backend}</Text>}

      <TextInput style={[styles.input, errors.hoTen && styles.inputLoi]} placeholder="Họ và tên" onChangeText={(t) => handleChange('hoTen', t)} />
      {errors.hoTen && <Text style={styles.textLoi}>{errors.hoTen}</Text>}

      <TextInput style={[styles.input, errors.email && styles.inputLoi]} placeholder="Email" onChangeText={(t) => handleChange('email', t)} keyboardType="email-address" autoCapitalize="none" />
      {errors.email && <Text style={styles.textLoi}>{errors.email}</Text>}

      <TextInput style={[styles.input, errors.matKhau && styles.inputLoi]} placeholder="Mật khẩu (từ 6 ký tự)" onChangeText={(t) => handleChange('matKhau', t)} secureTextEntry />
      {errors.matKhau && <Text style={styles.textLoi}>{errors.matKhau}</Text>}

      <TextInput style={[styles.input, errors.soDienThoai && styles.inputLoi]} placeholder="Số điện thoại" onChangeText={(t) => handleChange('soDienThoai', t)} keyboardType="phone-pad" />
      {errors.soDienThoai && <Text style={styles.textLoi}>{errors.soDienThoai}</Text>}

      <TextInput style={[styles.input, errors.ngaySinh && styles.inputLoi]} placeholder="Ngày sinh (VD: 2000-12-31)" onChangeText={(t) => handleChange('ngaySinh', t)} />
      {errors.ngaySinh && <Text style={styles.textLoi}>{errors.ngaySinh}</Text>}

      <TextInput style={[styles.input, errors.cccdHoChieu && styles.inputLoi]} placeholder="Số CCCD / Hộ chiếu" onChangeText={(t) => handleChange('cccdHoChieu', t)} />
      {errors.cccdHoChieu && <Text style={styles.textLoi}>{errors.cccdHoChieu}</Text>}

      <TouchableOpacity style={styles.btn} onPress={xuLyDangKy} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>ĐĂNG KÝ</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 20 }}>
        <Text style={{ textAlign: 'center', color: '#1976d2' }}>Đã có tài khoản? Quay lại đăng nhập</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#1976d2' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 4, fontSize: 16 },
  inputLoi: { borderColor: 'red' }, // Viền đỏ nếu có lỗi
  textLoi: { color: 'red', fontSize: 12, marginBottom: 10, marginLeft: 4 }, // Text lỗi đỏ dưới input
  loiBackend: { color: 'red', textAlign: 'center', marginBottom: 15, fontWeight: 'bold' },
  btn: { backgroundColor: '#1976d2', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});