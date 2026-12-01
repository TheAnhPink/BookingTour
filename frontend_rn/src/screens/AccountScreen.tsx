import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { apiCapNhatHoSo, apiDoiMatKhau } from '../api/authApi';
import { formatDateOnly, parseAdminError } from '../utils/adminUtils';
import DatePickerField from '../components/common/DatePickerField';
import LichSuDonHangSection from '../components/LichSuDonHangSection';

export default function AccountScreen() {
  const navigation = useNavigation<any>();
  const { user, isAdmin, dangXuat, capNhatUserLocal } = useAuth();

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'orders'>('profile');

  // State modal chỉnh sửa hồ sơ
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    hoTen: '',
    soDienThoai: '',
    ngaySinh: '',
    cccdHoChieu: '',
  });
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});
  const [editGlobalError, setEditGlobalError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // State modal đổi mật khẩu
  const [passOpen, setPassOpen] = useState(false);
  const [passForm, setPassForm] = useState({ matKhauCu: '', matKhauMoi: '', xacNhan: '' });
  const [passErrors, setPassErrors] = useState<Record<string, string>>({});
  const [passGlobalError, setPassGlobalError] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const openEditProfile = () => {
    setEditForm({
      hoTen: user?.hoTen || '',
      soDienThoai: user?.soDienThoai || '',
      ngaySinh: user?.ngaySinh ? String(user.ngaySinh).slice(0, 10) : '',
      cccdHoChieu: user?.cccdHoChieu || '',
    });
    setEditErrors({});
    setEditGlobalError('');
    setEditOpen(true);
  };

  const handleSaveProfile = async () => {
    setEditErrors({});
    setEditGlobalError('');
    setSavingProfile(true);
    try {
      const res: any = await apiCapNhatHoSo({
        hoTen: editForm.hoTen.trim(),
        soDienThoai: editForm.soDienThoai.trim(),
        ngaySinh: editForm.ngaySinh.trim(),
        cccdHoChieu: editForm.cccdHoChieu.trim(),
      });
      capNhatUserLocal(res?.data ?? res);
      setEditOpen(false);
      showNotice('success', 'Đã cập nhật thông tin tài khoản thành công.');
    } catch (err) {
      const parsed = parseAdminError(err, 'Không thể cập nhật thông tin.');
      setEditErrors(parsed.fieldErrors);
      setEditGlobalError(parsed.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const openChangePass = () => {
    setPassForm({ matKhauCu: '', matKhauMoi: '', xacNhan: '' });
    setPassErrors({});
    setPassGlobalError('');
    setPassOpen(true);
  };

  const handleSavePass = async () => {
    setPassErrors({});
    setPassGlobalError('');
    if (passForm.matKhauMoi && passForm.matKhauMoi !== passForm.xacNhan) {
      setPassErrors({ xacNhan: 'Mật khẩu xác nhận không khớp' });
      return;
    }
    setSavingPass(true);
    try {
      await apiDoiMatKhau({
        matKhauCu: passForm.matKhauCu,
        matKhauMoi: passForm.matKhauMoi,
      });
      setPassOpen(false);
      showNotice('success', 'Đã đổi mật khẩu thành công.');
    } catch (err) {
      const parsed = parseAdminError(err, 'Không thể đổi mật khẩu.');
      setPassErrors(parsed.fieldErrors);
      setPassGlobalError(parsed.message);
    } finally {
      setSavingPass(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.centerBox}>
        <View style={styles.guestCard}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person-outline" size={38} color="#64748b" />
          </View>
          <Text style={styles.title}>Bạn chưa đăng nhập</Text>
          <Text style={styles.subtitle}>
            Đăng nhập để đặt tour, chỉnh sửa hồ sơ hoặc truy cập trang quản trị.
          </Text>

          <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.primaryBtnText}>Đăng nhập</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.outlineBtn} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.outlineBtnText}>Tạo tài khoản mới</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollCenter}>
      <View style={styles.innerWrap}>
        {notice && (
          <View style={[styles.notice, notice.type === 'error' ? styles.noticeError : styles.noticeSuccess]}>
            <Text style={notice.type === 'error' ? styles.noticeErrorText : styles.noticeSuccessText}>
              {notice.text}
            </Text>
          </View>
        )}

        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person" size={34} color="#2563eb" />
          </View>
          <Text style={styles.name}>{user.hoTen}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={[styles.roleBadge, isAdmin ? styles.roleAdmin : styles.roleCustomer]}>
            <Text style={[styles.roleText, isAdmin ? styles.roleAdminText : styles.roleCustomerText]}>
              {isAdmin ? 'Quản trị viên' : 'Khách hàng'}
            </Text>
          </View>
        </View>

        {isAdmin && (
          <TouchableOpacity
            style={styles.adminEntryBtn}
            onPress={() => navigation.navigate('AdminTabs')}
            activeOpacity={0.85}
          >
            <View style={styles.adminEntryLeft}>
              <Ionicons name="shield-checkmark-outline" size={22} color="#ffffff" />
              <View>
                <Text style={styles.adminEntryTitle}>Mở trang Quản trị (Admin)</Text>
                <Text style={styles.adminEntrySub}>Thống kê, Tour, Đơn hàng, Khuyến mãi, Tài khoản</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ffffff" />
          </TouchableOpacity>
        )}

        {/* Tab chuyen doi Ho so / Lich su don hang */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity
            style={[
              styles.secondaryActionBtn,
              activeTab === 'profile' && { backgroundColor: '#0f172a', borderColor: '#0f172a' },
            ]}
            onPress={() => setActiveTab('profile')}
          >
            <Ionicons
              name="person-outline"
              size={16}
              color={activeTab === 'profile' ? '#ffffff' : '#0f172a'}
            />
            <Text
              style={[
                styles.secondaryActionText,
                activeTab === 'profile' && { color: '#ffffff' },
              ]}
            >
              Thông tin cá nhân
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.secondaryActionBtn,
              activeTab === 'orders' && { backgroundColor: '#0f172a', borderColor: '#0f172a' },
            ]}
            onPress={() => setActiveTab('orders')}
          >
            <Ionicons
              name="receipt-outline"
              size={16}
              color={activeTab === 'orders' ? '#ffffff' : '#0f172a'}
            />
            <Text
              style={[
                styles.secondaryActionText,
                activeTab === 'orders' && { color: '#ffffff' },
              ]}
            >
              Lịch sử đơn hàng
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'orders' ? (
          <LichSuDonHangSection />
        ) : (
          <View style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Text style={styles.infoHeaderTitle}>Thông tin cá nhân</Text>
              <TouchableOpacity style={styles.editLinkBtn} onPress={openEditProfile}>
                <Ionicons name="create-outline" size={16} color="#2563eb" />
                <Text style={styles.editLinkText}>Chỉnh sửa</Text>
              </TouchableOpacity>
            </View>
            <InfoRow icon="person-outline" label="Họ và tên" value={user.hoTen || '—'} />
            <InfoRow icon="mail-outline" label="Email" value={user.email || '—'} />
            <InfoRow icon="call-outline" label="Số điện thoại" value={user.soDienThoai || '—'} />
            <InfoRow icon="card-outline" label="CCCD / Hộ chiếu" value={user.cccdHoChieu || '—'} />
            <InfoRow icon="calendar-outline" label="Ngày sinh" value={formatDateOnly(user.ngaySinh)} />
          </View>
        )}

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.secondaryActionBtn} onPress={openChangePass}>
            <Ionicons name="key-outline" size={17} color="#0f172a" />
            <Text style={styles.secondaryActionText}>Đổi mật khẩu</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutBtn} onPress={dangXuat}>
            <Ionicons name="log-out-outline" size={17} color="#dc2626" />
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal chỉnh sửa thông tin cá nhân */}
      <Modal visible={editOpen} animationType="slide" onRequestClose={() => setEditOpen(false)}>
        <View style={styles.modalScreen}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Chỉnh sửa thông tin</Text>
            <TouchableOpacity onPress={() => setEditOpen(false)} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#0f172a" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            {editGlobalError ? (
              <View style={[styles.notice, styles.noticeError]}>
                <Text style={styles.noticeErrorText}>{editGlobalError}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Email (không thể đổi)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: '#f1f5f9', color: '#64748b' }]}
              editable={false}
              value={user.email || ''}
            />

            <Text style={styles.label}>Họ và tên *</Text>
            <TextInput
              style={[styles.input, editErrors.hoTen && styles.inputErr]}
              value={editForm.hoTen}
              onChangeText={(v) => {
                setEditForm((p) => ({ ...p, hoTen: v }));
                setEditErrors((p) => ({ ...p, hoTen: '' }));
              }}
            />
            {editErrors.hoTen ? <Text style={styles.errText}>{editErrors.hoTen}</Text> : null}

            <Text style={styles.label}>Số điện thoại *</Text>
            <TextInput
              style={[styles.input, editErrors.soDienThoai && styles.inputErr]}
              keyboardType="phone-pad"
              value={editForm.soDienThoai}
              onChangeText={(v) => {
                setEditForm((p) => ({ ...p, soDienThoai: v }));
                setEditErrors((p) => ({ ...p, soDienThoai: '' }));
              }}
            />
            {editErrors.soDienThoai ? <Text style={styles.errText}>{editErrors.soDienThoai}</Text> : null}

            <Text style={styles.label}>Ngày sinh (từ 18 tuổi) *</Text>
            <DatePickerField
              value={editForm.ngaySinh}
              onChange={(v) => {
                setEditForm((p) => ({ ...p, ngaySinh: v }));
                setEditErrors((p) => ({ ...p, ngaySinh: '' }));
              }}
              placeholder="Chọn ngày sinh"
              hasError={Boolean(editErrors.ngaySinh)}
              maxYear={new Date().getFullYear()}
            />
            {editErrors.ngaySinh ? <Text style={styles.errText}>{editErrors.ngaySinh}</Text> : null}

            <Text style={styles.label}>CCCD / Hộ chiếu *</Text>
            <TextInput
              style={[styles.input, editErrors.cccdHoChieu && styles.inputErr]}
              value={editForm.cccdHoChieu}
              onChangeText={(v) => {
                setEditForm((p) => ({ ...p, cccdHoChieu: v }));
                setEditErrors((p) => ({ ...p, cccdHoChieu: '' }));
              }}
            />
            {editErrors.cccdHoChieu ? <Text style={styles.errText}>{editErrors.cccdHoChieu}</Text> : null}
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.footerCancel} onPress={() => setEditOpen(false)} disabled={savingProfile}>
              <Text style={styles.footerCancelText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.footerSave} onPress={handleSaveProfile} disabled={savingProfile}>
              {savingProfile ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.footerSaveText}>Lưu thay đổi</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal đổi mật khẩu */}
      <Modal visible={passOpen} animationType="slide" onRequestClose={() => setPassOpen(false)}>
        <View style={styles.modalScreen}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Đổi mật khẩu</Text>
            <TouchableOpacity onPress={() => setPassOpen(false)} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#0f172a" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            {passGlobalError ? (
              <View style={[styles.notice, styles.noticeError]}>
                <Text style={styles.noticeErrorText}>{passGlobalError}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Mật khẩu hiện tại *</Text>
            <TextInput
              style={[styles.input, passErrors.matKhauCu && styles.inputErr]}
              secureTextEntry
              value={passForm.matKhauCu}
              onChangeText={(v) => setPassForm((p) => ({ ...p, matKhauCu: v }))}
            />
            {passErrors.matKhauCu ? <Text style={styles.errText}>{passErrors.matKhauCu}</Text> : null}

            <Text style={styles.label}>Mật khẩu mới (tối thiểu 8 ký tự) *</Text>
            <TextInput
              style={[styles.input, passErrors.matKhauMoi && styles.inputErr]}
              placeholder="Tối thiểu 8 ký tự"
              secureTextEntry
              value={passForm.matKhauMoi}
              onChangeText={(v) => setPassForm((p) => ({ ...p, matKhauMoi: v }))}
            />
            {passErrors.matKhauMoi ? <Text style={styles.errText}>{passErrors.matKhauMoi}</Text> : null}

            <Text style={styles.label}>Xác nhận mật khẩu mới *</Text>
            <TextInput
              style={[styles.input, passErrors.xacNhan && styles.inputErr]}
              secureTextEntry
              value={passForm.xacNhan}
              onChangeText={(v) => setPassForm((p) => ({ ...p, xacNhan: v }))}
            />
            {passErrors.xacNhan ? <Text style={styles.errText}>{passErrors.xacNhan}</Text> : null}
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.footerCancel} onPress={() => setPassOpen(false)} disabled={savingPass}>
              <Text style={styles.footerCancelText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.footerSave} onPress={handleSavePass} disabled={savingPass}>
              {savingPass ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.footerSaveText}>Cập nhật mật khẩu</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoLeft}>
        <Ionicons name={icon} size={17} color="#64748b" />
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollCenter: { padding: 16, alignItems: 'center', paddingBottom: 32 },
  innerWrap: { width: '100%', maxWidth: 640, gap: 14 },
  centerBox: {
    flex: 1,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  guestCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 24,
    alignItems: 'center',
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 6 },
  subtitle: { fontSize: 13.5, color: '#64748b', textAlign: 'center', marginBottom: 20, lineHeight: 20 },
  primaryBtn: {
    width: '100%',
    height: 44,
    borderRadius: 8,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 14.5 },
  outlineBtn: {
    width: '100%',
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  outlineBtnText: { color: '#0f172a', fontWeight: '600', fontSize: 14.5 },
  notice: { padding: 10, borderRadius: 8, borderWidth: 1 },
  noticeSuccess: { backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' },
  noticeSuccessText: { color: '#166534', fontSize: 13 },
  noticeError: { backgroundColor: '#fef2f2', borderColor: '#fecaca' },
  noticeErrorText: { color: '#991b1b', fontSize: 13 },
  profileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 20,
    alignItems: 'center',
  },
  name: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  email: { fontSize: 13.5, color: '#64748b', marginTop: 2 },
  roleBadge: { marginTop: 10, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  roleAdmin: { backgroundColor: '#eff6ff' },
  roleCustomer: { backgroundColor: '#f1f5f9' },
  roleText: { fontSize: 12, fontWeight: '700' },
  roleAdminText: { color: '#2563eb' },
  roleCustomerText: { color: '#475569' },
  adminEntryBtn: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  adminEntryLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  adminEntryTitle: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  adminEntrySub: { color: '#cbd5e1', fontSize: 12, marginTop: 2 },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  infoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  infoHeaderTitle: { fontSize: 14.5, fontWeight: '700', color: '#0f172a' },
  editLinkBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  editLinkText: { fontSize: 13, fontWeight: '600', color: '#2563eb' },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  infoLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoLabel: { fontSize: 13.5, color: '#64748b' },
  infoValue: { fontSize: 13.5, fontWeight: '600', color: '#0f172a' },
  actionRow: { flexDirection: 'row', gap: 10 },
  secondaryActionBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  secondaryActionText: { color: '#0f172a', fontWeight: '600', fontSize: 14 },
  logoutBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  logoutText: { color: '#dc2626', fontWeight: '700', fontSize: 14 },
  modalScreen: { flex: 1, backgroundColor: '#f8fafc' },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#0f172a' },
  closeBtn: { padding: 6, borderRadius: 8, backgroundColor: '#f1f5f9' },
  modalBody: { padding: 16, gap: 8, maxWidth: 520, width: '100%', alignSelf: 'center' },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  footerCancel: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerCancelText: { color: '#334155', fontWeight: '600', fontSize: 14 },
  footerSave: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerSaveText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
  label: { fontSize: 13, fontWeight: '600', color: '#334155', marginTop: 6 },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 14,
    color: '#0f172a',
  },
  inputErr: { borderColor: '#dc2626' },
  errText: { fontSize: 12, color: '#dc2626' },
});
