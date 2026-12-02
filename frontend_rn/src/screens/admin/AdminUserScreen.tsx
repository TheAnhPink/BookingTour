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
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { adminUserApi } from '../../api/admin/adminUserApi';
import { useAuth } from '../../contexts/AuthContext';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import DatePickerField from '../../components/common/DatePickerField';
import { formatDateOnly, parseAdminError } from '../../utils/adminUtils';

const EMPTY_FORM = {
  hoTen: '',
  email: '',
  matKhau: '',
  soDienThoai: '',
  ngaySinh: '',
  cccdHoChieu: '',
  vaiTro: 'KHACH_HANG',
};

const FILTERS = [
  { key: 'ALL', label: 'Tất cả', vaiTro: '', trangThai: '' },
  { key: 'KHACH_HANG', label: 'Khách hàng', vaiTro: 'KHACH_HANG', trangThai: '' },
  { key: 'QUAN_TRI_VIEN', label: 'Quản trị viên', vaiTro: 'QUAN_TRI_VIEN', trangThai: '' },
  { key: 'ACTIVE', label: 'Hoạt động', vaiTro: '', trangThai: 'true' },
  { key: 'LOCKED', label: 'Bị khóa', vaiTro: '', trangThai: 'false' },
];

export default function AdminUserScreen() {
  const queryClient = useQueryClient();
  const { user: currentAdmin } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const [tuKhoa, setTuKhoa] = useState('');
  const [filterKey, setFilterKey] = useState('ALL');
  const [page, setPage] = useState(0);

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState('');
  const [confirmState, setConfirmState] = useState<{ type: 'toggle' | 'delete'; item: any } | null>(null);

  const activeFilter = FILTERS.find((f) => f.key === filterKey) || FILTERS[0];

  const { data, isLoading, isRefetching, isError, error, refetch } = useQuery({
    queryKey: ['rnAdminUsers', { tuKhoa, vaiTro: activeFilter.vaiTro, trangThai: activeFilter.trangThai, page }],
    queryFn: () =>
      adminUserApi.getUsers({
        tuKhoa,
        vaiTro: activeFilter.vaiTro,
        trangThai: activeFilter.trangThai,
        trang: page,
        size: 10,
      }),
    placeholderData: keepPreviousData,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['rnAdminUsers'] });
    queryClient.invalidateQueries({ queryKey: ['rnAdminDashboard'] });
  };

  const createMut = useMutation({
    mutationFn: (payload: any) => adminUserApi.createUser(payload),
    onSuccess: invalidateAll,
  });
  const updateMut = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: any }) => adminUserApi.updateUser(id, payload),
    onSuccess: invalidateAll,
  });
  const toggleMut = useMutation({
    mutationFn: (id: number) => adminUserApi.toggleStatus(id),
    onSuccess: invalidateAll,
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => adminUserApi.deleteUser(id),
    onSuccess: invalidateAll,
  });

  const users = data?.content || [];
  const totalPages = data?.totalPages || 0;
  const isSaving = createMut.isPending || updateMut.isPending;

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const openCreate = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setGeneralError('');
    setModalOpen(true);
  };

  const openEdit = (u: any) => {
    setEditingUser(u);
    setForm({
      hoTen: u.hoTen || '',
      email: u.email || '',
      matKhau: '',
      soDienThoai: u.soDienThoai || '',
      ngaySinh: u.ngaySinh ? String(u.ngaySinh).slice(0, 10) : '',
      cccdHoChieu: u.cccdHoChieu || '',
      vaiTro: u.vaiTro || 'KHACH_HANG',
    });
    setFieldErrors({});
    setGeneralError('');
    setModalOpen(true);
  };

  const handleField = (name: keyof typeof EMPTY_FORM, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSave = async () => {
    setGeneralError('');
    setFieldErrors({});
    try {
      if (editingUser) {
        const payload: any = {
          hoTen: form.hoTen.trim(),
          soDienThoai: form.soDienThoai.trim(),
          ngaySinh: form.ngaySinh.trim() || null,
          cccdHoChieu: form.cccdHoChieu.trim(),
          vaiTro: form.vaiTro,
        };
        if (form.matKhau.trim()) payload.matKhauMoi = form.matKhau.trim();
        await updateMut.mutateAsync({ id: editingUser.maNguoiDung, payload });
        showNotice('success', `Đã cập nhật tài khoản #${editingUser.maNguoiDung}.`);
      } else {
        await createMut.mutateAsync({
          hoTen: form.hoTen.trim(),
          email: form.email.trim(),
          matKhau: form.matKhau,
          soDienThoai: form.soDienThoai.trim(),
          ngaySinh: form.ngaySinh.trim() || null,
          cccdHoChieu: form.cccdHoChieu.trim(),
          vaiTro: form.vaiTro,
        });
        showNotice('success', 'Đã thêm tài khoản mới thành công.');
      }
      setModalOpen(false);
    } catch (err) {
      const parsed = parseAdminError(err, 'Không thể lưu tài khoản.');
      setFieldErrors(parsed.fieldErrors);
      setGeneralError(parsed.message);
    }
  };

  const handleConfirm = async () => {
    if (!confirmState) return;
    try {
      if (confirmState.type === 'toggle') {
        const res = await toggleMut.mutateAsync(confirmState.item.maNguoiDung);
        showNotice('success', res.trangThai ? 'Đã mở khóa tài khoản.' : 'Đã khóa tài khoản.');
      } else {
        await deleteMut.mutateAsync(confirmState.item.maNguoiDung);
        showNotice('success', 'Đã xóa tài khoản.');
      }
      setConfirmState(null);
    } catch (err) {
      showNotice('error', parseAdminError(err, 'Thao tác thất bại.').message);
      setConfirmState(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm theo tên, email hoặc SĐT..."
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

      <View style={styles.filterBarWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={styles.filterContent}>
          {FILTERS.map((f) => {
            const active = filterKey === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  setFilterKey(f.key);
                  setPage(0);
                }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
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
            {parseAdminError(error, 'Không thể tải danh sách tài khoản.').message}
          </Text>
        </View>
      )}

      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => String(item.maNguoiDung)}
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
              <Text style={styles.mutedText}>Không tìm thấy tài khoản nào.</Text>
            </View>
          }
          renderItem={({ item: u }) => {
            const isSelf = currentAdmin?.maNguoiDung === u.maNguoiDung;
            return (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.codeText}>
                    #{u.maNguoiDung} {isSelf ? '(Bạn)' : ''}
                  </Text>
                  <View style={styles.badgeRow}>
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: u.vaiTro === 'QUAN_TRI_VIEN' ? '#f3e8ff' : '#f1f5f9' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          { color: u.vaiTro === 'QUAN_TRI_VIEN' ? '#7c3aed' : '#475569' },
                        ]}
                      >
                        {u.tenVaiTro}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: u.trangThai ? '#dcfce7' : '#fee2e2' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          { color: u.trangThai ? '#166534' : '#991b1b' },
                        ]}
                      >
                        {u.tenTrangThai}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.cardTitle}>{u.hoTen}</Text>
                <Text style={styles.metaText}>{u.email} · {u.soDienThoai}</Text>
                <Text style={styles.mutedText}>
                  Tạo ngày: {formatDateOnly(u.ngayTao)} · Đơn hàng: {u.soDonHang ?? 0}
                </Text>

                <View style={styles.cardActions}>
                  <TouchableOpacity style={[styles.actBtn, styles.actBlue]} onPress={() => openEdit(u)}>
                    <Text style={styles.actBlueText}>Sửa</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.actBtn,
                      u.trangThai ? styles.actNeutral : styles.actGreen,
                      isSelf && { opacity: 0.45 },
                    ]}
                    disabled={isSelf}
                    onPress={() => setConfirmState({ type: 'toggle', item: u })}
                  >
                    <Text style={u.trangThai ? styles.actNeutralText : styles.actGreenText}>
                      {u.trangThai ? 'Khóa' : 'Mở khóa'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actBtn, styles.actRed, isSelf && { opacity: 0.45 }]}
                    disabled={isSelf}
                    onPress={() => setConfirmState({ type: 'delete', item: u })}
                  >
                    <Text style={styles.actRedText}>Xóa</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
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

      {/* Modal thêm / sửa tài khoản */}
      <Modal visible={modalOpen} animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalScreen}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingUser ? `Cập nhật tài khoản #${editingUser.maNguoiDung}` : 'Thêm tài khoản mới'}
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

            <Text style={styles.label}>Họ và tên *</Text>
            <TextInput
              style={[styles.input, fieldErrors.hoTen && styles.inputErr]}
              placeholder="Nguyễn Văn A"
              value={form.hoTen}
              onChangeText={(v) => handleField('hoTen', v)}
            />
            {fieldErrors.hoTen ? <Text style={styles.errText}>{fieldErrors.hoTen}</Text> : null}

            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={[
                styles.input,
                editingUser && { backgroundColor: '#f1f5f9', color: '#64748b' },
                fieldErrors.email && styles.inputErr,
              ]}
              editable={!editingUser}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="example@email.com"
              value={form.email}
              onChangeText={(v) => handleField('email', v)}
            />
            {fieldErrors.email ? <Text style={styles.errText}>{fieldErrors.email}</Text> : null}

            <Text style={styles.label}>
              {editingUser ? 'Mật khẩu mới (để trống nếu giữ nguyên)' : 'Mật khẩu (tối thiểu 8 ký tự) *'}
            </Text>
            <TextInput
              style={[styles.input, (fieldErrors.matKhau || fieldErrors.matKhauMoi) && styles.inputErr]}
              secureTextEntry
              placeholder="Tối thiểu 8 ký tự"
              value={form.matKhau}
              onChangeText={(v) => handleField('matKhau', v)}
            />
            {fieldErrors.matKhau || fieldErrors.matKhauMoi ? (
              <Text style={styles.errText}>{fieldErrors.matKhau || fieldErrors.matKhauMoi}</Text>
            ) : null}

            <Text style={styles.label}>Số điện thoại *</Text>
            <TextInput
              style={[styles.input, fieldErrors.soDienThoai && styles.inputErr]}
              keyboardType="phone-pad"
              placeholder="0901234567"
              value={form.soDienThoai}
              onChangeText={(v) => handleField('soDienThoai', v)}
            />
            {fieldErrors.soDienThoai ? <Text style={styles.errText}>{fieldErrors.soDienThoai}</Text> : null}

            <Text style={styles.label}>Ngày sinh (từ 18 tuổi) *</Text>
            <DatePickerField
              value={form.ngaySinh}
              onChange={(v) => handleField('ngaySinh', v)}
              placeholder="Chọn ngày sinh"
              hasError={Boolean(fieldErrors.ngaySinh)}
              maxYear={new Date().getFullYear()}
            />
            {fieldErrors.ngaySinh ? <Text style={styles.errText}>{fieldErrors.ngaySinh}</Text> : null}

            <Text style={styles.label}>CCCD / Hộ chiếu *</Text>
            <TextInput
              style={[styles.input, fieldErrors.cccdHoChieu && styles.inputErr]}
              placeholder="12 số CCCD hoặc hộ chiếu"
              value={form.cccdHoChieu}
              onChangeText={(v) => handleField('cccdHoChieu', v)}
            />
            {fieldErrors.cccdHoChieu ? <Text style={styles.errText}>{fieldErrors.cccdHoChieu}</Text> : null}

            <Text style={styles.label}>Vai trò *</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
              {[
                { key: 'KHACH_HANG', label: 'Khách hàng' },
                { key: 'QUAN_TRI_VIEN', label: 'Quản trị viên' },
              ].map((opt) => {
                const active = form.vaiTro === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => handleField('vaiTro', opt.key)}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={[styles.footerBtn, styles.actNeutral]} onPress={() => setModalOpen(false)} disabled={isSaving}>
              <Text style={styles.actNeutralText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.footerBtn, { backgroundColor: '#0f172a' }]} onPress={handleSave} disabled={isSaving}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>{isSaving ? 'Đang lưu...' : 'Lưu'}</Text>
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
            ? 'Xác nhận xóa tài khoản'
            : confirmState?.item?.trangThai
            ? 'Khóa tài khoản'
            : 'Mở khóa tài khoản'
        }
        message={
          confirmState?.type === 'delete'
            ? `Bạn có chắc muốn xóa tài khoản "${confirmState?.item?.hoTen}"?`
            : confirmState?.item?.trangThai
            ? `Khóa tài khoản "${confirmState?.item?.hoTen}"? Người dùng sẽ không thể đăng nhập.`
            : `Mở khóa tài khoản "${confirmState?.item?.hoTen}"?`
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
  filterBarWrap: { flexShrink: 0, marginBottom: 8 },
  filterBar: { flexGrow: 0, flexShrink: 0 },
  filterContent: { paddingHorizontal: 12, paddingVertical: 2, gap: 8, alignItems: 'center' },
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
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  codeText: { fontSize: 13.5, fontWeight: '700', color: '#64748b' },
  badgeRow: { flexDirection: 'row', gap: 6 },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 11.5, fontWeight: '700' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  metaText: { fontSize: 13, color: '#475569' },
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
});
