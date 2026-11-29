import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';

export default function LoginScreen({ navigation }: any) {
  const { dangNhap } = useAuth();
  const [dinhDanh, setDinhDanh] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [anMatKhau, setAnMatKhau] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loi, setLoi] = useState('');

  const xuLyDangNhap = async () => {
    setLoi('');
    if (!dinhDanh || !matKhau) {
      setLoi('Vui lòng nhập đầy đủ thông tin!');
      return;
    }
    
    setLoading(true);
    try {
      await dangNhap(dinhDanh, matKhau);
      navigation.goBack(); // Đăng nhập xong thì quay lại màn hình trước đó
    } catch (error: any) {
      setLoi(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Đăng Nhập</Text>

      {loi ? <Text style={styles.loiBackend}>⚠ {loi}</Text> : null}

      <View style={styles.inputBox}>
        <MaterialCommunityIcons name="account" size={24} color="#888" style={styles.icon} />
        <TextInput style={styles.input} placeholder="Email hoặc số điện thoại" value={dinhDanh} onChangeText={setDinhDanh} autoCapitalize="none" />
      </View>

      <View style={styles.inputBox}>
        <MaterialCommunityIcons name="lock" size={24} color="#888" style={styles.icon} />
        <TextInput style={styles.input} placeholder="Mật khẩu" value={matKhau} onChangeText={setMatKhau} secureTextEntry={anMatKhau} />
        <TouchableOpacity onPress={() => setAnMatKhau(!anMatKhau)}>
          <MaterialCommunityIcons name={anMatKhau ? 'eye-off' : 'eye'} size={24} color="#888" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.btn} onPress={xuLyDangNhap} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>ĐĂNG NHẬP</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')} style={{ marginTop: 20 }}>
        <Text style={{ textAlign: 'center', color: '#1976d2' }}>Chưa có tài khoản? Đăng ký ngay</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginBottom: 30, color: '#1976d2' },
  loiBackend: { color: 'red', textAlign: 'center', marginBottom: 15, fontWeight: 'bold' },
  inputBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 15, paddingHorizontal: 10, height: 50 },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16 },
  btn: { backgroundColor: '#1976d2', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});