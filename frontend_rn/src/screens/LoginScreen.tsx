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
import { useAuth } from '../contexts/AuthContext';
import { parseAdminError } from '../utils/adminUtils';

export default function LoginScreen({ navigation }: any) {
  const { dangNhap } = useAuth();
  const [dinhDanh, setDinhDanh] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [anMatKhau, setAnMatKhau] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loi, setLoi] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const xuLyDangNhap = async () => {
    setLoi('');
    setFieldErrors({});
    setLoading(true);
    try {
      await dangNhap(dinhDanh.trim(), matKhau);
      navigation.goBack();
    } catch (error: any) {
      const parsed = parseAdminError(error, 'Tài khoản hoặc mật khẩu không đúng.');
      setFieldErrors(parsed.fieldErrors);
      setLoi(parsed.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name="lock-closed-outline" size={26} color="#0f172a" />
        </View>
        <Text style={styles.title}>Đăng nhập</Text>
        <Text style={styles.subtitle}>Đăng nhập để đặt tour hoặc quản lý hệ thống</Text>

        {loi ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{loi}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Email hoặc số điện thoại</Text>
        <View style={[styles.inputBox, fieldErrors.dinhDanh && styles.inputBoxError]}>
          <Ionicons name="person-outline" size={18} color="#64748b" />
          <TextInput
            style={styles.input}
            placeholder="example@email.com"
            value={dinhDanh}
            onChangeText={(v) => {
              setDinhDanh(v);
              if (fieldErrors.dinhDanh) setFieldErrors((p) => ({ ...p, dinhDanh: '' }));
            }}
            autoCapitalize="none"
          />
        </View>
        {fieldErrors.dinhDanh ? <Text style={styles.fieldError}>{fieldErrors.dinhDanh}</Text> : null}

        <Text style={styles.label}>Mật khẩu</Text>
        <View style={[styles.inputBox, fieldErrors.matKhau && styles.inputBoxError]}>
          <Ionicons name="key-outline" size={18} color="#64748b" />
          <TextInput
            style={styles.input}
            placeholder="Nhập mật khẩu"
            value={matKhau}
            onChangeText={(v) => {
              setMatKhau(v);
              if (fieldErrors.matKhau) setFieldErrors((p) => ({ ...p, matKhau: '' }));
            }}
            secureTextEntry={anMatKhau}
            onSubmitEditing={xuLyDangNhap}
          />
          <TouchableOpacity onPress={() => setAnMatKhau(!anMatKhau)}>
            <Ionicons name={anMatKhau ? 'eye-off-outline' : 'eye-outline'} size={19} color="#64748b" />
          </TouchableOpacity>
        </View>
        {fieldErrors.matKhau ? <Text style={styles.fieldError}>{fieldErrors.matKhau}</Text> : null}

        <TouchableOpacity style={styles.btn} onPress={xuLyDangNhap} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.btnText}>Đăng nhập</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.footerLink}>
          <Text style={styles.footerText}>
            Chưa có tài khoản? <Text style={styles.footerAccent}>Đăng ký ngay</Text>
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
    maxWidth: 420,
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
    marginBottom: 12,
  },
  title: { fontSize: 22, fontWeight: '700', textAlign: 'center', color: '#0f172a' },
  subtitle: { fontSize: 13.5, color: '#64748b', textAlign: 'center', marginTop: 4, marginBottom: 18 },
  errorBanner: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  errorBannerText: { color: '#991b1b', fontSize: 13, textAlign: 'center' },
  label: { fontSize: 13, fontWeight: '600', color: '#334155', marginBottom: 5, marginTop: 6 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    backgroundColor: '#ffffff',
  },
  inputBoxError: { borderColor: '#dc2626' },
  input: { flex: 1, fontSize: 14.5, color: '#0f172a' },
  fieldError: { color: '#dc2626', fontSize: 12, marginTop: 4 },
  btn: {
    height: 44,
    borderRadius: 8,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  btnText: { color: '#ffffff', fontWeight: '700', fontSize: 15 },
  footerLink: { marginTop: 16, alignItems: 'center' },
  footerText: { fontSize: 13.5, color: '#64748b' },
  footerAccent: { color: '#2563eb', fontWeight: '600' },
});
