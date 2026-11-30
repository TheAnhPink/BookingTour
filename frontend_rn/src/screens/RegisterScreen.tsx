import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiDangKy } from '../api/authApi';
import { parseAdminError } from '../utils/adminUtils';
import DatePickerField from '../components/common/DatePickerField';

export default function RegisterScreen({ navigation }: any) {
  const [form, setForm] = useState({
    hoTen: '',
    email: '',
    matKhau: '',
    soDienThoai: '',
    ngaySinh: '',
    cccdHoChieu: '',
  });
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const xuLyDangKy = async () => {
    setGeneralError('');
    setFieldErrors({});
    setSuccessMsg('');
    setLoading(true);
    try {
      await apiDangKy({
        hoTen: form.hoTen.trim(),
        email: form.email.trim(),
        matKhau: form.matKhau,
        soDienThoai: form.soDienThoai.trim(),
        ngaySinh: form.ngaySinh.trim(),
        cccdHoChieu: form.cccdHoChieu.trim(),
      });
      setSuccessMsg('Đăng ký thành công! Đang chuyển về trang đăng nhập...');
      setTimeout(() => navigation.goBack(), 1200);
    } catch (error: any) {
      const parsed = parseAdminError(error, 'Đăng ký thất bại, vui lòng kiểm tra lại.');
      setFieldErrors(parsed.fieldErrors);
      setGeneralError(parsed.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name="person-add-outline" size={24} color="#0f172a" />
        </View>
        <Text style={styles.title}>Tạo tài khoản</Text>
        <Text style={styles.subtitle}>Điền thông tin để bắt đầu đặt tour</Text>

        {generalError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{generalError}</Text>
          </View>
        ) : null}

        {successMsg ? (
          <View style={styles.successBanner}>
            <Text style={styles.successBannerText}>{successMsg}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Họ và tên *</Text>
        <TextInput
          style={[styles.input, fieldErrors.hoTen && styles.inputErr]}
          placeholder="Nguyễn Văn A"
          value={form.hoTen}
          onChangeText={(t) => handleChange('hoTen', t)}
        />
        {fieldErrors.hoTen ? <Text style={styles.fieldErr}>{fieldErrors.hoTen}</Text> : null}

        <Text style={styles.label}>Email *</Text>
        <TextInput
          style={[styles.input, fieldErrors.email && styles.inputErr]}
          placeholder="example@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={form.email}
          onChangeText={(t) => handleChange('email', t)}
        />
        {fieldErrors.email ? <Text style={styles.fieldErr}>{fieldErrors.email}</Text> : null}

        <Text style={styles.label}>Mật khẩu (tối thiểu 8 ký tự) *</Text>
        <TextInput
          style={[styles.input, fieldErrors.matKhau && styles.inputErr]}
          placeholder="Nhập mật khẩu (từ 8 ký tự)"
          secureTextEntry
          value={form.matKhau}
          onChangeText={(t) => handleChange('matKhau', t)}
        />
        {fieldErrors.matKhau ? <Text style={styles.fieldErr}>{fieldErrors.matKhau}</Text> : null}

        <Text style={styles.label}>Số điện thoại *</Text>
        <TextInput
          style={[styles.input, fieldErrors.soDienThoai && styles.inputErr]}
          placeholder="0901234567"
          keyboardType="phone-pad"
          value={form.soDienThoai}
          onChangeText={(t) => handleChange('soDienThoai', t)}
        />
        {fieldErrors.soDienThoai ? <Text style={styles.fieldErr}>{fieldErrors.soDienThoai}</Text> : null}

        <Text style={styles.label}>Ngày sinh (từ 18 tuổi) *</Text>
        <DatePickerField
          value={form.ngaySinh}
          onChange={(t) => handleChange('ngaySinh', t)}
          placeholder="Chọn ngày sinh"
          hasError={Boolean(fieldErrors.ngaySinh)}
          maxYear={new Date().getFullYear()}
        />
        {fieldErrors.ngaySinh ? <Text style={styles.fieldErr}>{fieldErrors.ngaySinh}</Text> : null}

        <Text style={styles.label}>CCCD / Hộ chiếu *</Text>
        <TextInput
          style={[styles.input, fieldErrors.cccdHoChieu && styles.inputErr]}
          placeholder="12 số CCCD hoặc hộ chiếu"
          value={form.cccdHoChieu}
          onChangeText={(t) => handleChange('cccdHoChieu', t)}
        />
        {fieldErrors.cccdHoChieu ? <Text style={styles.fieldErr}>{fieldErrors.cccdHoChieu}</Text> : null}

        <TouchableOpacity style={styles.btn} onPress={xuLyDangKy} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.btnText}>Đăng ký</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.footerLink}>
          <Text style={styles.footerText}>
            Đã có tài khoản? <Text style={styles.footerAccent}>Quay lại đăng nhập</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8fafc',
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 24,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 10,
  },
  title: { fontSize: 22, fontWeight: '700', textAlign: 'center', color: '#0f172a' },
  subtitle: { fontSize: 13.5, color: '#64748b', textAlign: 'center', marginTop: 4, marginBottom: 14 },
  errorBanner: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  errorBannerText: { color: '#991b1b', fontSize: 13, textAlign: 'center' },
  successBanner: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  successBannerText: { color: '#166534', fontSize: 13, textAlign: 'center' },
  label: { fontSize: 13, fontWeight: '600', color: '#334155', marginTop: 8, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 14,
    color: '#0f172a',
    backgroundColor: '#ffffff',
  },
  inputErr: { borderColor: '#dc2626' },
  fieldErr: { color: '#dc2626', fontSize: 12, marginTop: 3 },
  btn: {
    height: 44,
    borderRadius: 8,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  btnText: { color: '#ffffff', fontWeight: '700', fontSize: 15 },
  footerLink: { marginTop: 14, alignItems: 'center' },
  footerText: { fontSize: 13.5, color: '#64748b' },
  footerAccent: { color: '#2563eb', fontWeight: '600' },
});
