import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  ScrollView,
  Image,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { adminTourApi } from '../../api/admin/adminTourApi';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import DatePickerField from '../../components/common/DatePickerField';
import { formatCurrency, formatDateTime, parseAdminError } from '../../utils/adminUtils';

const EMPTY_TOUR = {
  tenTour: '',
  diemDen: '',
  thoiLuong: '',
  phuongTien: '',
  tieuChuanLuuTru: '',
  phongCach: '',
  mucDoVanDong: '3',
  giaNguoiLon: '',
  giaTreEm: '',
  giaEmBe: '',
  hinhAnhChinh: '',
  moTa: '',
  maLoaiTour: '',
  trangThai: 'HOAT_DONG',
};

const layMaLoaiTour = (lt: any) => String(lt?.maLoai ?? lt?.maLoaiTour ?? '');

const toNumOrNull = (val: string) => {
  if (!val || !val.trim()) return null;
  const n = Number(val);
  return Number.isNaN(n) ? null : n;
};

const toIsoDateTime = (val: string, defaultTime: string) => {
  const t = (val || '').trim();
  if (!t) return null;
  if (t.includes('T')) return t.length === 16 ? `${t}:00` : t;
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return `${t}T${defaultTime}`;
  return t;
};

export default function AdminTourScreen() {
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState('');
  const [tenTim, setTenTim] = useState('');
  const [trangThai, setTrangThai] = useState('');
  const [page, setPage] = useState(0);

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'itinerary' | 'schedule'>('info');
  const [editingTour, setEditingTour] = useState<any>(null);
  const [form, setForm] = useState(EMPTY_TOUR);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [dangTaiAnh, setDangTaiAnh] = useState(false);

  const { data, isLoading, isRefetching, isError, error, refetch } = useQuery({
    queryKey: ['rnAdminTours', { tenTim, trangThai, page }],
    queryFn: () => adminTourApi.getTours({ tenTim, trangThai, trang: page, size: 10 }),
    placeholderData: keepPreviousData,
  });

  const { data: loaiTours = [] } = useQuery({
    queryKey: ['rnAdminLoaiTours'],
    queryFn: () => adminTourApi.getLoaiTours(),
  });

  const invalidateTours = () => {
    queryClient.invalidateQueries({ queryKey: ['rnAdminTours'] });
    queryClient.invalidateQueries({ queryKey: ['rnAdminDashboard'] });
  };

  const saveTourMut = useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: any }) =>
      id ? adminTourApi.updateTour(id, payload) : adminTourApi.createTour(payload),
    onSuccess: invalidateTours,
  });

  const deleteTourMut = useMutation({
    mutationFn: (id: number) => adminTourApi.deleteTour(id),
    onSuccess: invalidateTours,
  });

  const tours = data?.content || [];
  const totalPages = data?.totalPages || 0;

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const openCreate = () => {
    setEditingTour(null);
    setActiveTab('info');
    setForm({
      ...EMPTY_TOUR,
      maLoaiTour: loaiTours[0] ? layMaLoaiTour(loaiTours[0]) : '',
    });
    setFieldErrors({});
    setGeneralError('');
    setModalOpen(true);
  };

  const openEdit = (t: any, tab: 'info' | 'itinerary' | 'schedule' = 'info') => {
    setEditingTour(t);
    setActiveTab(tab);
    setForm({
      tenTour: t.tenTour || '',
      diemDen: t.diemDen || '',
      thoiLuong: t.thoiLuong || '',
      phuongTien: t.phuongTien || '',
      tieuChuanLuuTru: t.tieuChuanLuuTru || '',
      phongCach: t.phongCach || '',
      mucDoVanDong: t.mucDoVanDong != null ? String(t.mucDoVanDong) : '3',
      giaNguoiLon: t.giaNguoiLon != null ? String(t.giaNguoiLon) : '',
      giaTreEm: t.giaTreEm != null ? String(t.giaTreEm) : '',
      giaEmBe: t.giaEmBe != null ? String(t.giaEmBe) : '',
      hinhAnhChinh: t.hinhAnhChinh || '',
      moTa: t.moTa || '',
      maLoaiTour: t.maLoaiTour != null ? String(t.maLoaiTour) : '',
      trangThai: t.trangThai || 'HOAT_DONG',
    });
    setFieldErrors({});
    setGeneralError('');
    setModalOpen(true);
  };

  const handleField = (name: keyof typeof EMPTY_TOUR, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      // Tu dong tinh gia tre em (75%) va em be (25%) khi nhap gia nguoi lon
      if (name === 'giaNguoiLon') {
        const soTien = Number(value.replace(/[^0-9.]/g, ''));
        if (soTien > 0) {
          next.giaTreEm = String(Math.round(soTien * 0.75));
          next.giaEmBe = String(Math.round(soTien * 0.25));
        } else if (!value.trim()) {
          next.giaTreEm = '';
          next.giaEmBe = '';
        }
      }
      return next;
    });
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const tuTinhGia = () => {
    const giaNL = Number(form.giaNguoiLon.replace(/[^0-9.]/g, ''));
    if (!giaNL || giaNL <= 0) return;
    setForm((prev) => ({
      ...prev,
      giaTreEm: String(Math.round(giaNL * 0.75)),
      giaEmBe: String(Math.round(giaNL * 0.25)),
    }));
  };

  const chonVaTaiAnhLen = () => {
    if (Platform.OS !== 'web') {
      setGeneralError('Trên điện thoại bạn vui lòng dán trực tiếp link ảnh (https://...) vào ô bên dưới.');
      return;
    }
    // tạo 1 cái html input để chọn ảnh
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/webp,image/gif';
    input.onchange = async (e: any) => {
      const file = e?.target?.files?.[0];
      if (!file) return;
      try {
        setDangTaiAnh(true);
        setGeneralError('');
        const res = await adminTourApi.uploadImage(file);
        if (res?.url) {
          handleField('hinhAnhChinh', res.url);
        }
      } catch (err) {
        setGeneralError(parseAdminError(err, 'Không thể tải ảnh lên.').message);
      } finally {
        setDangTaiAnh(false);
      }
    };
    input.click();
  };

  const handleSaveTour = async () => {
    setGeneralError('');
    setFieldErrors({});
    const payload = {
      tenTour: form.tenTour.trim(),
      diemDen: form.diemDen.trim(),
      thoiLuong: form.thoiLuong.trim(),
      phuongTien: form.phuongTien.trim(),
      tieuChuanLuuTru: form.tieuChuanLuuTru.trim(),
      phongCach: form.phongCach.trim(),
      mucDoVanDong: toNumOrNull(form.mucDoVanDong) ?? 3,
      giaNguoiLon: toNumOrNull(form.giaNguoiLon),
      giaTreEm: toNumOrNull(form.giaTreEm),
      giaEmBe: toNumOrNull(form.giaEmBe),
      hinhAnhChinh: form.hinhAnhChinh.trim(),
      moTa: form.moTa.trim(),
      maLoaiTour: toNumOrNull(form.maLoaiTour),
      trangThai: form.trangThai,
    };

    try {
      const saved = await saveTourMut.mutateAsync({ id: editingTour?.maTour, payload });
      showNotice(
        'success',
        editingTour ? `Đã cập nhật tour #${editingTour.maTour}.` : `Đã thêm tour mới #${saved.maTour}.`
      );
      setModalOpen(false);
    } catch (err) {
      const parsed = parseAdminError(err, 'Không thể lưu tour.');
      setFieldErrors(parsed.fieldErrors);
      setGeneralError(parsed.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTourMut.mutateAsync(deleteTarget.maTour);
      showNotice('success', `Đã xóa tour "${deleteTarget.tenTour}".`);
      setDeleteTarget(null);
    } catch (err) {
      showNotice('error', parseAdminError(err, 'Không thể xóa tour.').message);
      setDeleteTarget(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm theo tên tour hoặc điểm đến..."
          value={searchInput}
          onChangeText={setSearchInput}
          onSubmitEditing={() => {
            setTenTim(searchInput.trim());
            setPage(0);
          }}
        />
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => {
            setTenTim(searchInput.trim());
            setPage(0);
          }}
        >
          <Ionicons name="search" size={18} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: '#2563eb' }]} onPress={openCreate}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.filterRow}>
        {[
          { key: '', label: 'Tất cả' },
          { key: 'HOAT_DONG', label: 'Đang mở bán' },
          { key: 'TAM_NGUNG', label: 'Tạm ngưng' },
        ].map((f) => {
          const active = trangThai === f.key;
          return (
            <TouchableOpacity
              key={f.key || 'ALL'}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => {
                setTrangThai(f.key);
                setPage(0);
              }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {notice && (
        <View style={[styles.notice, notice.type === 'error' ? styles.noticeError : styles.noticeSuccess]}>
          <Text style={notice.type === 'error' ? styles.noticeErrorText : styles.noticeSuccessText}>
            {notice.text}
          </Text>
        </View>
      )}

      {isError && (
        <View style={[styles.notice, styles.noticeError]}>
          <Text style={styles.noticeErrorText}>
            {parseAdminError(error, 'Không thể tải danh sách tour.').message}
          </Text>
        </View>
      )}

      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
          data={tours}
          keyExtractor={(item) => String(item.maTour)}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                refetch();
              }}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={styles.mutedText}>Không có tour nào phù hợp.</Text>
            </View>
          }
          renderItem={({ item: t }) => (
            <View style={styles.card}>
              <View style={styles.tourRow}>
                {t.hinhAnhChinh ? (
                  <Image source={{ uri: t.hinhAnhChinh }} style={styles.thumb} />
                ) : (
                  <View style={[styles.thumb, styles.thumbEmpty]}>
                    <Ionicons name="image-outline" size={22} color="#94a3b8" />
                  </View>
                )}
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={styles.cardTop}>
                    <Text style={styles.codeText}>#{t.maTour}</Text>
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: t.trangThai === 'HOAT_DONG' ? '#dcfce7' : '#fee2e2' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          { color: t.trangThai === 'HOAT_DONG' ? '#166534' : '#991b1b' },
                        ]}
                      >
                        {t.trangThai === 'HOAT_DONG' ? 'Đang mở bán' : 'Tạm dừng'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.cardTitle} numberOfLines={2}>{t.tenTour}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Ionicons name="location-outline" size={13} color="#64748b" />
                    <Text style={styles.mutedText}>{t.diemDen} · {t.thoiLuong}</Text>
                  </View>
                  <Text style={styles.priceText}>{formatCurrency(t.giaNguoiLon)}</Text>
                </View>
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity style={[styles.actBtn, styles.actBlue]} onPress={() => openEdit(t, 'info')}>
                  <Text style={styles.actBlueText}>Sửa</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actBtn, styles.actNeutral]} onPress={() => openEdit(t, 'itinerary')}>
                  <Text style={styles.actNeutralText}>Lịch trình</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actBtn, styles.actGreen]} onPress={() => openEdit(t, 'schedule')}>
                  <Text style={styles.actGreenText}>Khởi hành</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actBtn, styles.actRed]} onPress={() => setDeleteTarget(t)}>
                  <Text style={styles.actRedText}>Xóa</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListFooterComponent={
            totalPages > 1 ? (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageBtn, page <= 0 && { opacity: 0.4 }]}
                  disabled={page <= 0}
                  onPress={() => setPage((p) => Math.max(0, p - 1))}
                >
                  <Text style={styles.actNeutralText}>Trước</Text>
                </TouchableOpacity>
                <Text style={styles.mutedText}>
                  Trang {page + 1} / {totalPages}
                </Text>
                <TouchableOpacity
                  style={[styles.pageBtn, page + 1 >= totalPages && { opacity: 0.4 }]}
                  disabled={page + 1 >= totalPages}
                  onPress={() => setPage((p) => p + 1)}
                >
                  <Text style={styles.actNeutralText}>Sau</Text>
                </TouchableOpacity>
              </View>
            ) : undefined
          }
        />
      )}

      {/* Modal quản lý tour (3 tab: Thông tin, Lịch trình, Lịch khởi hành) */}
      <Modal visible={modalOpen} animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalScreen}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingTour ? `Quản lý Tour #${editingTour.maTour}` : 'Thêm Tour mới'}
            </Text>
            <TouchableOpacity onPress={() => setModalOpen(false)} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#0f172a" />
            </TouchableOpacity>
          </View>

          {editingTour && (
            <View style={styles.tabBar}>
              {[
                { key: 'info' as const, label: 'Thông tin' },
                { key: 'itinerary' as const, label: 'Lịch trình' },
                { key: 'schedule' as const, label: 'Lịch khởi hành' },
              ].map((t) => {
                const active = activeTab === t.key;
                return (
                  <TouchableOpacity
                    key={t.key}
                    style={[styles.tabBtn, active && styles.tabBtnActive]}
                    onPress={() => setActiveTab(t.key)}
                  >
                    <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {activeTab === 'info' ? (
            <>
              <ScrollView contentContainerStyle={styles.modalBody}>
                {generalError ? (
                  <View style={[styles.notice, styles.noticeError, { marginHorizontal: 0 }]}>
                    <Text style={styles.noticeErrorText}>{generalError}</Text>
                  </View>
                ) : null}

                <Text style={styles.label}>Tên tour *</Text>
                <TextInput
                  style={[styles.input, fieldErrors.tenTour && styles.inputErr]}
                  placeholder="VD: Tour Đà Lạt 3 Ngày 2 Đêm"
                  value={form.tenTour}
                  onChangeText={(v) => handleField('tenTour', v)}
                />
                {fieldErrors.tenTour ? <Text style={styles.errText}>{fieldErrors.tenTour}</Text> : null}

                <Text style={styles.label}>Điểm đến *</Text>
                <TextInput
                  style={[styles.input, fieldErrors.diemDen && styles.inputErr]}
                  placeholder="VD: Đà Lạt"
                  value={form.diemDen}
                  onChangeText={(v) => handleField('diemDen', v)}
                />
                {fieldErrors.diemDen ? <Text style={styles.errText}>{fieldErrors.diemDen}</Text> : null}

                <Text style={styles.label}>Thời lượng *</Text>
                <TextInput
                  style={[styles.input, fieldErrors.thoiLuong && styles.inputErr]}
                  placeholder="VD: 3 ngày 2 đêm"
                  value={form.thoiLuong}
                  onChangeText={(v) => handleField('thoiLuong', v)}
                />
                {fieldErrors.thoiLuong ? <Text style={styles.errText}>{fieldErrors.thoiLuong}</Text> : null}

                <Text style={styles.label}>Phương tiện *</Text>
                <TextInput
                  style={[styles.input, fieldErrors.phuongTien && styles.inputErr]}
                  placeholder="VD: Xe du lịch / Máy bay"
                  value={form.phuongTien}
                  onChangeText={(v) => handleField('phuongTien', v)}
                />
                {fieldErrors.phuongTien ? <Text style={styles.errText}>{fieldErrors.phuongTien}</Text> : null}

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                  <Text style={[styles.label, { marginTop: 0 }]}>Giá người lớn (VNĐ) *</Text>
                  <TouchableOpacity onPress={tuTinhGia}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#2563eb' }}>
                      Tự tính TE (75%) & EB (25%)
                    </Text>
                  </TouchableOpacity>
                </View>
                <TextInput
                  style={[styles.input, fieldErrors.giaNguoiLon && styles.inputErr]}
                  keyboardType="numeric"
                  placeholder="Nhập giá người lớn, tự tính giá trẻ em & em bé"
                  value={form.giaNguoiLon}
                  onChangeText={(v) => handleField('giaNguoiLon', v.replace(/[^0-9]/g, ''))}
                />
                {fieldErrors.giaNguoiLon ? <Text style={styles.errText}>{fieldErrors.giaNguoiLon}</Text> : null}

                <Text style={styles.label}>Giá trẻ em (VNĐ — tự động 75%) *</Text>
                <TextInput
                  style={[styles.input, fieldErrors.giaTreEm && styles.inputErr]}
                  keyboardType="numeric"
                  value={form.giaTreEm}
                  onChangeText={(v) => handleField('giaTreEm', v.replace(/[^0-9]/g, ''))}
                />
                {fieldErrors.giaTreEm ? <Text style={styles.errText}>{fieldErrors.giaTreEm}</Text> : null}

                <Text style={styles.label}>Giá em bé (VNĐ — tự động 25%) *</Text>
                <TextInput
                  style={[styles.input, fieldErrors.giaEmBe && styles.inputErr]}
                  keyboardType="numeric"
                  value={form.giaEmBe}
                  onChangeText={(v) => handleField('giaEmBe', v.replace(/[^0-9]/g, ''))}
                />
                {fieldErrors.giaEmBe ? <Text style={styles.errText}>{fieldErrors.giaEmBe}</Text> : null}

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                  <Text style={[styles.label, { marginTop: 0 }]}>Hình ảnh chính *</Text>
                  <TouchableOpacity
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 5,
                      backgroundColor: '#eff6ff',
                      borderWidth: 1,
                      borderColor: '#bfdbfe',
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 8,
                    }}
                    onPress={chonVaTaiAnhLen}
                    disabled={dangTaiAnh}
                  >
                    {dangTaiAnh ? (
                      <ActivityIndicator size="small" color="#2563eb" />
                    ) : (
                      <Ionicons name="cloud-upload-outline" size={14} color="#2563eb" />
                    )}
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#2563eb' }}>
                      {dangTaiAnh ? 'Đang tải...' : 'Chọn ảnh từ máy'}
                    </Text>
                  </TouchableOpacity>
                </View>
                <TextInput
                  style={[styles.input, fieldErrors.hinhAnhChinh && styles.inputErr]}
                  placeholder="Chọn ảnh từ máy hoặc dán URL https://..."
                  autoCapitalize="none"
                  value={form.hinhAnhChinh}
                  onChangeText={(v) => handleField('hinhAnhChinh', v)}
                />
                {fieldErrors.hinhAnhChinh ? <Text style={styles.errText}>{fieldErrors.hinhAnhChinh}</Text> : null}
                {form.hinhAnhChinh.trim().startsWith('http') ? (
                  <View style={{ marginTop: 8, position: 'relative' }}>
                    <Image
                      source={{ uri: form.hinhAnhChinh.trim() }}
                      style={{ width: '100%', height: 150, borderRadius: 10, backgroundColor: '#f1f5f9' }}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      onPress={() => handleField('hinhAnhChinh', '')}
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        backgroundColor: 'rgba(15,23,42,0.72)',
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: 6,
                      }}
                    >
                      <Text style={{ color: '#fff', fontSize: 11.5, fontWeight: '700' }}>Xóa ảnh</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}

                <Text style={styles.label}>Loại tour *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
                  {loaiTours.map((lt: any) => {
                    const idLoai = layMaLoaiTour(lt);
                    const active = idLoai !== '' && idLoai === form.maLoaiTour;
                    return (
                      <TouchableOpacity
                        key={idLoai}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => handleField('maLoaiTour', idLoai)}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>
                          {lt.tenLoai || lt.tenLoaiTour}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
                {fieldErrors.maLoaiTour ? <Text style={styles.errText}>{fieldErrors.maLoaiTour}</Text> : null}

                <Text style={styles.label}>Mức độ vận động (1 - 5) *</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                  {['1', '2', '3', '4', '5'].map((muc) => {
                    const active = form.mucDoVanDong === muc;
                    return (
                      <TouchableOpacity
                        key={muc}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => handleField('mucDoVanDong', muc)}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>Mức {muc}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.label}>Tiêu chuẩn lưu trú</Text>
                <TextInput
                  style={styles.input}
                  placeholder="VD: Khách sạn 4 sao"
                  value={form.tieuChuanLuuTru}
                  onChangeText={(v) => handleField('tieuChuanLuuTru', v)}
                />

                <Text style={styles.label}>Phong cách tour</Text>
                <TextInput
                  style={styles.input}
                  placeholder="VD: Nghỉ dưỡng, Khám phá"
                  value={form.phongCach}
                  onChangeText={(v) => handleField('phongCach', v)}
                />

                <Text style={styles.label}>Trạng thái</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                  {[
                    { key: 'HOAT_DONG', label: 'Đang mở bán' },
                    { key: 'TAM_NGUNG', label: 'Tạm ngưng' },
                  ].map((st) => {
                    const active = form.trangThai === st.key;
                    return (
                      <TouchableOpacity
                        key={st.key}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => handleField('trangThai', st.key)}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{st.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.label}>Mô tả</Text>
                <TextInput
                  style={[styles.input, { height: 84, textAlignVertical: 'top' }]}
                  multiline
                  value={form.moTa}
                  onChangeText={(v) => handleField('moTa', v)}
                />
              </ScrollView>

              <View style={styles.modalFooter}>
                <TouchableOpacity style={[styles.footerBtn, styles.actNeutral]} onPress={() => setModalOpen(false)}>
                  <Text style={styles.actNeutralText}>Đóng</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.footerBtn, { backgroundColor: '#0f172a' }]}
                  onPress={handleSaveTour}
                  disabled={saveTourMut.isPending}
                >
                  <Text style={{ color: '#fff', fontWeight: '700' }}>
                    {saveTourMut.isPending ? 'Đang lưu...' : 'Lưu tour'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          ) : activeTab === 'itinerary' && editingTour ? (
            <ItineraryTab maTour={editingTour.maTour} />
          ) : editingTour ? (
            <ScheduleTab maTour={editingTour.maTour} />
          ) : null}
        </View>
      </Modal>

      <ConfirmDialog
        visible={Boolean(deleteTarget)}
        variant="danger"
        title="Xác nhận xóa tour"
        message={deleteTarget ? `Bạn có chắc muốn xóa tour "${deleteTarget.tenTour}"?` : ''}
        confirmText="Xóa tour"
        loading={deleteTourMut.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </View>
  );
}

// Tab quản lý lịch trình tour
function ItineraryTab({ maTour }: { maTour: number }) {
  const queryClient = useQueryClient();
  const [ngayThu, setNgayThu] = useState('');
  const [tieuDe, setTieuDe] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['rnAdminLichTrinh', maTour],
    queryFn: () => adminTourApi.getLichTrinhs(maTour),
  });

  const addMut = useMutation({
    mutationFn: (payload: any) => adminTourApi.createLichTrinh(maTour, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rnAdminLichTrinh', maTour] });
      setNgayThu('');
      setTieuDe('');
      setNoiDung('');
    },
  });

  const delMut = useMutation({
    mutationFn: (id: number) => adminTourApi.deleteLichTrinh(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rnAdminLichTrinh', maTour] });
      setDeleteId(null);
    },
  });

  const handleAdd = async () => {
    setErrMsg('');
    try {
      await addMut.mutateAsync({
        ngayThu: toNumOrNull(ngayThu),
        tieuDe: tieuDe.trim(),
        noiDung: noiDung.trim(),
      });
    } catch (err) {
      setErrMsg(parseAdminError(err, 'Không thể thêm lịch trình.').message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.modalBody}>
      <View style={styles.subCard}>
        <Text style={styles.cardTitle}>Thêm ngày lịch trình</Text>
        {errMsg ? <Text style={styles.errText}>{errMsg}</Text> : null}
        <TextInput style={styles.input} keyboardType="numeric" placeholder="Ngày thứ (VD: 1)" value={ngayThu} onChangeText={setNgayThu} />
        <TextInput style={styles.input} placeholder="Tiêu đề ngày" value={tieuDe} onChangeText={setTieuDe} />
        <TextInput style={[styles.input, { height: 70, textAlignVertical: 'top' }]} multiline placeholder="Nội dung hoạt động" value={noiDung} onChangeText={setNoiDung} />
        <TouchableOpacity style={styles.darkBtn} onPress={handleAdd} disabled={addMut.isPending}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>{addMut.isPending ? 'Đang thêm...' : 'Thêm lịch trình'}</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator color="#2563eb" />
      ) : items.length === 0 ? (
        <Text style={styles.mutedText}>Chưa có lịch trình nào.</Text>
      ) : (
        items.map((lt: any) => (
          <View key={lt.maLichTrinh} style={styles.subCard}>
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle}>Ngày {lt.ngayThu}: {lt.tieuDe}</Text>
              <TouchableOpacity onPress={() => setDeleteId(lt.maLichTrinh)}>
                <Ionicons name="trash-outline" size={18} color="#dc2626" />
              </TouchableOpacity>
            </View>
            <Text style={styles.mutedText}>{lt.noiDung}</Text>
          </View>
        ))
      )}

      <ConfirmDialog
        visible={deleteId !== null}
        variant="danger"
        title="Xóa lịch trình"
        message="Bạn có chắc muốn xóa ngày lịch trình này?"
        loading={delMut.isPending}
        onConfirm={() => deleteId !== null && delMut.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </ScrollView>
  );
}

// Tab quản lý lịch khởi hành
function ScheduleTab({ maTour }: { maTour: number }) {
  const queryClient = useQueryClient();
  const [ngayKH, setNgayKH] = useState('');
  const [ngayKT, setNgayKT] = useState('');
  const [soCho, setSoCho] = useState('20');
  const [maKS, setMaKS] = useState('');
  const [ksText, setKsText] = useState('');
  const [moDanhSachKS, setMoDanhSachKS] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['rnAdminLichKH', maTour],
    queryFn: () => adminTourApi.getLichKhoiHanhs(maTour),
  });

  const { data: khachSans = [] } = useQuery({
    queryKey: ['rnAdminKhachSans'],
    queryFn: () => adminTourApi.getKhachSans(),
  });

  const boDau = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');

  const selectedKsObj = useMemo(
    () => khachSans.find((k: any) => String(k.maKhachSan) === maKS),
    [khachSans, maKS]
  );

  const filteredKhachSans = useMemo(() => {
    const tuKhoa = ksText.trim();
    // Neu o dang hien dung ten khach san da chon thi van hien day du danh sach de de doi
    if (!tuKhoa || (selectedKsObj && tuKhoa === selectedKsObj.tenKhachSan)) {
      return khachSans;
    }
    const kw = boDau(tuKhoa);
    return khachSans.filter((ks: any) => {
      const ten = boDau(String(ks.tenKhachSan || ''));
      const diaChi = boDau(String(ks.diaChi || ''));
      return ten.includes(kw) || diaChi.includes(kw);
    });
  }, [khachSans, ksText, selectedKsObj]);

  const addMut = useMutation({
    mutationFn: (payload: any) => adminTourApi.createLichKhoiHanh(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rnAdminLichKH', maTour] });
      setNgayKH('');
      setNgayKT('');
      setSoCho('20');
      setMoDanhSachKS(false);
    },
  });

  const updateMut = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: any }) =>
      adminTourApi.updateLichKhoiHanh(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rnAdminLichKH', maTour] });
    },
  });

  const delMut = useMutation({
    mutationFn: (id: number) => adminTourApi.deleteLichKhoiHanh(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rnAdminLichKH', maTour] });
      setDeleteId(null);
    },
  });

  const handleAdd = async () => {
    setErrMsg('');
    let selectedKs = maKS;
    if (!selectedKs && ksText.trim()) {
      const khop = khachSans.find(
        (k: any) => boDau(String(k.tenKhachSan || '')) === boDau(ksText.trim())
      );
      if (khop) selectedKs = String(khop.maKhachSan);
    }
    if (!selectedKs) {
      setErrMsg('Vui lòng chọn một khách sạn trong danh sách.');
      setMoDanhSachKS(true);
      return;
    }
    const soChoNum = toNumOrNull(soCho);
    try {
      await addMut.mutateAsync({
        maTour,
        ngayKhoiHanh: toIsoDateTime(ngayKH, '08:00:00'),
        ngayKetThuc: toIsoDateTime(ngayKT, '18:00:00'),
        soChoToiDa: soChoNum,
        soChoConLai: soChoNum,
        maKhachSan: toNumOrNull(selectedKs),
        trangThai: 'DANG_MO_BAN',
      });
    } catch (err) {
      setErrMsg(parseAdminError(err, 'Không thể thêm lịch khởi hành.').message);
    }
  };

  const handleMarkCompleted = async (lich: any) => {
    setErrMsg('');
    try {
      await updateMut.mutateAsync({
        id: lich.maLichKhoiHanh,
        payload: {
          maTour,
          maKhachSan: lich.maKhachSan,
          ngayKhoiHanh: lich.ngayKhoiHanh,
          ngayKetThuc: lich.ngayKetThuc,
          soChoToiDa: lich.soChoToiDa,
          soChoConLai: lich.soChoConLai,
          trangThai: 'HOAN_THANH',
        },
      });
    } catch (err) {
      setErrMsg(parseAdminError(err, 'Không thể cập nhật trạng thái lịch khởi hành.').message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.modalBody} keyboardShouldPersistTaps="handled">
      <View style={styles.subCard}>
        <Text style={styles.cardTitle}>Thêm lịch khởi hành</Text>
        {errMsg ? <Text style={styles.errText}>{errMsg}</Text> : null}
        <Text style={styles.label}>Ngày khởi hành *</Text>
        <DatePickerField
          value={ngayKH}
          onChange={setNgayKH}
          placeholder="Chọn ngày khởi hành"
          minYear={2024}
          maxYear={new Date().getFullYear() + 5}
        />
        <Text style={styles.label}>Ngày kết thúc *</Text>
        <DatePickerField
          value={ngayKT}
          onChange={setNgayKT}
          placeholder="Chọn ngày kết thúc"
          minYear={2024}
          maxYear={new Date().getFullYear() + 5}
        />

        <Text style={styles.label}>Số chỗ tối đa *</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          placeholder="Nhập số chỗ tối đa (VD: 20)"
          value={soCho}
          onChangeText={setSoCho}
        />

        <Text style={styles.label}>Khách sạn *</Text>
        <View style={styles.comboBox}>
          <TextInput
            style={styles.comboInput}
            placeholder="Nhập tên hoặc bấm mũi tên để chọn khách sạn..."
            placeholderTextColor="#94a3b8"
            value={ksText}
            onFocus={() => setMoDanhSachKS(true)}
            onChangeText={(val) => {
              setKsText(val);
              setMaKS('');
              setMoDanhSachKS(true);
            }}
          />
          {ksText.length > 0 && (
            <TouchableOpacity
              style={styles.comboIconBtn}
              onPress={() => {
                setKsText('');
                setMaKS('');
                setMoDanhSachKS(true);
              }}
            >
              <Ionicons name="close-circle" size={18} color="#94a3b8" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.comboIconBtn}
            onPress={() => setMoDanhSachKS((prev) => !prev)}
          >
            <Ionicons
              name={moDanhSachKS ? 'chevron-up' : 'chevron-down'}
              size={18}
              color="#475569"
            />
          </TouchableOpacity>
        </View>

        {moDanhSachKS && (
          <View style={styles.comboDropdown}>
            <ScrollView
              style={styles.comboList}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
            >
              {filteredKhachSans.length === 0 ? (
                <Text style={styles.comboEmpty}>Không tìm thấy khách sạn phù hợp.</Text>
              ) : (
                filteredKhachSans.map((ks: any) => {
                  const active = String(ks.maKhachSan) === maKS;
                  return (
                    <TouchableOpacity
                      key={ks.maKhachSan}
                      style={[styles.comboItem, active && styles.comboItemActive]}
                      onPress={() => {
                        setMaKS(String(ks.maKhachSan));
                        setKsText(ks.tenKhachSan || '');
                        setMoDanhSachKS(false);
                        setErrMsg('');
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.comboItemText, active && styles.comboItemTextActive]}>
                          {ks.tenKhachSan}
                        </Text>
                        {ks.diaChi ? (
                          <Text style={styles.comboItemSub} numberOfLines={1}>
                            {ks.diaChi}
                          </Text>
                        ) : null}
                      </View>
                      {active && <Ionicons name="checkmark" size={16} color="#2563eb" />}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </View>
        )}

        <TouchableOpacity style={styles.darkBtn} onPress={handleAdd} disabled={addMut.isPending}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>{addMut.isPending ? 'Đang thêm...' : 'Thêm lịch khởi hành'}</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator color="#2563eb" />
      ) : items.length === 0 ? (
        <Text style={styles.mutedText}>Chưa có lịch khởi hành nào.</Text>
      ) : (
        items.map((l: any) => (
          <View key={l.maLichKhoiHanh} style={styles.subCard}>
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle}>{formatDateTime(l.ngayKhoiHanh)}</Text>
              <TouchableOpacity onPress={() => setDeleteId(l.maLichKhoiHanh)}>
                <Ionicons name="trash-outline" size={18} color="#dc2626" />
              </TouchableOpacity>
            </View>
            <Text style={styles.mutedText}>
              Kết thúc: {formatDateTime(l.ngayKetThuc)}
            </Text>
            <Text style={styles.mutedText}>
              KS: {l.tenKhachSan || '—'} · Chỗ còn: {l.soChoConLai}/{l.soChoToiDa} · TT: {l.trangThai || '—'}
            </Text>
            {l.trangThai !== 'HOAN_THANH' && l.trangThai !== 'Hoàn thành' && (
              <TouchableOpacity
                style={[styles.actBtn, styles.actGreen, { alignSelf: 'flex-start', marginTop: 4 }]}
                onPress={() => handleMarkCompleted(l)}
                disabled={updateMut.isPending}
              >
                <Text style={styles.actGreenText}>Đánh dấu Hoàn thành</Text>
              </TouchableOpacity>
            )}
          </View>
        ))
      )}

      <ConfirmDialog
        visible={deleteId !== null}
        variant="danger"
        title="Xóa lịch khởi hành"
        message="Bạn có chắc muốn xóa lịch khởi hành này?"
        loading={delMut.isPending}
        onConfirm={() => deleteId !== null && delMut.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  searchRow: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 8 },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    fontSize: 13.5,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, marginBottom: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  chipActive: { backgroundColor: '#0f172a', borderColor: '#0f172a' },
  chipText: { fontSize: 12.5, fontWeight: '600', color: '#334155' },
  chipTextActive: { color: '#fff' },
  notice: { marginHorizontal: 12, marginBottom: 8, padding: 10, borderRadius: 8, borderWidth: 1 },
  noticeSuccess: { backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' },
  noticeSuccessText: { color: '#166534', fontSize: 13 },
  noticeError: { backgroundColor: '#fef2f2', borderColor: '#fecaca' },
  noticeErrorText: { color: '#991b1b', fontSize: 13 },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  mutedText: { fontSize: 12.5, color: '#64748b' },
  listContent: { padding: 12, gap: 10, paddingBottom: 24 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 12,
    gap: 8,
  },
  tourRow: { flexDirection: 'row', gap: 10 },
  thumb: { width: 82, height: 82, borderRadius: 8, backgroundColor: '#f1f5f9' },
  thumbEmpty: { justifyContent: 'center', alignItems: 'center' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  codeText: { fontSize: 12.5, fontWeight: '700', color: '#64748b' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  cardTitle: { fontSize: 14.5, fontWeight: '700', color: '#0f172a' },
  priceText: { fontSize: 14, fontWeight: '700', color: '#2563eb' },
  cardActions: { flexDirection: 'row', gap: 6 },
  actBtn: { flex: 1, height: 34, borderRadius: 8, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  actBlue: { backgroundColor: '#eff6ff', borderColor: '#bfdbfe' },
  actBlueText: { color: '#1d4ed8', fontWeight: '600', fontSize: 12 },
  actNeutral: { backgroundColor: '#f1f5f9', borderColor: '#cbd5e1' },
  actNeutralText: { color: '#334155', fontWeight: '600', fontSize: 12 },
  actGreen: { backgroundColor: '#ecfdf5', borderColor: '#a7f3d0' },
  actGreenText: { color: '#059669', fontWeight: '600', fontSize: 12 },
  actRed: { backgroundColor: '#fef2f2', borderColor: '#fecaca' },
  actRedText: { color: '#dc2626', fontWeight: '600', fontSize: 12 },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 14, paddingVertical: 10 },
  pageBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1' },
  modalScreen: { flex: 1, backgroundColor: '#f8fafc' },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#0f172a' },
  closeBtn: { padding: 6, borderRadius: 8, backgroundColor: '#f1f5f9' },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  tabBtn: { flex: 1, paddingVertical: 11, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabBtnActive: { borderBottomColor: '#2563eb' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  tabTextActive: { color: '#2563eb' },
  modalBody: { padding: 16, gap: 8, paddingBottom: 24 },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  footerBtn: { flex: 1, height: 44, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 13, fontWeight: '600', color: '#334155', marginTop: 4 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 14,
  },
  inputErr: { borderColor: '#dc2626' },
  errText: { fontSize: 12, color: '#dc2626' },
  subCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 12,
    gap: 8,
  },
  darkBtn: {
    height: 40,
    borderRadius: 8,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  comboBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    height: 42,
    paddingLeft: 12,
    paddingRight: 4,
  },
  comboInput: {
    flex: 1,
    fontSize: 14,
    color: '#0f172a',
    height: '100%',
  },
  comboIconBtn: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  comboDropdown: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    overflow: 'hidden',
  },
  comboList: {
    maxHeight: 200,
  },
  comboEmpty: {
    padding: 12,
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
  },
  comboItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  comboItemActive: {
    backgroundColor: '#eff6ff',
  },
  comboItemText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#1e293b',
  },
  comboItemTextActive: {
    color: '#1d4ed8',
  },
  comboItemSub: {
    fontSize: 11.5,
    color: '#64748b',
    marginTop: 2,
  },
});
