import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

import { getTourAPI } from '../api/tourApi';
import TourItem from '../components/TourItem';
import DatePickerField from '../components/common/DatePickerField';
import { LoaiTour } from '../types/tourTypes';
import { getDSLoaiTourAPI } from '../api/loaiTourApi';
import GoiYTimKiemBox from '../components/GoiYTimKiemBox';

function ListTourScreen({ route, navigation }: any) {
  const [trang, setTrang] = useState(0);
  const [tuTim, setTuTim] = useState('');
  const [giaMin, setGiaMin] = useState('');
  const [giaMax, setGiaMax] = useState('');
  const [ngayKH, setNgayKH] = useState('');
  const [ngayKT, setNgayKT] = useState('');
  const [maLoaiTour, setMaLoaiTour] = useState<number | null>(null);
  const [showFilter, setShowFilter] = useState(false);
  const [moGoiY, setMoGoiY] = useState(false);
  const [promoBanner, setPromoBanner] = useState<{ maKhuyenMai: number; tenKM?: string } | null>(
    null
  );

  const [thamSo, setThamSo] = useState<any>({ trang: 0, size: 10 });
  const isFirstRender = useRef(true);

  // Nhận bộ lọc khi điều hướng từ Trang chủ hoặc Trang Khuyến mãi
  useEffect(() => {
    const incomingTen = route?.params?.tenTim;
    const incomingLoai = route?.params?.maLoaiTim;
    const incomingPromo = route?.params?.maKhuyenMai;
    const incomingTenKM = route?.params?.tenKM;

    if (incomingPromo != null) {
      setPromoBanner({ maKhuyenMai: Number(incomingPromo), tenKM: incomingTenKM });
    }

    if (incomingTen === undefined && incomingLoai === undefined) return;

    const nextTen = typeof incomingTen === 'string' ? incomingTen : '';
    const nextLoai = incomingLoai != null ? Number(incomingLoai) : null;
    setTuTim(nextTen);
    setMaLoaiTour(nextLoai);
    setTrang(0);
    setThamSo({
      trang: 0,
      size: 10,
      tenTim: nextTen.trim() || undefined,
      maLoaiTim: nextLoai ?? undefined,
    });
  }, [route?.params?.tenTim, route?.params?.maLoaiTim, route?.params?.maKhuyenMai, route?.params?.tenKM]);

  const { data: duLieu, isLoading: dangTaiTour } = useQuery({
    queryKey: ['tour', thamSo],
    queryFn: () => getTourAPI(thamSo),
    placeholderData: keepPreviousData,
  });

  const dsTour = duLieu?.content ?? [];
  const tongSoTrang = duLieu?.totalPages ?? 0;

  const { data: dsLoaiTour } = useQuery<LoaiTour[]>({
    queryKey: ['loaiTour'],
    queryFn: getDSLoaiTourAPI,
    staleTime: 10 * 60 * 1000,
  });

  const timTour = (trangMoi = 0) => {
    setTrang(trangMoi);
    setThamSo({
      trang: trangMoi,
      size: 10,
      tenTim: tuTim.trim() || undefined,
      maLoaiTim: maLoaiTour ?? undefined,
      giaMin: giaMin.trim() ? Number(giaMin.trim()) : undefined,
      giaMax: giaMax.trim() ? Number(giaMax.trim()) : undefined,
      ngayKH: ngayKH.trim() || undefined,
      ngayKT: ngayKT.trim() || undefined,
    });
  };

  const doiTrang = (soTrang: number) => timTour(soTrang);

  const xoaLoc = () => {
    setTuTim('');
    setGiaMin('');
    setGiaMax('');
    setNgayKH('');
    setNgayKT('');
    setMaLoaiTour(null);
    setTrang(0);
    setThamSo({ trang: 0, size: 10 });
  };

  // Chi tu dong tim kiem sau khi nguoi dung ngung go 5 giay (hoac khi nhan Enter / chon tu goi y)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      setMoGoiY(false);
      setTrang(0);
      setThamSo((prev: any) => ({
        ...prev,
        trang: 0,
        tenTim: tuTim.trim() || undefined,
      }));
    }, 5000);

    return () => clearTimeout(timer);
  }, [tuTim]);

  const activeCategoryName = dsLoaiTour?.find(
    (lt) => (lt.maLoai ?? lt.maLoaiTour) === maLoaiTour
  );

  const dsNutTrang = [];
  for (let i = 0; i < tongSoTrang; i++) {
    dsNutTrang.push(
      <TouchableOpacity
        key={i}
        style={[styles.nutTrang, trang === i && styles.nutTrangActive]}
        onPress={() => doiTrang(i)}
      >
        <Text style={[styles.nutTrangText, trang === i && styles.nutTrangTextActive]}>
          {i + 1}
        </Text>
      </TouchableOpacity>
    );
  }

  if (dangTaiTour) {
    return (
      <View style={styles.dangTai}>
        <ActivityIndicator size="large" color="#0f172a" />
        <Text style={styles.dangTaiText}>Đang tải danh sách tour...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.maxWrap}>
        {/* Thanh tìm kiếm */}
        <View style={{ position: 'relative', zIndex: 50 }}>
          <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color="#64748b" style={{ marginRight: 6 }} />
            <TextInput
              placeholder="Tìm tên tour, điểm đến..."
              placeholderTextColor="#94a3b8"
              value={tuTim}
              onFocus={() => {
                if (tuTim.trim()) setMoGoiY(true);
              }}
              onChangeText={(text) => {
                setTuTim(text);
                setMoGoiY(text.trim().length > 0);
              }}
              style={styles.searchInput}
              returnKeyType="search"
              onSubmitEditing={() => {
                setMoGoiY(false);
                timTour(0);
              }}
            />
            {tuTim.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setTuTim('');
                  setMoGoiY(false);
                }}
              >
                <Ionicons name="close-circle" size={18} color="#94a3b8" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={[styles.filterBtn, showFilter && styles.filterBtnActive]}
            onPress={() => setShowFilter((v) => !v)}
          >
            <Ionicons name="options-outline" size={20} color={showFilter ? '#ffffff' : '#0f172a'} />
          </TouchableOpacity>
        </View>

        <GoiYTimKiemBox
          tuKhoa={tuTim}
          dangMo={moGoiY}
          onDong={() => setMoGoiY(false)}
          onChonTuKhoa={(tuChon) => {
            setMoGoiY(false);
            setTuTim(tuChon);
            setTrang(0);
            setThamSo((prev: any) => ({
              ...prev,
              trang: 0,
              tenTim: tuChon.trim() || undefined,
            }));
          }}
          onChonTour={(tour) => {
            setMoGoiY(false);
            navigation.navigate('Detail', { maTour: tour.maTour });
          }}
        />
        </View>

        {/* Banner ưu đãi khi đi từ tab Khuyến mãi */}
        {promoBanner && (
          <View style={styles.promoBanner}>
            <Ionicons name="pricetag" size={16} color="#15803d" />
            <Text style={styles.promoBannerText}>
              Ưu đãi: <Text style={{ fontWeight: '700' }}>{promoBanner.tenKM || `Mã #${promoBanner.maKhuyenMai}`}</Text> (Mã #{promoBanner.maKhuyenMai}) — Chọn tour bên dưới và áp dụng ở bước thanh toán.
            </Text>
            <TouchableOpacity onPress={() => setPromoBanner(null)}>
              <Ionicons name="close-circle" size={18} color="#15803d" />
            </TouchableOpacity>
          </View>
        )}

        {/* Chip hiển thị loại tour đang lọc */}
        {activeCategoryName && (
          <View style={styles.activeFilterRow}>
            <View style={styles.activeFilterChip}>
              <Text style={styles.activeFilterText}>
                Loại tour: {activeCategoryName.tenLoai || activeCategoryName.tenLoaiTour}
              </Text>
              <TouchableOpacity onPress={xoaLoc}>
                <Ionicons name="close-circle" size={16} color="#0f172a" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Bộ lọc nâng cao */}
        {showFilter && (
          <View style={styles.filterPanel}>
            <View style={styles.filterLabel}>
              <Ionicons name="pricetag-outline" size={15} color="#0f172a" />
              <Text style={styles.filterLabelText}>Loại tour</Text>
            </View>
            <View style={styles.pickerBox}>
              <Picker
                selectedValue={maLoaiTour}
                onValueChange={(v) => setMaLoaiTour(v != null ? Number(v) : null)}
                style={{ color: '#0f172a' }}
              >
                <Picker.Item label="Tất cả loại tour" value={null} />
                {dsLoaiTour?.map((lt, idx) => {
                  const id = lt.maLoai ?? lt.maLoaiTour ?? idx;
                  const label = lt.tenLoai || lt.tenLoaiTour || 'Loại tour';
                  return <Picker.Item key={id} label={label} value={id} />;
                })}
              </Picker>
            </View>

            <View style={styles.filterLabel}>
              <Ionicons name="cash-outline" size={15} color="#0f172a" />
              <Text style={styles.filterLabelText}>Khoảng giá (VNĐ)</Text>
            </View>
            <View style={styles.hang}>
              <TextInput
                placeholder="Từ..."
                placeholderTextColor="#94a3b8"
                value={giaMin}
                onChangeText={(t) => setGiaMin(t.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
                style={[styles.input, styles.nua]}
              />
              <TextInput
                placeholder="Đến..."
                placeholderTextColor="#94a3b8"
                value={giaMax}
                onChangeText={(t) => setGiaMax(t.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
                style={[styles.input, styles.nua]}
              />
            </View>

            <View style={styles.filterLabel}>
              <Ionicons name="calendar-outline" size={15} color="#0f172a" />
              <Text style={styles.filterLabelText}>Ngày khởi hành</Text>
            </View>
            <View style={styles.hang}>
              <View style={styles.nua}>
                <DatePickerField
                  value={ngayKH}
                  onChange={setNgayKH}
                  placeholder="Từ ngày"
                  minYear={2024}
                  maxYear={2030}
                />
              </View>
              <View style={styles.nua}>
                <DatePickerField
                  value={ngayKT}
                  onChange={setNgayKT}
                  placeholder="Đến ngày"
                  minYear={2024}
                  maxYear={2030}
                />
              </View>
            </View>

            <View style={[styles.hang, { marginTop: 6 }]}>
              <TouchableOpacity
                style={styles.nutLoc}
                onPress={() => {
                  timTour(0);
                  setShowFilter(false);
                }}
              >
                <Ionicons name="search" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                <Text style={styles.chuNutLoc}>Lọc kết quả</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.nutXoa}
                onPress={() => {
                  xoaLoc();
                  setShowFilter(false);
                }}
              >
                <Ionicons name="refresh" size={16} color="#0f172a" style={{ marginRight: 6 }} />
                <Text style={styles.chuNutXoa}>Xóa lọc</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Danh sách tour */}
        {dsTour.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={52} color="#cbd5e1" />
            <Text style={styles.khongCo}>Không tìm thấy tour phù hợp!</Text>
            <TouchableOpacity style={styles.resetBtn} onPress={xoaLoc}>
              <Text style={styles.resetBtnText}>Xem tất cả tour</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={dsTour}
            renderItem={({ item }) => (
              <TourItem
                tour={item}
                onPress={() => navigation.navigate('Detail', { maTour: item.maTour })}
              />
            )}
            keyExtractor={(item) => String(item.maTour)}
            contentContainerStyle={{ paddingBottom: 24 }}
            ListHeaderComponent={
              <View style={styles.listHeader}>
                <Ionicons name="map-outline" size={18} color="#0f172a" />
                <Text style={styles.tieuDe}>Danh sách tour ({dsTour.length})</Text>
              </View>
            }
            ListFooterComponent={
              tongSoTrang > 1 ? <View style={styles.phanTrang}>{dsNutTrang}</View> : undefined
            }
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingTop: 10,
    alignItems: 'center',
  },
  maxWrap: {
    flex: 1,
    width: '100%',
    maxWidth: 960,
  },
  dangTai: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#f8fafc',
  },
  dangTaiText: { color: '#475569', fontSize: 14 },

  /* Search */
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 6,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 9,
    color: '#0f172a',
    fontSize: 14,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  filterBtnActive: {
    backgroundColor: '#0f172a',
    borderColor: '#0f172a',
  },
  activeFilterRow: {
    paddingHorizontal: 12,
    marginBottom: 4,
    flexDirection: 'row',
  },
  promoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 12,
    marginBottom: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  promoBannerText: {
    flex: 1,
    fontSize: 12.5,
    color: '#166534',
    lineHeight: 17,
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  activeFilterText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0f172a',
  },

  /* Filter panel */
  filterPanel: {
    backgroundColor: '#ffffff',
    marginHorizontal: 12,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 6,
  },
  filterLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  filterLabelText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  pickerBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    overflow: 'hidden',
  },
  hang: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    color: '#0f172a',
    fontSize: 13.5,
  },
  nua: { flex: 1 },
  nutLoc: {
    flex: 1,
    backgroundColor: '#0f172a',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 10,
  },
  chuNutLoc: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
  nutXoa: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  chuNutXoa: { color: '#0f172a', fontWeight: '700', fontSize: 14 },

  /* List */
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  tieuDe: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    padding: 24,
  },
  khongCo: {
    textAlign: 'center',
    fontSize: 15,
    color: '#475569',
    fontWeight: '600',
  },
  resetBtn: {
    marginTop: 4,
    backgroundColor: '#0f172a',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  resetBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13.5,
  },

  /* Phân trang */
  phanTrang: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    padding: 15,
  },
  nutTrang: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  nutTrangActive: {
    backgroundColor: '#0f172a',
    borderColor: '#0f172a',
  },
  nutTrangText: {
    color: '#334155',
    fontWeight: '700',
  },
  nutTrangTextActive: {
    color: '#ffffff',
  },
});

export default ListTourScreen;
