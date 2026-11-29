
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';
import { formatChoNgoi, formatDate, formatPrice } from '../utils/tourUtils';
import { useAuth } from '../contexts/AuthContext';
import { useThemVaoGio } from '../hooks/useGioHang';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

function DetailScreen({ route, navigation }: Props) {
  const { maTour } = route.params;
  const { user } = useAuth();

  const { mutateAsync: themVaoGio, isPending } = useThemVaoGio();

  // State Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedLKH, setSelectedLKH] = useState<any>(null);

  const [slNL, setSlNL] = useState(1);
  const [slTE, setSlTE] = useState(0);
  const [slEB, setSlEB] = useState(0);

  // Lấy chi tiết tour
  const { data, isLoading, isError } = useQuery<any>({
    queryKey: ['tour', maTour],
    queryFn: async () => {
      const resp = await axiosClient.get(`/tour/${maTour}`);
      return resp.data;
    },
  });

  // Tổng số khách
  const tongSoKhach = slNL + slTE + slEB;

  // Mở Modal chọn số lượng
  const moModal = (lkh: any) => {
    setSelectedLKH(lkh);
    setSlNL(1);
    setSlTE(0);
    setSlEB(0);
    setModalVisible(true);
  };

  // Đóng Modal
  const dongModal = () => {
    setModalVisible(false);
    setSelectedLKH(null);
  };

  // Kiểm tra số lượng khách
  const kiemTraSoLuong = () => {
    if (!selectedLKH) {
      Alert.alert('Thông báo', 'Vui lòng chọn lịch khởi hành!');
      return false;
    }

    if (tongSoKhach > Number(selectedLKH.soChoConLai)) {
      Alert.alert(
        'Thông báo',
        `Lịch này chỉ còn ${selectedLKH.soChoConLai} chỗ!`
      );
      return false;
    }

    return true;
  };

  // Thêm vào giỏ hàng
  const xuLyThemVaoGio = async () => {
    if (!kiemTraSoLuong()) return;

    try {
      await themVaoGio({
        maLichKhoiHanh: selectedLKH.maLichKhoiHanh,
        soLuongNguoiLon: slNL,
        soLuongTreEm: slTE,
        soLuongEmBe: slEB,
      });

      dongModal();
      Alert.alert('Giỏ hàng', 'Đã thêm tour vào giỏ hàng thành công!');
    } catch (error: any) {
      Alert.alert(
        'Lỗi',
        error?.response?.data?.message ||
          error?.message ||
          'Không thể thêm tour vào giỏ hàng!'
      );
    }
  };

  // Đặt ngay
  const xuLyDatNgay = () => {
    if (!kiemTraSoLuong()) return;

    const thongTinDat = {
      maLichKhoiHanh: selectedLKH.maLichKhoiHanh,
      soLuongNguoiLon: slNL,
      soLuongTreEm: slTE,
      soLuongEmBe: slEB,
    };

    dongModal();

    if (!user) {
      Alert.alert(
        'Yêu cầu đăng nhập',
        'Vui lòng đăng nhập để tiếp tục đặt tour.',
        [
          { text: 'Hủy', style: 'cancel' },
          {
            text: 'Đăng nhập',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
    } else {
      navigation.navigate('Checkout', thongTinDat);
    }
  };

  // Đang tải
  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#e91e63" />
        <Text>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  // Lỗi tải dữ liệu
  if (isError || !data) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={50} color="#e91e63" />
        <Text>Không tìm thấy tour này!</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Hình ảnh tour */}
        <Image
          source={{ uri: data.hinhAnhChinh }}
          style={styles.image}
        />

        {/* Thông tin tour */}
        <View style={styles.section}>
          <Text style={styles.tourName}>{data.tenTour}</Text>

          <Text style={styles.destination}>
            <Ionicons name="location-sharp" size={15} color="#e91e63" />
            {' '}{data.diemDen}
          </Text>

          <Text style={styles.price}>
            {formatPrice(data.giaNguoiLon)} / khách
          </Text>
        </View>

        {/* Lịch trình */}
        {data.lichTrinhs?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Lịch trình</Text>

            {data.lichTrinhs.map((lt: any, index: number) => (
              <View key={index} style={styles.card}>
                <Text style={styles.cardTitle}>
                  Ngày {lt.ngayThu}: {lt.tieuDe}
                </Text>
                <Text>{lt.noiDung}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Lịch khởi hành */}
        {data.lichKhoiHanhs?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Lịch khởi hành</Text>

            {data.lichKhoiHanhs.map((lkh: any, index: number) => (
              <View key={index} style={styles.card}>
                <View style={styles.row}>
                  <Text style={styles.label}>Khởi hành:</Text>
                  <Text style={styles.value}>
                    {lkh.ngayKhoiHanh
                      ? formatDate(lkh.ngayKhoiHanh)
                      : 'Chưa cập nhật'}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>Kết thúc:</Text>
                  <Text style={styles.value}>
                    {lkh.ngayKetThuc
                      ? formatDate(lkh.ngayKetThuc)
                      : 'Chưa cập nhật'}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>Chỗ còn:</Text>
                  <Text style={styles.value}>
                    {formatChoNgoi(lkh.soChoConLai)}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>Khách sạn:</Text>
                  <Text style={styles.value}>
                    {lkh.tenKhachSan || 'Chưa cập nhật'}
                    {' '}
                    {'⭐'.repeat(Number(lkh.hangSaoKhachSan) || 0)}
                  </Text>
                </View>

                <View style={styles.hangNut}>
                  <TouchableOpacity
                    style={styles.nutGioHang}
                    onPress={() => moModal(lkh)}
                    disabled={Number(lkh.soChoConLai) <= 0}
                  >
                    <Text style={styles.chuNut}>Thêm vào giỏ</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.nutDatNgay}
                    onPress={() => moModal(lkh)}
                    disabled={Number(lkh.soChoConLai) <= 0}
                  >
                    <Text style={[styles.chuNut, { color: '#fff' }]}>
                      Đặt ngay
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Modal chọn số lượng khách */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={dongModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Tiêu đề */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chọn số lượng khách</Text>

              <TouchableOpacity onPress={dongModal}>
                <Ionicons name="close-circle" size={28} color="#ccc" />
              </TouchableOpacity>
            </View>

            <Text style={styles.ngayDi}>
              Ngày đi: {
                selectedLKH?.ngayKhoiHanh
                  ? formatDate(selectedLKH.ngayKhoiHanh)
                  : 'Chưa chọn lịch khởi hành'
              }
            </Text>

            {/* Người lớn */}
            <View style={styles.hangKhach}>
              <View>
                <Text style={styles.tenKhach}>Người lớn</Text>
                <Text style={styles.moTaKhach}>Từ 11 tuổi trở lên</Text>
              </View>

              <View style={styles.nutTangGiam}>
                <TouchableOpacity
                  onPress={() => setSlNL(Math.max(1, slNL - 1))}
                >
                  <Text style={styles.nutText}>-</Text>
                </TouchableOpacity>

                <Text style={styles.soLuongText}>{slNL}</Text>

                <TouchableOpacity
                  onPress={() => {
                    if (tongSoKhach < Number(selectedLKH?.soChoConLai)) {
                      setSlNL(slNL + 1);
                    } else {
                      Alert.alert('Thông báo', 'Không đủ chỗ!');
                    }
                  }}
                >
                  <Text style={styles.nutText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Trẻ em */}
            <View style={styles.hangKhach}>
              <View>
                <Text style={styles.tenKhach}>Trẻ em</Text>
                <Text style={styles.moTaKhach}>Từ 5 - 10 tuổi</Text>
              </View>

              <View style={styles.nutTangGiam}>
                <TouchableOpacity
                  onPress={() => setSlTE(Math.max(0, slTE - 1))}
                >
                  <Text style={styles.nutText}>-</Text>
                </TouchableOpacity>

                <Text style={styles.soLuongText}>{slTE}</Text>

                <TouchableOpacity
                  onPress={() => {
                    if (tongSoKhach < Number(selectedLKH?.soChoConLai)) {
                      setSlTE(slTE + 1);
                    } else {
                      Alert.alert('Thông báo', 'Không đủ chỗ!');
                    }
                  }}
                >
                  <Text style={styles.nutText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Em bé */}
            <View style={styles.hangKhach}>
              <View>
                <Text style={styles.tenKhach}>Em bé</Text>
                <Text style={styles.moTaKhach}>Dưới 5 tuổi</Text>
              </View>

              <View style={styles.nutTangGiam}>
                <TouchableOpacity
                  onPress={() => setSlEB(Math.max(0, slEB - 1))}
                >
                  <Text style={styles.nutText}>-</Text>
                </TouchableOpacity>

                <Text style={styles.soLuongText}>{slEB}</Text>

                <TouchableOpacity
                  onPress={() => {
                    if (tongSoKhach < Number(selectedLKH?.soChoConLai)) {
                      setSlEB(slEB + 1);
                    } else {
                      Alert.alert('Thông báo', 'Không đủ chỗ!');
                    }
                  }}
                >
                  <Text style={styles.nutText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.tongKhach}>
              Tổng số khách: {tongSoKhach}
              {' / '}
              {selectedLKH?.soChoConLai ?? 0}
            </Text>

            {/* Nút hành động */}
            <View style={styles.hangNutModal}>
              <TouchableOpacity
                style={[styles.btnModal, styles.btnGio]}
                onPress={xuLyThemVaoGio}
                disabled={isPending}
              >
                {isPending ? (
                  <ActivityIndicator color="#c2185b" />
                ) : (
                  <Text style={{ fontWeight: 'bold', color: '#c2185b' }}>
                    Thêm vào giỏ
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btnModal, styles.btnDat]}
                onPress={xuLyDatNgay}
              >
                <Text style={{ fontWeight: 'bold', color: '#fff' }}>
                  Đặt ngay
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 },
  image: { width: '100%', height: 240, backgroundColor: '#fce4ec' },
  section: { margin: 14 },
  tourName: { fontSize: 20, fontWeight: 'bold', color: '#1a1a1a' },
  destination: { fontSize: 14, color: '#555', marginTop: 4 },
  price: { fontSize: 16, fontWeight: 'bold', color: '#e91e63', marginTop: 8 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', marginBottom: 10, color: '#1a1a1a' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10, gap: 7 },
  cardTitle: { fontWeight: 'bold', color: '#c2185b' },
  row: { flexDirection: 'row', marginBottom: 6 },
  label: { width: 90, color: '#777' },
  value: { flex: 1, fontWeight: '500', color: '#222' },
  hangNut: { flexDirection: 'row', gap: 10, marginTop: 12, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 12 },
  nutGioHang: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e91e63', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  nutDatNgay: { flex: 1, backgroundColor: '#e91e63', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  chuNut: { fontWeight: 'bold', color: '#c2185b' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  ngayDi: { color: '#666', marginBottom: 20 },
  hangKhach: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  tenKhach: { fontWeight: 'bold' },
  moTaKhach: { fontSize: 12, color: '#888' },
  nutTangGiam: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#ddd', borderRadius: 8, overflow: 'hidden' },
  nutText: { paddingHorizontal: 15, paddingVertical: 5, fontSize: 18, fontWeight: 'bold', backgroundColor: '#f9f9f9' },
  soLuongText: { paddingHorizontal: 15, fontSize: 16, fontWeight: 'bold' },
  tongKhach: { textAlign: 'right', color: '#c2185b', fontWeight: 'bold', marginTop: 5 },
  hangNutModal: { flexDirection: 'row', gap: 10, marginTop: 25 },
  btnModal: { flex: 1, padding: 14, borderRadius: 8, alignItems: 'center' },
  btnGio: { backgroundColor: '#fce4ec' },
  btnDat: { backgroundColor: '#e91e63' },
});

export default DetailScreen;
