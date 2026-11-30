import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  ScrollView,
  Switch,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { adminPromotionApi } from '../../api/admin/adminPromotionApi';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import DatePickerField from '../../components/common/DatePickerField';
import { formatCurrency, formatDateOnly, parseAdminError } from '../../utils/adminUtils';

const EMPTY_FORM = {
  tenChuongTrinh: '',
  moTa: '',
  loaiGiamGia: 'PHAN_TRAM',
  giaTriGiam: '',
  giamToiDa: '',
  ngayBatDau: '',
  ngayKetThuc: '',
  soLuongToiDa: '',
  trangThai: true,
};

const toInputDate = (val: any) => (val ? String(val).slice(0, 10) : '');

const toIsoDateTime = (val: string, endOfDay = false) => {
  const trimmed = (val || '').trim();
  if (!trimmed) return null;
  if (trimmed.includes('T')) return trimmed.length === 16 ? `${trimmed}:00` : trimmed;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed}T${endOfDay ? '23:59:59' : '00:00:00'}`;
  }
  return trimmed;
};

const toNumOrNull = (val: string) => {
  if (!val || !val.trim()) return null;
  const n = Number(val);
  return Number.isNaN(n) ? null : n;
};

export default function AdminPromotionScreen() {
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState('');
  const [tuKhoa, setTuKhoa] = useState('');
  const [trangThaiFilter, setTrangThaiFilter] = useState('');
  const [page, setPage] = useState(0);

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState('');
  const [confirmState, setConfirmState] = useState<{ type: 'toggle' | 'delete'; item: any } | null>(null);

  const { data, isLoading, isRefetching, isError, error, refetch } = useQuery({
    queryKey: ['rnAdminPromotions', { tuKhoa, trangThaiFilter, page }],
    queryFn: () =>
      adminPromotionApi.getPromotions({
        tuKhoa,
        trangThai: trangThaiFilter,
        trang: page,
        size: 10,
      }),
    placeholderData: keepPreviousData,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['rnAdminPromotions'] });
    queryClient.invalidateQueries({ queryKey: ['rnAdminDashboard'] });
  };

  const createMut = useMutation({
    mutationFn: (payload: any) => adminPromotionApi.createPromotion(payload),
    onSuccess: invalidateAll,
  });
  const updateMut = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: any }) =>
      adminPromotionApi.updatePromotion(id, payload),
    onSuccess: invalidateAll,
  });
  const toggleMut = useMutation({
    mutationFn: (id: number) => adminPromotionApi.toggleStatus(id),
    onSuccess: invalidateAll,
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => adminPromotionApi.deletePromotion(id),
    onSuccess: invalidateAll,
  });

  const promotions = data?.content || [];
  const totalPages = data?.totalPages || 0;
  const isSaving = createMut.isPending || updateMut.isPending;

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const openCreate = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setGeneralError('');
    setModalOpen(true);
  };

  const openEdit = (km: any) => {
    setEditingItem(km);
    setForm({
      tenChuongTrinh: km.tenChuongTrinh || '',
      moTa: km.moTa || '',
      loaiGiamGia: km.loaiGiamGia || 'PHAN_TRAM',
      giaTriGiam: km.giaTriGiam != null ? String(km.giaTriGiam) : '',
      giamToiDa: km.giamToiDa != null ? String(km.giamToiDa) : '',
      ngayBatDau: toInputDate(km.ngayBatDau),
      ngayKetThuc: toInputDate(km.ngayKetThuc),
      soLuongToiDa: km.soLuongToiDa != null ? String(km.soLuongToiDa) : '',
      trangThai: Boolean(km.trangThai),
    });
    setFieldErrors({});
    setGeneralError('');
    setModalOpen(true);
  };

  const handleField = (name: keyof typeof EMPTY_FORM, value: any) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSave = async () => {
    setGeneralError('');
    setFieldErrors({});
    const payload = {
      tenChuongTrinh: form.tenChuongTrinh.trim(),
      moTa: form.moTa.trim(),
      loaiGiamGia: form.loaiGiamGia,
      giaTriGiam: toNumOrNull(form.giaTriGiam),
      giamToiDa: form.loaiGiamGia === 'PHAN_TRAM' ? toNumOrNull(form.giamToiDa) : null,
      ngayBatDau: toIsoDateTime(form.ngayBatDau, false),
      ngayKetThuc: toIsoDateTime(form.ngayKetThuc, true),
      soLuongToiDa: toNumOrNull(form.soLuongToiDa),
      trangThai: Boolean(form.trangThai),
    };

    try {
      if (editingItem) {
        await updateMut.mutateAsync({ id: editingItem.maKhuyenMai, payload });
        showNotice('success', `Đã cập nhật khuyến mãi #${editingItem.maKhuyenMai}.`);
      } else {
        await createMut.mutateAsync(payload);
        showNotice('success', 'Đã thêm chương trình khuyến mãi mới.');
      }
      setModalOpen(false);
    } catch (err) {
      const parsed = parseAdminError(err, 'Không thể lưu khuyến mãi.');
      setFieldErrors(parsed.fieldErrors);
      setGeneralError(parsed.message);
    }
  };

  const handleConfirm = async () => {
    if (!confirmState) return;
    try {
      if (confirmState.type === 'toggle') {
        const res = await toggleMut.mutateAsync(confirmState.item.maKhuyenMai);
        showNotice('success', res.trangThai ? 'Đã bật khuyến mãi.' : 'Đã tạm tắt khuyến mãi.');
      } else {
        await deleteMut.mutateAsync(confirmState.item.maKhuyenMai);
        showNotice('success', 'Đã xóa khuyến mãi.');
      }
      setConfirmState(null);
    } catch (err) {
      showNotice('error', parseAdminError(err, 'Thao tác thất bại.').message);
      setConfirmState(null);
    }
  };

  return (
    <View style={styles.container}>
      {/* Thanh tìm kiếm + nút thêm */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm theo tên hoặc mô tả khuyến mãi..."
          value={searchInput}
          onChangeText={setSearchInput}
          onSubmitEditing={() => {
            setTuKhoa(searchInput.trim());
            setPage(0);
          }}
        />
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => {
            setTuKhoa(searchInput.trim());
            setPage(0);
          }}
        >
          <Ionicons name="search" size={18} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: '#2563eb' }]} onPress={openCreate}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Bộ lọc trạng thái */}
      <View style={styles.filterRow}>
        {[
          { key: '', label: 'Tất cả' },
          { key: 'true', label: 'Đang bật' },
          { key: 'false', label: 'Đã tắt' },
        ].map((f) => {
          const active = trangThaiFilter === f.key;
          return (
            <TouchableOpacity
              key={f.key || 'ALL'}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => {
                setTrangThaiFilter(f.key);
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
            {parseAdminError(error, 'Không thể tải danh sách khuyến mãi.').message}
          </Text>
        </View>
      )}

      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
          data={promotions}
          keyExtractor={(item) => String(item.maKhuyenMai)}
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
              <Text style={styles.mutedText}>Chưa có chương trình khuyến mãi nào.</Text>
            </View>
          }
          renderItem={({ item: km }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.codeText}>#{km.maKhuyenMai}</Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: km.trangThai ? '#dcfce7' : '#fee2e2' },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      { color: km.trangThai ? '#166534' : '#991b1b' },
                    ]}
                  >
                    {km.trangThai ? 'Đang bật' : 'Đã tắt'}
                  </Text>
                </View>
              </View>

              <Text style={styles.cardTitle}>{km.tenChuongTrinh}</Text>
              <Text style={styles.discountText}>
                {km.loaiGiamGia === 'PHAN_TRAM'
                  ? `Giảm ${Number(km.giaTriGiam)}%${km.giamToiDa ? ` (tối đa ${formatCurrency(km.giamToiDa)})` : ''}`
                  : `Giảm ${formatCurrency(km.giaTriGiam)}`}
              </Text>
              <Text style={styles.metaText}>
                Hiệu lực: {formatDateOnly(km.ngayBatDau)} → {formatDateOnly(km.ngayKetThuc)}
              </Text>
              <Text style={styles.metaText}>
                Đã dùng: {km.soLuongDaDung} / {km.soLuongToiDa} lượt
              </Text>

              <View style={styles.cardActions}>
                <TouchableOpacity style={[styles.actBtn, styles.actBlue]} onPress={() => openEdit(km)}>
                  <Text style={styles.actBlueText}>Sửa</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actBtn, km.trangThai ? styles.actNeutral : styles.actGreen]}
                  onPress={() => setConfirmState({ type: 'toggle', item: km })}
                >
                  <Text style={km.trangThai ? styles.actNeutralText : styles.actGreenText}>
                    {km.trangThai ? 'Tắt' : 'Bật'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actBtn, styles.actRed]}
                  onPress={() => setConfirmState({ type: 'delete', item: km })}
                >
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

      {/* Modal thêm / sửa khuyến mãi */}
      <Modal visible={modalOpen} animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalScreen}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingItem ? `Cập nhật khuyến mãi #${editingItem.maKhuyenMai}` : 'Thêm khuyến mãi mới'}
            </Text>
            <TouchableOpacity onPress={() => setModalOpen(false)} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#0f172a" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            {generalError ? (
              <View style={[styles.notice, styles.noticeError, { marginHorizontal: 0 }]}>
                <Text style={styles.noticeErrorText}>{generalError}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Tên chương trình *</Text>
            <TextInput
              style={[styles.input, fieldErrors.tenChuongTrinh && styles.inputErr]}
              placeholder="VD: Ưu đãi du lịch hè 2026"
              value={form.tenChuongTrinh}
              onChangeText={(v) => handleField('tenChuongTrinh', v)}
            />
            {fieldErrors.tenChuongTrinh ? <Text style={styles.errText}>{fieldErrors.tenChuongTrinh}</Text> : null}

            <Text style={styles.label}>Loại giảm giá *</Text>
            <View style={styles.filterRow}>
              {[
                { key: 'PHAN_TRAM', label: 'Phần trăm (%)' },
                { key: 'SO_TIEN_CO_DINH', label: 'Số tiền cố định' },
              ].map((opt) => {
                const active = form.loaiGiamGia === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => handleField('loaiGiamGia', opt.key)}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>
              {form.loaiGiamGia === 'PHAN_TRAM' ? 'Giá trị giảm (%) *' : 'Số tiền giảm (VNĐ) *'}
            </Text>
            <TextInput
              style={[styles.input, fieldErrors.giaTriGiam && styles.inputErr]}
              keyboardType="numeric"
              placeholder={form.loaiGiamGia === 'PHAN_TRAM' ? 'VD: 15' : 'VD: 500000'}
              value={form.giaTriGiam}
              onChangeText={(v) => handleField('giaTriGiam', v)}
            />
            {fieldErrors.giaTriGiam ? <Text style={styles.errText}>{fieldErrors.giaTriGiam}</Text> : null}

            {form.loaiGiamGia === 'PHAN_TRAM' && (
              <>
                <Text style={styles.label}>Giảm tối đa (VNĐ)</Text>
                <TextInput
                  style={[styles.input, fieldErrors.giamToiDa && styles.inputErr]}
                  keyboardType="numeric"
                  placeholder="VD: 1000000 (có thể để trống)"
                  value={form.giamToiDa}
                  onChangeText={(v) => handleField('giamToiDa', v)}
                />
                {fieldErrors.giamToiDa ? <Text style={styles.errText}>{fieldErrors.giamToiDa}</Text> : null}
              </>
            )}

            <Text style={styles.label}>Số lượng tối đa *</Text>
            <TextInput
              style={[styles.input, fieldErrors.soLuongToiDa && styles.inputErr]}
              keyboardType="numeric"
              placeholder="VD: 100"
              value={form.soLuongToiDa}
              onChangeText={(v) => handleField('soLuongToiDa', v)}
            />
            {fieldErrors.soLuongToiDa ? <Text style={styles.errText}>{fieldErrors.soLuongToiDa}</Text> : null}

            <Text style={styles.label}>Ngày bắt đầu *</Text>
            <DatePickerField
              value={form.ngayBatDau}
              onChange={(v) => handleField('ngayBatDau', v)}
              placeholder="Chọn ngày bắt đầu"
              hasError={Boolean(fieldErrors.ngayBatDau)}
              minYear={2024}
              maxYear={new Date().getFullYear() + 5}
            />
            {fieldErrors.ngayBatDau ? <Text style={styles.errText}>{fieldErrors.ngayBatDau}</Text> : null}

            <Text style={styles.label}>Ngày kết thúc *</Text>
            <DatePickerField
              value={form.ngayKetThuc}
              onChange={(v) => handleField('ngayKetThuc', v)}
              placeholder="Chọn ngày kết thúc"
              hasError={Boolean(fieldErrors.ngayKetThuc)}
              minYear={2024}
              maxYear={new Date().getFullYear() + 5}
            />
            {fieldErrors.ngayKetThuc ? <Text style={styles.errText}>{fieldErrors.ngayKetThuc}</Text> : null}

            <Text style={styles.label}>Mô tả</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              multiline
              placeholder="Nhập nội dung chương trình..."
              value={form.moTa}
              onChangeText={(v) => handleField('moTa', v)}
            />

            <View style={styles.switchRow}>
              <Text style={styles.label}>Kích hoạt áp dụng ngay</Text>
              <Switch value={form.trangThai} onValueChange={(v) => handleField('trangThai', v)} />
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={[styles.footerBtn, styles.actNeutral]}
              onPress={() => setModalOpen(false)}
              disabled={isSaving}
            >
              <Text style={styles.actNeutralText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.footerBtn, { backgroundColor: '#0f172a' }]}
              onPress={handleSave}
              disabled={isSaving}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>
                {isSaving ? 'Đang lưu...' : 'Lưu'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={Boolean(confirmState)}
        variant={
          confirmState?.type === 'delete'
            ? 'danger'
            : confirmState?.item?.trangThai
            ? 'warning'
            : 'success'
        }
        title={
          confirmState?.type === 'delete'
            ? 'Xóa khuyến mãi'
            : confirmState?.item?.trangThai
            ? 'Tạm tắt khuyến mãi'
            : 'Bật lại khuyến mãi'
        }
        message={
          confirmState?.type === 'delete'
            ? `Bạn có chắc muốn xóa "${confirmState?.item?.tenChuongTrinh}"?`
            : confirmState?.item?.trangThai
            ? `Tạm tắt chương trình "${confirmState?.item?.tenChuongTrinh}"?`
            : `Bật lại chương trình "${confirmState?.item?.tenChuongTrinh}"?`
        }
        confirmText={confirmState?.type === 'delete' ? 'Xóa' : 'Xác nhận'}
        loading={toggleMut.isPending || deleteMut.isPending}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </View>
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
    padding: 14,
    gap: 5,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  codeText: { fontSize: 13.5, fontWeight: '700', color: '#64748b' },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 11.5, fontWeight: '700' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  discountText: { fontSize: 14, fontWeight: '700', color: '#2563eb' },
  metaText: { fontSize: 12.5, color: '#475569' },
  cardActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actBtn: { flex: 1, height: 36, borderRadius: 8, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  actBlue: { backgroundColor: '#eff6ff', borderColor: '#bfdbfe' },
  actBlueText: { color: '#1d4ed8', fontWeight: '600', fontSize: 13 },
  actNeutral: { backgroundColor: '#f1f5f9', borderColor: '#cbd5e1' },
  actNeutralText: { color: '#334155', fontWeight: '600', fontSize: 13 },
  actGreen: { backgroundColor: '#ecfdf5', borderColor: '#a7f3d0' },
  actGreenText: { color: '#059669', fontWeight: '600', fontSize: 13 },
  actRed: { backgroundColor: '#fef2f2', borderColor: '#fecaca' },
  actRedText: { color: '#dc2626', fontWeight: '600', fontSize: 13 },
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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
});
