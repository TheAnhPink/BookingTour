import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { apiGoiYTimKiem } from '../api/timKiemApi';
import { formatPrice } from '../utils/tourUtils';

interface GoiYTimKiemBoxProps {
  tuKhoa: string;
  dangMo: boolean;
  onChonTuKhoa: (tuKhoaChon: string) => void;
  onChonTour: (tour: any) => void;
  onDong: () => void;
}

export default function GoiYTimKiemBox({
  tuKhoa,
  dangMo,
  onChonTuKhoa,
  onChonTour,
  onDong,
}: GoiYTimKiemBoxProps) {
  const [tuKhoaGoiY, setTuKhoaGoiY] = useState('');
  const tuKhoaSach = tuKhoa.trim();

  // Debounce nhe 250ms de lay danh sach tu goi y (khong lam load lai danh sach chinh)
  useEffect(() => {
    if (!dangMo || !tuKhoaSach) {
      setTuKhoaGoiY('');
      return;
    }
    const henGio = setTimeout(() => {
      setTuKhoaGoiY(tuKhoaSach);
    }, 250);
    return () => clearTimeout(henGio);
  }, [tuKhoaSach, dangMo]);

  const { data, isFetching } = useQuery({
    queryKey: ['goiYTimKiem', tuKhoaGoiY],
    queryFn: () => apiGoiYTimKiem(tuKhoaGoiY, 5),
    enabled: dangMo && tuKhoaGoiY.length > 0,
    staleTime: 60 * 1000,
  });

  const dsTour = data?.tours ?? [];

  // Chi goi y ten tour va diem den tu danh sach tour that (bo loai tour / khuyen mai de bam vao luon tim ra tour)
  const dsTuKhoaGoiY = useMemo(() => {
    const ketQua: string[] = [];
    const daCo = new Set<string>();
    const boDau = (s: string) =>
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd');
    const tuTimKhongDau = boDau(tuKhoaSach);

    const themTuKhoa = (text?: string) => {
      const sach = (text || '').trim();
      if (!sach) return;
      const khoa = sach.toLowerCase();
      if (!daCo.has(khoa)) {
        daCo.add(khoa);
        ketQua.push(sach);
      }
    };

    // Uu tien cac diem den / ten tour co chua truc tiep tu dang go
    dsTour.forEach((t: any) => {
      if (t.diemDen && boDau(t.diemDen).includes(tuTimKhongDau)) {
        themTuKhoa(t.diemDen);
      }
    });
    dsTour.forEach((t: any) => {
      if (t.tenTour && boDau(t.tenTour).includes(tuTimKhongDau)) {
        themTuKhoa(t.tenTour);
      }
    });
    // Bo sung them diem den / ten tour con lai neu chua du
    dsTour.forEach((t: any) => themTuKhoa(t.diemDen));
    dsTour.forEach((t: any) => themTuKhoa(t.tenTour));

    return ketQua.slice(0, 4);
  }, [dsTour, tuKhoaSach]);

  if (!dangMo || !tuKhoaSach) return null;

  const coKetQua = dsTuKhoaGoiY.length > 0 || dsTour.length > 0;

  return (
    <View style={styles.khungGoiY}>
      <ScrollView
        style={styles.vungCuon}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
      >
        {isFetching && !coKetQua ? (
          <View style={styles.oTrong}>
            <ActivityIndicator size="small" color="#0f172a" />
            <Text style={styles.chuMo}>Đang gợi ý...</Text>
          </View>
        ) : !coKetQua ? (
          <View style={styles.oTrong}>
            <Text style={styles.chuMo}>Không có gợi ý cho &ldquo;{tuKhoaSach}&rdquo;</Text>
          </View>
        ) : (
          <>
            {/* Phan 1: Co phai ban tim (goi y tu khoa de chon) */}
            {dsTuKhoaGoiY.length > 0 && (
              <View style={styles.nhom}>
                <View style={styles.hangTieuDe}>
                  <Text style={styles.tieuDeNhom}>Có phải bạn tìm</Text>
                  <TouchableOpacity onPress={onDong} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Ionicons name="close" size={16} color="#64748b" />
                  </TouchableOpacity>
                </View>
                {dsTuKhoaGoiY.map((tu, idx) => (
                  <TouchableOpacity
                    key={`${tu}-${idx}`}
                    style={styles.mucTuKhoa}
                    onPress={() => onChonTuKhoa(tu)}
                  >
                    <Ionicons name="search-outline" size={16} color="#94a3b8" />
                    <Text style={styles.chuTuKhoa} numberOfLines={1}>
                      {tu}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Phan 2: Tour goi y */}
            {dsTour.length > 0 && (
              <View style={styles.nhom}>
                <Text style={[styles.tieuDeNhom, { paddingHorizontal: 10, paddingTop: 6, paddingBottom: 4 }]}>
                  Tour gợi ý
                </Text>
                {dsTour.slice(0, 4).map((tour: any) => (
                  <TouchableOpacity
                    key={tour.maTour}
                    style={styles.mucTour}
                    onPress={() => onChonTour(tour)}
                  >
                    {tour.hinhAnhChinh ? (
                      <Image
                        source={{ uri: tour.hinhAnhChinh }}
                        style={styles.anhTour}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={[styles.anhTour, styles.anhTourTrong]}>
                        <Ionicons name="image-outline" size={18} color="#94a3b8" />
                      </View>
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.tenTour} numberOfLines={1}>
                        {tour.tenTour}
                      </Text>
                      <View style={styles.hangGia}>
                        {tour.giaNguoiLon != null && Number(tour.giaNguoiLon) > 0 && (
                          <Text style={styles.giaTour}>
                            {formatPrice(Number(tour.giaNguoiLon))}
                          </Text>
                        )}
                        {tour.diemDen ? (
                          <Text style={styles.chuMo} numberOfLines={1}>
                            · {tour.diemDen}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  khungGoiY: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 6,
    maxHeight: 360,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingVertical: 6,
    shadowColor: '#0f172a',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
    zIndex: 999,
  },
  vungCuon: {
    maxHeight: 348,
  },
  oTrong: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  nhom: {
    paddingBottom: 4,
  },
  hangTieuDe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tieuDeNhom: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0f172a',
  },
  mucTuKhoa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  chuTuKhoa: {
    flex: 1,
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '500',
  },
  mucTour: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  anhTour: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  anhTourTrong: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tenTour: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0f172a',
  },
  hangGia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  giaTour: {
    fontSize: 13,
    fontWeight: '800',
    color: '#dc2626',
  },
  chuMo: {
    fontSize: 12.5,
    color: '#64748b',
  },
});
