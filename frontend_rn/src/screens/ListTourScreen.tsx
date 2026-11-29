import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { LoaiTour } from '../types/tourTypes';
import { getDSLoaiTourAPI } from '../api/loaiTourApi';

function ListTourScreen({ navigation }: any) {
  const [trang, setTrang] = useState(0);
  const [tuTim, setTuTim] = useState('');
  const [giaMin, setGiaMin] = useState('');
  const [giaMax, setGiaMax] = useState('');
  const [ngayKH, setNgayKH] = useState('');
  const [ngayKT, setNgayKT] = useState('');
  const [maLoaiTour, setMaLoaiTour] = useState<number | null>(null);
  const [showFilter, setShowFilter] = useState(false);

  // thamSo là bộ lọc đang dùng để gọi API, thamSo đổi thì useQuery tự gọi lại
  const [thamSo, setThamSo] = useState<any>({ trang: 0, size: 10 });

  const { data: duLieu, isLoading: dangTaiTour } = useQuery({
    queryKey: ['tour', thamSo], // thamSo giống nhau thì lấy từ cache
    queryFn: () => getTourAPI(thamSo),
    // khi chuyển trang, trong lúc load thì nó giữ dữ liệu cũ để hiển thị, 
    // khi có dữ liệu mới rồi thì đổi qua dl mới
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

  useEffect(() => {
    // gõ xong rồi dừng 5 giây thì tự tìm
    const thoiGian = setTimeout(() => {
      timTour(0);
    }, 5000);
    // đang gõ tiếp thì hủy hẹn giờ cũ, hẹn lại từ đầu
    return () => clearTimeout(thoiGian);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tuTim]);

  const dsNutTrang = [];
  for (let i = 0; i < tongSoTrang; i++) {
    dsNutTrang.push(
      <TouchableOpacity
        key={i}
        style={[styles.nutTrang, trang === i && styles.nutTrangActive]}
        onPress={() => doiTrang(i)}
      >
        <Text style={[styles.nutTrangText, trang === i && styles.nutTrangTextActive]}>{i + 1}</Text>
      </TouchableOpacity>
    );
  }

  if (dangTaiTour) {
    return (
      <View style={styles.dangTai}>
        <ActivityIndicator size="large" color="#e91e63" />
        <Text style={styles.dangTaiText}>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#f48fb1" style={{ marginRight: 6 }} />
          <TextInput
            placeholder="Tên tour, điểm đến..."
            placeholderTextColor="#f48fb1"
            value={tuTim}
            onChangeText={setTuTim}
            style={styles.searchInput}
            returnKeyType="search"
            onSubmitEditing={() => timTour(0)}
          />
          {tuTim.length > 0 && (
            <TouchableOpacity onPress={() => { setTuTim(''); }}>
              <Ionicons name="close-circle" size={18} color="#f48fb1" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, showFilter && styles.filterBtnActive]}
          onPress={() => setShowFilter(v => !v)}
        >
          <Ionicons name="options" size={20} color={showFilter ? '#fff' : '#e91e63'} />
        </TouchableOpacity>
      </View>

      {/* Expandable filter panel */}
      {showFilter && (
        <View style={styles.filterPanel}>
          {/* Loại tour */}
          <View style={styles.filterLabel}>
            <Ionicons name="pricetag-outline" size={15} color="#c2185b" />
            <Text style={styles.filterLabelText}>Loại tour</Text>
          </View>
          <View style={styles.pickerBox}>
            <Picker
              selectedValue={maLoaiTour}
              onValueChange={(v) => setMaLoaiTour(v != null ? Number(v) : null)}
              style={{ color: '#c2185b' }}
            >
              <Picker.Item label="Tất cả loại tour" value={null} />
              {dsLoaiTour?.map((lt) => (
                <Picker.Item key={lt.maLoaiTour} label={lt.tenLoaiTour} value={lt.maLoaiTour} />
              ))}
            </Picker>
          </View>

          {/* Giá */}
          <View style={styles.filterLabel}>
            <Ionicons name="cash-outline" size={15} color="#c2185b" />
            <Text style={styles.filterLabelText}>Khoảng giá (VNĐ)</Text>
          </View>
          <View style={styles.hang}>
            <TextInput
              placeholder="Từ..."
              placeholderTextColor="#f48fb1"
              value={giaMin}
              onChangeText={(t) => setGiaMin(t.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              style={[styles.input, styles.nua]}
            />
            <TextInput
              placeholder="Đến..."
              placeholderTextColor="#f48fb1"
              value={giaMax}
              onChangeText={(t) => setGiaMax(t.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              style={[styles.input, styles.nua]}
            />
          </View>

          {/* Ngày */}
          <View style={styles.filterLabel}>
            <Ionicons name="calendar-outline" size={15} color="#c2185b" />
            <Text style={styles.filterLabelText}>Ngày khởi hành</Text>
          </View>
          <View style={styles.hang}>
            <TextInput
              placeholder="Từ (2026-12-01)"
              placeholderTextColor="#f48fb1"
              value={ngayKH}
              onChangeText={setNgayKH}
              style={[styles.input, styles.nua]}
            />
            <TextInput
              placeholder="Đến (2026-12-31)"
              placeholderTextColor="#f48fb1"
              value={ngayKT}
              onChangeText={setNgayKT}
              style={[styles.input, styles.nua]}
            />
          </View>

          {/* Nút lọc / xóa */}
          <View style={styles.hang}>
            <TouchableOpacity style={styles.nutLoc} onPress={() => { timTour(0); setShowFilter(false); }}>
              <Ionicons name="search" size={16} color="#fff" style={{ marginRight: 6 }} />
              <Text style={styles.chuNutLoc}>Lọc kết quả</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.nutXoa} onPress={() => { xoaLoc(); setShowFilter(false); }}>
              <Ionicons name="refresh" size={16} color="#c2185b" style={{ marginRight: 6 }} />
              <Text style={styles.chuNutXoa}>Xóa lọc</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Danh sách tour */}
      {dsTour.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="search-outline" size={56} color="#f48fb1" />
          <Text style={styles.khongCo}>Không tìm thấy tour nào!</Text>
        </View>
      ) : (
        <FlatList
          data={dsTour}
          renderItem={({ item }) => (
            <TourItem
              tour={item}
              onPress={() => navigation.navigate('Detail', { maTour: item.maTour })}
              onAddToCart={() =>
                Alert.alert('Giỏ hàng', `Đã thêm "${item.tenTour}" vào giỏ hàng!`)
              }
            />
          )}
          keyExtractor={(item) => String(item.maTour)}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Ionicons name="map-outline" size={18} color="#c2185b" />
              <Text style={styles.tieuDe}>Danh sách tour ({dsTour.length})</Text>
            </View>
          }
          ListFooterComponent={
            tongSoTrang > 1 ? (
              <View style={styles.phanTrang}>{dsNutTrang}</View>
            ) : undefined
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff0f4', paddingTop: 10 },
  dangTai: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fff0f4',
  },
  dangTaiText: { color: '#c2185b', fontSize: 14 },

  /* Search */
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 4,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 2,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: '#f48fb1',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 9,
    color: '#1a1a1a',
    fontSize: 14,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fce4ec',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#f48fb1',
  },
  filterBtnActive: {
    backgroundColor: '#e91e63',
    borderColor: '#e91e63',
  },

  /* Filter panel */
  filterPanel: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#fce4ec',
    shadowColor: '#e91e63',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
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
    color: '#c2185b',
  },
  pickerBox: {
    backgroundColor: '#fff0f4',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f48fb1',
    overflow: 'hidden',
  },
  hang: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    backgroundColor: '#fff0f4',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f48fb1',
    color: '#1a1a1a',
    fontSize: 13,
  },
  nua: { flex: 1 },
  nutLoc: {
    flex: 1,
    backgroundColor: '#e91e63',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 25,
    shadowColor: '#e91e63',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  chuNutLoc: { color: '#fff', fontWeight: '700', fontSize: 14 },
  nutXoa: {
    flex: 1,
    backgroundColor: '#fce4ec',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#f48fb1',
  },
  chuNutXoa: { color: '#c2185b', fontWeight: '700', fontSize: 14 },

  /* List */
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 12,
  },
  tieuDe: {
    fontSize: 17,
    fontWeight: '800',
    color: '#c2185b',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  khongCo: {
    textAlign: 'center',
    fontSize: 15,
    color: '#c2185b',
    fontWeight: '600',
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
    borderRadius: 20,
    backgroundColor: '#fce4ec',
    borderWidth: 1,
    borderColor: '#f48fb1',
  },
  nutTrangActive: {
    backgroundColor: '#e91e63',
    borderColor: '#e91e63',
  },
  nutTrangText: {
    color: '#c2185b',
    fontWeight: '700',
  },
  nutTrangTextActive: {
    color: '#fff',
  },
});

export default ListTourScreen;