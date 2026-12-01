import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import axiosClient from '../api/axiosClient';
import { formatDate, formatPrice } from '../utils/tourUtils';

type LoaiLocKhuyenMai = 'ALL' | 'PERCENT' | 'FIXED';

const TAB_LOC_KHUYEN_MAI: Array<{ id: LoaiLocKhuyenMai; label: string }> = [
  { id: 'ALL', label: 'Tất cả ưu đãi' },
  { id: 'PERCENT', label: 'Giảm theo %' },
  { id: 'FIXED', label: 'Giảm tiền mặt' },
];

function laGiamTheoPhanTram(khuyenMai: any): boolean {
  return (
    khuyenMai?.loaiGiamGia === 'PHAN_TRAM' ||
    String(khuyenMai?.loaiGiamGia || '').toLowerCase().includes('phần trăm')
  );
}

export default function KhuyenMaiScreen({ navigation }: any) {
  const [boLocDangChon, setBoLocDangChon] = useState<LoaiLocKhuyenMai>('ALL');

  const {
    data: danhSachKhuyenMai = [],
    isLoading: dangTai,
    isRefetching: dangTaiLai,
    refetch: taiLai,
  } = useQuery({
    queryKey: ['khuyenMaiDangMo'],
    queryFn: async () => {
      const res = await axiosClient.get('/khuyen-mai/active');
      const raw = Array.isArray(res?.data) ? res.data : [];
      const hienTaiMs = Date.now();
      return raw.filter((km: any) => {
        if (km.ngayBatDau && hienTaiMs < new Date(km.ngayBatDau).getTime()) return false;
        if (km.ngayKetThuc && hienTaiMs > new Date(km.ngayKetThuc).getTime()) return false;
        return Number(km.giaTriGiam || 0) > 0;
      });
    },
    staleTime: 60 * 1000,
  });

  const danhSachDaLoc = useMemo(() => {
    if (boLocDangChon === 'ALL') return danhSachKhuyenMai;
    if (boLocDangChon === 'PERCENT') return danhSachKhuyenMai.filter(laGiamTheoPhanTram);
    return danhSachKhuyenMai.filter((km: any) => !laGiamTheoPhanTram(km));
  }, [danhSachKhuyenMai, boLocDangChon]);

  const xemTourApDung = (khuyenMai: any) => {
    navigation.navigate('List', {
      tenTim: '',
      maLoaiTim: undefined,
      maKhuyenMai: khuyenMai.maKhuyenMai,
      tenKM: khuyenMai.tenChuongTrinh,
    });
  };

  if (dangTai) {
    return (
      <View style={styles.canGiua}>
        <ActivityIndicator size="large" color="#0f172a" />
        <Text style={styles.chuMo}>Đang tải chương trình khuyến mãi...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.khungChinh}
      contentContainerStyle={styles.noiDungCuon}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={dangTaiLai}
          onRefresh={() => {
            taiLai();
          }}
          tintColor="#0f172a"
        />
      }
    >
      <View style={styles.khungGioiHan}>
        {/* Phan gioi thieu */}
        <View style={styles.bieuNguDau}>
          <View style={styles.nhanBieuNgu}>
            <Ionicons name="pricetag" size={14} color="#ffffff" />
            <Text style={styles.chuNhanBieuNgu}>ƯU ĐÃI ĐANG DIỄN RA</Text>
          </View>
          <Text style={styles.tieuDeBieuNgu}>Khuyến mãi & Ưu đãi tour</Text>
          <Text style={styles.moTaBieuNgu}>
            Chọn chương trình ưu đãi phù hợp và áp dụng mã ngay ở bước thanh toán để nhận giảm giá trực tiếp.
          </Text>
        </View>

        {/* Bo loc loai giam gia */}
        <View style={styles.hangLoc}>
          {TAB_LOC_KHUYEN_MAI.map((tab) => {
            const dangChon = boLocDangChon === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.theLoc, dangChon && styles.theLocDangChon]}
                onPress={() => setBoLocDangChon(tab.id)}
              >
                <Text style={[styles.chuTheLoc, dangChon && styles.chuTheLocDangChon]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Danh sach khuyen mai */}
        {danhSachDaLoc.length === 0 ? (
          <View style={styles.oTrong}>
            <Ionicons name="pricetag-outline" size={44} color="#cbd5e1" />
            <Text style={styles.tieuDeTrong}>Chưa có chương trình khuyến mãi phù hợp</Text>
            <Text style={styles.chuMo}>
              Bạn vẫn có thể khám phá toàn bộ danh sách tour đang mở bán.
            </Text>
            <TouchableOpacity
              style={styles.nutChinh}
              onPress={() =>
                navigation.navigate('List', { tenTim: '', maLoaiTim: undefined })
              }
            >
              <Text style={styles.chuNutChinh}>Xem danh sách tour</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.danhSachThe}>
            {danhSachDaLoc.map((km: any) => {
              const theoPhanTram = laGiamTheoPhanTram(km);
              const nhanGiam = theoPhanTram
                ? `Giảm ${km.giaTriGiam}%`
                : `Giảm ${formatPrice(Number(km.giaTriGiam || 0))}`;

              return (
                <View key={km.maKhuyenMai} style={styles.theKhuyenMai}>
                  <View style={styles.dauThe}>
                    <View style={styles.nhanGiamGia}>
                      <Ionicons name="pricetag" size={13} color="#15803d" />
                      <Text style={styles.chuNhanGiamGia}>{nhanGiam}</Text>
                    </View>
                    <View style={styles.nhanMaKm}>
                      <Text style={styles.chuNhanMaKm}>Mã #{km.maKhuyenMai}</Text>
                    </View>
                  </View>

                  <Text style={styles.tenChuongTrinh}>{km.tenChuongTrinh}</Text>

                  {km.moTa ? (
                    <Text style={styles.moTaKm}>{km.moTa}</Text>
                  ) : null}

                  <View style={styles.hangThongTinPhu}>
                    {theoPhanTram && km.giamToiDa ? (
                      <View style={styles.mucThongTinPhu}>
                        <Ionicons name="shield-checkmark-outline" size={14} color="#64748b" />
                        <Text style={styles.chuThongTinPhu}>
                          Tối đa {formatPrice(Number(km.giamToiDa))}
                        </Text>
                      </View>
                    ) : null}
                    <View style={styles.mucThongTinPhu}>
                      <Ionicons name="calendar-outline" size={14} color="#64748b" />
                      <Text style={styles.chuThongTinPhu}>
                        HSD: {km.ngayKetThuc ? formatDate(km.ngayKetThuc) : 'Đang áp dụng'}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.nutXemTour}
                    onPress={() => xemTourApDung(km)}
                  >
                    <Text style={styles.chuNutXemTour}>Xem tour áp dụng</Text>
                    <Ionicons name="arrow-forward" size={16} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  khungChinh: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  noiDungCuon: {
    padding: 16,
    paddingBottom: 36,
    alignItems: 'center',
  },
  khungGioiHan: {
    width: '100%',
    maxWidth: 960,
    gap: 16,
  },
  canGiua: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#f8fafc',
  },
  chuMo: {
    fontSize: 13.5,
    color: '#64748b',
    textAlign: 'center',
  },
  bieuNguDau: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 20,
    gap: 8,
  },
  nhanBieuNgu: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chuNhanBieuNgu: {
    color: '#ffffff',
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  tieuDeBieuNgu: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
  },
  moTaBieuNgu: {
    fontSize: 13.5,
    color: '#cbd5e1',
    lineHeight: 19,
  },
  hangLoc: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  theLoc: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  theLocDangChon: {
    backgroundColor: '#0f172a',
    borderColor: '#0f172a',
  },
  chuTheLoc: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  chuTheLocDangChon: {
    color: '#ffffff',
  },
  oTrong: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  tieuDeTrong: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  nutChinh: {
    marginTop: 6,
    backgroundColor: '#0f172a',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
  },
  chuNutChinh: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  danhSachThe: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  theKhuyenMai: {
    flexGrow: 1,
    flexBasis: 290,
    maxWidth: 460,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
    gap: 10,
  },
  dauThe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  nhanGiamGia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#dcfce7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chuNhanGiamGia: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#15803d',
  },
  nhanMaKm: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  chuNhanMaKm: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  tenChuongTrinh: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  moTaKm: {
    fontSize: 13.5,
    color: '#475569',
    lineHeight: 19,
  },
  hangThongTinPhu: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  mucThongTinPhu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chuThongTinPhu: {
    fontSize: 12.5,
    color: '#64748b',
    fontWeight: '500',
  },
  nutXemTour: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#0f172a',
    paddingVertical: 11,
    borderRadius: 10,
  },
  chuNutXemTour: {
    color: '#ffffff',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
