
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
import ConfirmDialog from '../components/admin/ConfirmDialog';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

function DetailScreen({ route, navigation }: Props) {
  const { maTour } = route.params;
  const { user } = useAuth();

  const { mutateAsync: themVaoGio, isPending } = useThemVaoGio();

  // State Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedLKH, setSelectedLKH] = useState<any>(null);
  const [modalError, setModalError] = useState('');
  const [cartNotice, setCartNotice] = useState('');
  const [hienYeuCauDangNhap, setHienYeuCauDangNhap] = useState(false);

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
    setModalError('');
    setModalVisible(true);
  };

  // Đóng Modal
  const dongModal = () => {
    setModalVisible(false);
    setSelectedLKH(null);
    setModalError('');
  };

  // Lấy mã lịch khởi hành (tương thích cả maLichKH và maLichKhoiHanh)
  const layMaLichKH = (lkh: any) => lkh?.maLichKH ?? lkh?.maLichKhoiHanh;

  // Kiểm tra số lượng khách
  const kiemTraSoLuong = () => {
    if (!selectedLKH) {
      setModalError('Vui lòng chọn lịch khởi hành!');
      return false;
    }

    if (tongSoKhach > Number(selectedLKH.soChoConLai)) {
      setModalError(`Lịch này chỉ còn ${selectedLKH.soChoConLai} chỗ!`);
      return false;
    }

    return true;
  };

  // Thêm vào giỏ hàng
  const xuLyThemVaoGio = async () => {
    setModalError('');
    if (!kiemTraSoLuong()) return;

    const maLich = layMaLichKH(selectedLKH);
    if (!maLich) {
      setModalError('Không xác định được mã lịch khởi hành!');
      return;
    }

    try {
      await themVaoGio({
        maLichKhoiHanh: maLich,
        soLuongNguoiLon: slNL,
        soLuongTreEm: slTE,
        soLuongEmBe: slEB,
      });

      dongModal();
      setCartNotice('Đã thêm tour vào giỏ hàng thành công!');
      setTimeout(() => setCartNotice(''), 5000);
    } catch (error: any) {
      setModalError(
        error?.response?.data?.message ||
          error?.message ||
          'Không thể thêm tour vào giỏ hàng!'
      );
    }
  };

  // Đặt ngay (bắt buộc đăng nhập; chưa đăng nhập chỉ được thêm vào giỏ)
  const xuLyDatNgay = () => {
    setModalError('');
    if (!user) {
      dongModal();
      setHienYeuCauDangNhap(true);
      return;
    }
    if (!kiemTraSoLuong()) return;

    const thongTinDat = {
      maLichKhoiHanh: layMaLichKH(selectedLKH),
      maTour: data?.maTour,
      tenTour: data?.tenTour,
      ngayKhoiHanh: selectedLKH?.ngayKhoiHanh,
      soChoConLai: selectedLKH?.soChoConLai,
      giaNguoiLon: Number(data?.giaNguoiLon || 0),
      giaTreEm: Number(data?.giaTreEm ?? Number(data?.giaNguoiLon || 0) * 0.75),
      giaEmBe: Number(data?.giaEmBe ?? Number(data?.giaNguoiLon || 0) * 0.25),
      soLuongNguoiLon: slNL,
      soLuongTreEm: slTE,
      soLuongEmBe: slEB,
    };

    dongModal();
    navigation.navigate('Checkout', thongTinDat);
  };

  // Đang tải
  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0f172a" />
        <Text style={{ color: '#475569' }}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  // Lỗi tải dữ liệu
  if (isError || !data) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={50} color="#dc2626" />
        <Text style={{ color: '#475569' }}>Không tìm thấy tour này!</Text>
      </View>
    );
  }

  return (
    <>
      {cartNotice ? (
        <View
          style={{
            backgroundColor: '#f0fdf4',
            borderBottomWidth: 1,
            borderBottomColor: '#bbf7d0',
            paddingHorizontal: 16,
            paddingVertical: 10,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#166534', fontWeight: '600', fontSize: 13.5 }}>{cartNotice}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Cart')}>
            <Text style={{ color: '#15803d', fontWeight: '700', fontSize: 13.5 }}>Xem giỏ hàng →</Text>
          </TouchableOpacity>
        </View>
      ) : null}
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
            <Ionicons name="location-outline" size={15} color="#64748b" />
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
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4 }}>
                    <Text style={styles.value}>
                      {lkh.tenKhachSan || 'Chưa cập nhật'}
                    </Text>
                    {Number(lkh.hangSaoKhachSan) > 0 && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                        {Array.from({ length: Number(lkh.hangSaoKhachSan) }).map((_, i) => (
                          <Ionicons key={i} name="star" size={13} color="#f59e0b" />
                        ))}
                      </View>
                    )}
                  </View>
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
                    onPress={() => {
                      if (!user) {
                        setHienYeuCauDangNhap(true);
                        return;
                      }
                      moModal(lkh);
                    }}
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

            {modalError ? (
              <View
                style={{
                  backgroundColor: '#fef2f2',
                  borderWidth: 1,
                  borderColor: '#fecaca',
                  borderRadius: 8,
                  padding: 10,
                  marginBottom: 10,
                }}
              >
                <Text style={{ color: '#991b1b', fontSize: 13 }}>{modalError}</Text>
              </View>
            ) : null}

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
                      setModalError('Không đủ chỗ!');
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
                      setModalError('Không đủ chỗ!');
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
                      setModalError('Không đủ chỗ!');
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
                  <ActivityIndicator color="#0f172a" />
                ) : (
                  <Text style={{ fontWeight: '700', color: '#0f172a' }}>
                    Thêm vào giỏ
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btnModal, styles.btnDat]}
                onPress={xuLyDatNgay}
              >
                <Text style={{ fontWeight: '700', color: '#ffffff' }}>
                  Đặt ngay
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={hienYeuCauDangNhap}
        variant="warning"
        title="Yêu cầu đăng nhập"
        message="Vui lòng đăng nhập để đặt tour. Khi chưa đăng nhập, bạn vẫn có thể thêm tour vào giỏ hàng trước."
        confirmText="Đăng nhập"
        cancelText="Để sau"
        onConfirm={() => {
          setHienYeuCauDangNhap(false);
          navigation.navigate('Login');
        }}
        onCancel={() => setHienYeuCauDangNhap(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, backgroundColor: '#f8fafc' },
  image: { width: '100%', height: 250, backgroundColor: '#f1f5f9' },
  section: { margin: 14, maxWidth: 860, width: '100%', alignSelf: 'center', paddingHorizontal: 14 },
  tourName: { fontSize: 21, fontWeight: '800', color: '#0f172a' },
  destination: { fontSize: 14, color: '#64748b', marginTop: 4 },
  price: { fontSize: 18, fontWeight: '800', color: '#dc2626', marginTop: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginBottom: 10, color: '#0f172a' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    gap: 7,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardTitle: { fontWeight: '700', color: '#0f172a' },
  row: { flexDirection: 'row', marginBottom: 6 },
  label: { width: 92, color: '#64748b', fontSize: 13.5 },
  value: { flex: 1, fontWeight: '600', color: '#0f172a', fontSize: 13.5 },
  hangNut: { flexDirection: 'row', gap: 10, marginTop: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 12 },
  nutGioHang: { flex: 1, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#0f172a', paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  nutDatNgay: { flex: 1, backgroundColor: '#0f172a', paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  chuNut: { fontWeight: '700', color: '#0f172a' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#ffffff', padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
  ngayDi: { color: '#64748b', marginBottom: 18 },
  hangKhach: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  tenKhach: { fontWeight: '700', color: '#0f172a' },
  moTaKhach: { fontSize: 12, color: '#64748b' },
  nutTangGiam: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, overflow: 'hidden' },
  nutText: { paddingHorizontal: 15, paddingVertical: 5, fontSize: 18, fontWeight: '700', backgroundColor: '#f8fafc', color: '#0f172a' },
  soLuongText: { paddingHorizontal: 15, fontSize: 16, fontWeight: '700', color: '#0f172a' },
  tongKhach: { textAlign: 'right', color: '#0f172a', fontWeight: '700', marginTop: 5 },
  hangNutModal: { flexDirection: 'row', gap: 10, marginTop: 22 },
  btnModal: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center' },
  btnGio: { backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#cbd5e1' },
  btnDat: { backgroundColor: '#0f172a' },
});

export default DetailScreen;
