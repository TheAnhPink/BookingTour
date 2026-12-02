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
  Image,
  Switch,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { adminOrderApi } from '../../api/admin/adminOrderApi';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { formatCurrency, formatDateOnly, formatDateTime, parseAdminError } from '../../utils/adminUtils';

const BANKS = ['VCB', 'MB', 'TCB', 'BIDV', 'ICB', 'ACB', 'TPB', 'VPB', 'STB', 'AGRIBANK'];

const FILTER_TABS = [
  { key: 'ALL', label: 'Tất cả', trangThai: '', daHoanTien: '' },
  { key: 'CHO_XU_LY', label: 'Chờ xử lý', trangThai: 'CHO_XU_LY', daHoanTien: '' },
  { key: 'DA_XAC_NHAN', label: 'Đã xác nhận', trangThai: 'DA_XAC_NHAN', daHoanTien: '' },
  { key: 'DA_HUY', label: 'Đã hủy', trangThai: 'DA_HUY', daHoanTien: '' },
  { key: 'CHO_HOAN', label: 'Chờ hoàn tiền', trangThai: '', daHoanTien: 'false' },
];

export default function AdminOrderScreen() {
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState('');
  const [tuKhoa, setTuKhoa] = useState('');
  const [filterKey, setFilterKey] = useState('ALL');
  const [page, setPage] = useState(0);

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [detailOrderId, setDetailOrderId] = useState<number | null>(null);
  const [cancelOrderId, setCancelOrderId] = useState<number | null>(null);
  const [confirmRefundTarget, setConfirmRefundTarget] = useState<any>(null);

  const activeFilter = FILTER_TABS.find((t) => t.key === filterKey) || FILTER_TABS[0];

  const { data, isLoading, isRefetching, isError, error, refetch } = useQuery({
    queryKey: ['rnAdminOrders', { tuKhoa, trangThai: activeFilter.trangThai, daHoanTien: activeFilter.daHoanTien, page }],
    queryFn: () =>
      adminOrderApi.getOrders({
        tuKhoa,
        trangThai: activeFilter.trangThai,
        daHoanTien: activeFilter.daHoanTien,
        trang: page,
        size: 10,
      }),
    placeholderData: keepPreviousData,
  });

  const confirmRefundMut = useMutation({
    mutationFn: (maDonHang: number) => adminOrderApi.confirmRefund(maDonHang),
    onSuccess: (_, maDonHang) => {
      queryClient.invalidateQueries({ queryKey: ['rnAdminOrders'] });
      queryClient.invalidateQueries({ queryKey: ['rnAdminOrderDetail', maDonHang] });
      queryClient.invalidateQueries({ queryKey: ['rnAdminDashboard'] });
    },
  });

  const orders = data?.content || [];
  const totalPages = data?.totalPages || 0;

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const handleConfirmRefund = async () => {
    if (!confirmRefundTarget) return;
    try {
      await confirmRefundMut.mutateAsync(confirmRefundTarget.maDonHang);
      showNotice('success', `Đã xác nhận hoàn tiền cho đơn #${confirmRefundTarget.maDonHang}.`);
      setConfirmRefundTarget(null);
    } catch (err) {
      showNotice('error', parseAdminError(err, 'Không thể xác nhận hoàn tiền.').message);
      setConfirmRefundTarget(null);
    }
  };

  const renderBadgeStyle = (trangThai: string) => {
    if (trangThai === 'DA_XAC_NHAN') return { bg: '#dcfce7', color: '#166534' };
    if (trangThai === 'DA_HUY') return { bg: '#fee2e2', color: '#991b1b' };
    return { bg: '#fef3c7', color: '#92400e' };
  };

  return (
    <View style={styles.container}>
      {/* Thanh tìm kiếm */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm mã đơn, tên KH, SĐT, email hoặc tour..."
          value={searchInput}
          onChangeText={setSearchInput}
          onSubmitEditing={() => {
            setTuKhoa(searchInput.trim());
            setPage(0);
          }}
          returnKeyType="search"
        />
        <TouchableOpacity
          style={styles.searchBtn}
          onPress={() => {
            setTuKhoa(searchInput.trim());
            setPage(0);
          }}
        >
          <Ionicons name="search" size={18} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Bộ lọc trạng thái */}
      <View style={styles.filterBarWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={styles.filterContent}>
          {FILTER_TABS.map((tab) => {
            const active = tab.key === filterKey;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  setFilterKey(tab.key);
                  setPage(0);
                }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{tab.label}</Text>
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
            {parseAdminError(error, 'Không thể tải danh sách đơn hàng.').message}
          </Text>
        </View>
      )}

      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => String(item.maDonHang)}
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
              <Text style={styles.mutedText}>Không có đơn đặt tour nào phù hợp.</Text>
            </View>
          }
          renderItem={({ item: o }) => {
            const stStyle = renderBadgeStyle(o.trangThai);
            return (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.orderCode}>#{o.maDonHang}</Text>
                  <View style={styles.badgeRow}>
                    <View style={[styles.badge, { backgroundColor: stStyle.bg }]}>
                      <Text style={[styles.badgeText, { color: stStyle.color }]}>{o.tenTrangThai}</Text>
                    </View>
                    {o.trangThai === 'DA_HUY' && Number(o.soTienHoan || 0) > 0 && (
                      <View
                        style={[
                          styles.badge,
                          { backgroundColor: o.daHoanTien ? '#dcfce7' : '#fef3c7' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.badgeText,
                            { color: o.daHoanTien ? '#166534' : '#92400e' },
                          ]}
                        >
                          {o.daHoanTien ? 'Đã hoàn tiền' : 'Chờ hoàn tiền'}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <Text style={styles.tourName} numberOfLines={2}>
                  {o.tenTour || '—'}
                </Text>
                <Text style={styles.metaText}>
                  KH: {o.tenKhachHang || '—'} ({o.soDienThoaiKhachHang || o.emailKhachHang || '—'})
                </Text>
                <Text style={styles.metaText}>
                  Khởi hành: {formatDateTime(o.ngayKhoiHanh)} · {o.tongSoKhach} khách
                </Text>

                <View style={styles.priceRow}>
                  <Text style={styles.mutedText}>Đặt: {formatDateOnly(o.ngayDat)}</Text>
                  <Text style={styles.priceText}>{formatCurrency(o.thanhTien)}</Text>
                </View>

                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={[styles.actBtn, styles.actNeutral]}
                    onPress={() => setDetailOrderId(o.maDonHang)}
                  >
                    <Text style={styles.actNeutralText}>Chi tiết</Text>
                  </TouchableOpacity>
                  {o.coTheHuy && (
                    <TouchableOpacity
                      style={[styles.actBtn, styles.actDanger]}
                      onPress={() => setCancelOrderId(o.maDonHang)}
                    >
                      <Text style={styles.actDangerText}>Hủy đơn</Text>
                    </TouchableOpacity>
                  )}
                  {o.canHoanTien && (
                    <TouchableOpacity
                      style={[styles.actBtn, styles.actSuccess]}
                      onPress={() => setConfirmRefundTarget(o)}
                    >
                      <Text style={styles.actSuccessText}>Hoàn tiền</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
          ListFooterComponent={
            totalPages > 1 ? (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageBtn, page <= 0 && styles.pageBtnDisabled]}
                  disabled={page <= 0}
                  onPress={() => setPage((p) => Math.max(0, p - 1))}
                >
                  <Text style={styles.pageBtnText}>Trước</Text>
                </TouchableOpacity>
                <Text style={styles.mutedText}>
                  Trang {page + 1} / {totalPages}
                </Text>
                <TouchableOpacity
                  style={[styles.pageBtn, page + 1 >= totalPages && styles.pageBtnDisabled]}
                  disabled={page + 1 >= totalPages}
                  onPress={() => setPage((p) => p + 1)}
                >
                  <Text style={styles.pageBtnText}>Sau</Text>
                </TouchableOpacity>
              </View>
            ) : undefined
          }
        />
      )}

      {/* Modal chi tiết đơn hàng */}
      {detailOrderId !== null && (
        <OrderDetailModal
          maDonHang={detailOrderId}
          onClose={() => setDetailOrderId(null)}
          onRequestCancel={(id) => {
            setDetailOrderId(null);
            setCancelOrderId(id);
          }}
          onRequestRefund={(order) => {
            setDetailOrderId(null);
            setConfirmRefundTarget(order);
          }}
        />
      )}

      {/* Modal hủy đơn đặt tour */}
      {cancelOrderId !== null && (
        <CancelOrderModal
          maDonHang={cancelOrderId}
          onClose={() => setCancelOrderId(null)}
          onSuccess={(msg) => {
            showNotice('success', msg);
            setCancelOrderId(null);
          }}
        />
      )}

      {/* Modal hoàn tiền (hiện thông tin TK + mã VietQR để chuyển khoản) */}
      {confirmRefundTarget && (
        <RefundOrderModal
          maDonHang={confirmRefundTarget.maDonHang}
          loadingConfirm={confirmRefundMut.isPending}
          onClose={() => setConfirmRefundTarget(null)}
          onConfirm={handleConfirmRefund}
        />
      )}
    </View>
  );
}

// Modal xem chi tiết đơn hàng và mã VietQR hoàn tiền
function OrderDetailModal({
  maDonHang,
  onClose,
  onRequestCancel,
  onRequestRefund,
}: {
  maDonHang: number;
  onClose: () => void;
  onRequestCancel: (id: number) => void;
  onRequestRefund: (order: any) => void;
}) {
  const { data: order, isLoading, isError, error } = useQuery({
    queryKey: ['rnAdminOrderDetail', maDonHang],
    queryFn: () => adminOrderApi.getOrderDetail(maDonHang),
  });

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalScreen}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Chi tiết đơn #{maDonHang}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color="#0f172a" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.modalBody}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 30 }} />
          ) : isError ? (
            <Text style={styles.noticeErrorText}>
              {parseAdminError(error, 'Không thể tải chi tiết đơn hàng.').message}
            </Text>
          ) : order ? (
            <>
              <View style={styles.detailBox}>
                <Text style={styles.detailHeading}>Thông tin khách hàng</Text>
                <KV label="Họ tên" value={order.tenKhachHang || '—'} />
                <KV label="Email" value={order.emailKhachHang || '—'} />
                <KV label="Số điện thoại" value={order.soDienThoaiKhachHang || '—'} />
                <KV label="Ngày đặt" value={formatDateTime(order.ngayDat)} />
                <KV label="Trạng thái" value={order.tenTrangThai || '—'} />
              </View>

              <View style={styles.detailBox}>
                <Text style={styles.detailHeading}>Giá trị đơn hàng</Text>
                <KV label="Tổng tiền gốc" value={formatCurrency(order.tongTien)} />
                <KV label="Giảm giá" value={`- ${formatCurrency(order.tienGiam)}`} />
                <KV label="Thành tiền" value={formatCurrency(order.thanhTien)} bold />
              </View>

              {order.trangThai === 'DA_HUY' && (
                <View style={[styles.detailBox, { backgroundColor: '#fef2f2', borderColor: '#fecaca' }]}>
                  <Text style={[styles.detailHeading, { color: '#991b1b' }]}>Thông tin hủy & Hoàn tiền</Text>
                  <KV label="Ngày hủy" value={formatDateTime(order.ngayHuy)} />
                  <KV label="Lý do hủy" value={order.lyDoHuy || 'Không có'} />
                  <KV label="Phí phạt" value={formatCurrency(order.tienPhatHuy)} />
                  <KV label="Số tiền hoàn" value={formatCurrency(order.soTienHoan)} bold />
                  {Number(order.soTienHoan || 0) > 0 && (
                    <>
                      <KV
                        label="Trạng thái hoàn"
                        value={order.daHoanTien ? 'Đã hoàn tiền' : 'Chờ hoàn tiền'}
                      />
                      <KV label="Ngân hàng" value={order.nganHangHoanTien || '—'} />
                      <KV label="Số tài khoản" value={order.soTaiKhoanHoanTien || '—'} />
                      <KV label="Chủ tài khoản" value={order.tenChuTaiKhoan || '—'} />
                    </>
                  )}
                </View>
              )}

              {(order.chiTietDonHangs || []).map((ct: any, idx: number) => (
                <View key={ct.maChiTiet || idx} style={styles.detailBox}>
                  <Text style={styles.detailHeading}>Chuyến đi: {ct.tenTour}</Text>
                  <KV label="Khởi hành" value={formatDateTime(ct.ngayKhoiHanh)} />
                  <KV label="Khách sạn" value={ct.tenKhachSan || '—'} />
                  <KV
                    label="Số khách"
                    value={`NL: ${ct.soLuongNguoiLon} · TE: ${ct.soLuongTreEm} · EB: ${ct.soLuongEmBe}`}
                  />
                  {ct.hanhKhachs && ct.hanhKhachs.length > 0 && (
                    <View style={{ marginTop: 8 }}>
                      <Text style={styles.subHeading}>Danh sách hành khách</Text>
                      {ct.hanhKhachs.map((hk: any) => (
                        <View key={hk.maHanhKhach} style={styles.passengerRow}>
                          <Text style={styles.passengerName}>{hk.hoTen}</Text>
                          <Text style={styles.mutedText}>
                            {hk.gioiTinh} · NS: {formatDateOnly(hk.ngaySinh)} · {hk.cccdHoChieu || 'Không CCCD'}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </>
          ) : null}
        </ScrollView>

        <View style={styles.modalFooter}>
          {order?.coTheHuy && (
            <TouchableOpacity
              style={[styles.footerBtn, styles.actDanger]}
              onPress={() => onRequestCancel(order.maDonHang)}
            >
              <Text style={styles.actDangerText}>Hủy đơn đặt tour</Text>
            </TouchableOpacity>
          )}
          {order?.canHoanTien && (
            <TouchableOpacity
              style={[styles.footerBtn, styles.actSuccess]}
              onPress={() => onRequestRefund(order)}
            >
              <Text style={styles.actSuccessText}>Hoàn tiền</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.footerBtn, styles.btnDark]} onPress={onClose}>
            <Text style={styles.btnDarkText}>Đóng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// Modal Hoàn tiền riêng (hiện đầy đủ thông tin chuyển khoản + mã VietQR)
function RefundOrderModal({
  maDonHang,
  loadingConfirm,
  onClose,
  onConfirm,
}: {
  maDonHang: number;
  loadingConfirm: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const { data: order, isLoading, isError, error } = useQuery({
    queryKey: ['rnAdminOrderDetail', maDonHang],
    queryFn: () => adminOrderApi.getOrderDetail(maDonHang),
  });

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalScreen}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Hoàn tiền đơn #{maDonHang}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color="#0f172a" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.modalBody}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#059669" style={{ marginTop: 30 }} />
          ) : isError ? (
            <Text style={styles.noticeErrorText}>
              {parseAdminError(error, 'Không thể tải thông tin hoàn tiền.').message}
            </Text>
          ) : order ? (
            <>
              <View style={styles.detailBox}>
                <Text style={styles.detailHeading}>Thông tin chuyển khoản hoàn tiền</Text>
                <KV label="Khách hàng" value={order.tenKhachHang || '—'} />
                <KV label="Ngân hàng" value={order.nganHangHoanTien || '—'} bold />
                <KV label="Số tài khoản" value={order.soTaiKhoanHoanTien || '—'} bold />
                <KV label="Chủ tài khoản" value={order.tenChuTaiKhoan || '—'} bold />
                <KV label="Số tiền hoàn" value={formatCurrency(order.soTienHoan)} bold />
                <KV label="Nội dung CK" value={`Hoan tien don ${order.maDonHang}`} />
              </View>

              <View style={styles.qrBox}>
                {order.qrHoanTienUrl ? (
                  <>
                    <Text style={styles.qrTitle}>Quét mã VietQR để chuyển khoản hoàn tiền</Text>
                    <Image
                      source={{ uri: order.qrHoanTienUrl }}
                      style={styles.qrImage}
                      resizeMode="contain"
                    />
                  </>
                ) : (
                  <Text style={styles.mutedText}>
                    Ngân hàng này chưa tạo được mã QR tự động, vui lòng chuyển khoản thủ công theo thông tin phía trên.
                  </Text>
                )}
              </View>

              <Text style={[styles.mutedText, { textAlign: 'center' }]}>
                Sau khi đã chuyển khoản xong, bấm nút xác nhận bên dưới để đổi trạng thái sang &ldquo;Đã hoàn tiền&rdquo;.
              </Text>
            </>
          ) : null}
        </ScrollView>

        <View style={styles.modalFooter}>
          <TouchableOpacity style={[styles.footerBtn, styles.actNeutral]} onPress={onClose} disabled={loadingConfirm}>
            <Text style={styles.actNeutralText}>Đóng</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.footerBtn, { backgroundColor: '#059669' }, loadingConfirm && { opacity: 0.6 }]}
            onPress={onConfirm}
            disabled={loadingConfirm || isLoading}
          >
            <Text style={styles.btnDarkText}>
              {loadingConfirm ? 'Đang xác nhận...' : 'Xác nhận đã hoàn tiền'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// Modal hủy đơn đặt tour
function CancelOrderModal({
  maDonHang,
  onClose,
  onSuccess,
}: {
  maDonHang: number;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}) {
  const queryClient = useQueryClient();
  const { data: order, isLoading } = useQuery({
    queryKey: ['rnAdminOrderDetail', maDonHang],
    queryFn: () => adminOrderApi.getOrderDetail(maDonHang),
  });

  const cancelMut = useMutation({
    mutationFn: (payload: any) => adminOrderApi.cancelOrder(maDonHang, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rnAdminOrders'] });
      queryClient.invalidateQueries({ queryKey: ['rnAdminOrderDetail', maDonHang] });
      queryClient.invalidateQueries({ queryKey: ['rnAdminDashboard'] });
    },
  });

  const [mienPhiPhat, setMienPhiPhat] = useState(false);
  const [nganHangHoanTien, setNganHangHoanTien] = useState('');
  const [soTaiKhoanHoanTien, setSoTaiKhoanHoanTien] = useState('');
  const [tenChuTaiKhoan, setTenChuTaiKhoan] = useState('');
  const [lyDoHuy, setLyDoHuy] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState('');

  const thanhTien = Number(order?.thanhTien || 0);
  const phiPhat = mienPhiPhat ? 0 : Number(order?.duKienPhiPhat || 0);
  const tienHoan = Math.max(0, thanhTien - phiPhat);

  const handleCancelSubmit = async () => {
    setGlobalError('');
    setFieldErrors({});
    try {
      await cancelMut.mutateAsync({
        lyDoHuy: lyDoHuy.trim(),
        mienPhiPhat,
        nganHangHoanTien: tienHoan > 0 ? nganHangHoanTien.trim() : '',
        soTaiKhoanHoanTien: tienHoan > 0 ? soTaiKhoanHoanTien.trim() : '',
        tenChuTaiKhoan: tienHoan > 0 ? tenChuTaiKhoan.trim() : '',
      });
      onSuccess(`Đã hủy đơn #${maDonHang} và hoàn trả chỗ trống.`);
    } catch (err) {
      const parsed = parseAdminError(err, 'Không thể hủy đơn hàng.');
      setFieldErrors(parsed.fieldErrors);
      setGlobalError(parsed.message);
    }
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalScreen}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Hủy đơn #{maDonHang}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color="#0f172a" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.modalBody}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 30 }} />
          ) : order ? (
            <>
              {globalError ? (
                <View style={[styles.notice, styles.noticeError, { marginHorizontal: 0 }]}>
                  <Text style={styles.noticeErrorText}>{globalError}</Text>
                </View>
              ) : null}

              <View style={styles.detailBox}>
                <KV label="Thành tiền" value={formatCurrency(thanhTien)} />
                <KV
                  label={`Phí phạt ${mienPhiPhat ? '(0%)' : `(${order.phanTramPhatDuKien ?? 0}%)`}`}
                  value={formatCurrency(phiPhat)}
                />
                <KV label="Số tiền hoàn khách" value={formatCurrency(tienHoan)} bold />
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Hủy do sự cố công ty (miễn phí phạt 0%)</Text>
                <Switch value={mienPhiPhat} onValueChange={setMienPhiPhat} />
              </View>

              {tienHoan > 0 && (
                <>
                  <Text style={styles.fieldLabel}>Chọn ngân hàng nhận hoàn tiền *</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bankRow}>
                    {BANKS.map((code) => {
                      const active = nganHangHoanTien === code;
                      return (
                        <TouchableOpacity
                          key={code}
                          style={[styles.chip, active && styles.chipActive]}
                          onPress={() => {
                            setNganHangHoanTien(code);
                            setFieldErrors((p) => ({ ...p, nganHangHoanTien: '' }));
                          }}
                        >
                          <Text style={[styles.chipText, active && styles.chipTextActive]}>{code}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                  {fieldErrors.nganHangHoanTien ? (
                    <Text style={styles.fieldError}>{fieldErrors.nganHangHoanTien}</Text>
                  ) : null}

                  <Text style={styles.fieldLabel}>Số tài khoản *</Text>
                  <TextInput
                    style={[styles.input, fieldErrors.soTaiKhoanHoanTien && styles.inputError]}
                    placeholder="Nhập 6-20 chữ số"
                    keyboardType="numeric"
                    value={soTaiKhoanHoanTien}
                    onChangeText={(v) => {
                      setSoTaiKhoanHoanTien(v);
                      setFieldErrors((p) => ({ ...p, soTaiKhoanHoanTien: '' }));
                    }}
                  />
                  {fieldErrors.soTaiKhoanHoanTien ? (
                    <Text style={styles.fieldError}>{fieldErrors.soTaiKhoanHoanTien}</Text>
                  ) : null}

                  <Text style={styles.fieldLabel}>Tên chủ tài khoản *</Text>
                  <TextInput
                    style={[styles.input, fieldErrors.tenChuTaiKhoan && styles.inputError]}
                    placeholder="VD: NGUYEN VAN A"
                    value={tenChuTaiKhoan}
                    onChangeText={(v) => {
                      setTenChuTaiKhoan(v);
                      setFieldErrors((p) => ({ ...p, tenChuTaiKhoan: '' }));
                    }}
                  />
                  {fieldErrors.tenChuTaiKhoan ? (
                    <Text style={styles.fieldError}>{fieldErrors.tenChuTaiKhoan}</Text>
                  ) : null}
                </>
              )}

              <Text style={styles.fieldLabel}>Lý do hủy đơn</Text>
              <TextInput
                style={[styles.input, { height: 84, textAlignVertical: 'top' }]}
                multiline
                placeholder="Nhập lý do hủy đơn..."
                value={lyDoHuy}
                onChangeText={setLyDoHuy}
              />
              {fieldErrors.lyDoHuy ? <Text style={styles.fieldError}>{fieldErrors.lyDoHuy}</Text> : null}
            </>
          ) : null}
        </ScrollView>

        <View style={styles.modalFooter}>
          <TouchableOpacity style={[styles.footerBtn, styles.actNeutral]} onPress={onClose} disabled={cancelMut.isPending}>
            <Text style={styles.actNeutralText}>Đóng</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.footerBtn, { backgroundColor: '#dc2626' }]}
            onPress={handleCancelSubmit}
            disabled={cancelMut.isPending}
          >
            <Text style={styles.btnDarkText}>
              {cancelMut.isPending ? 'Đang xử lý...' : 'Xác nhận hủy'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function KV({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.kvRow}>
      <Text style={styles.mutedText}>{label}</Text>
      <Text style={[styles.kvVal, bold && { fontWeight: '700', color: '#0f172a' }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  searchRow: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 8 },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    fontSize: 13.5,
  },
  searchBtn: {
    width: 42,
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
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  chipActive: { backgroundColor: '#0f172a', borderColor: '#0f172a' },
  chipText: { fontSize: 12.5, fontWeight: '600', color: '#334155' },
  chipTextActive: { color: '#ffffff' },
  notice: { marginHorizontal: 12, marginBottom: 8, padding: 10, borderRadius: 8, borderWidth: 1 },
  noticeSuccess: { backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' },
  noticeSuccessText: { color: '#166534', fontSize: 13 },
  noticeError: { backgroundColor: '#fef2f2', borderColor: '#fecaca' },
  noticeErrorText: { color: '#991b1b', fontSize: 13 },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  mutedText: { fontSize: 12.5, color: '#64748b' },
  listContent: { padding: 12, gap: 10, paddingBottom: 24 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    gap: 5,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  orderCode: { fontSize: 14, fontWeight: '700', color: '#64748b' },
  badgeRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 11.5, fontWeight: '700' },
  tourName: { fontSize: 14.5, fontWeight: '700', color: '#0f172a', marginTop: 2 },
  metaText: { fontSize: 12.5, color: '#475569' },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  priceText: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  cardActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actBtn: { flex: 1, height: 36, borderRadius: 8, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  actNeutral: { backgroundColor: '#f1f5f9', borderColor: '#cbd5e1' },
  actNeutralText: { color: '#334155', fontWeight: '600', fontSize: 13 },
  actDanger: { backgroundColor: '#fef2f2', borderColor: '#fecaca' },
  actDangerText: { color: '#dc2626', fontWeight: '600', fontSize: 13 },
  actSuccess: { backgroundColor: '#ecfdf5', borderColor: '#a7f3d0' },
  actSuccessText: { color: '#059669', fontWeight: '600', fontSize: 13 },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 14, paddingVertical: 10 },
  pageBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1' },
  pageBtnDisabled: { opacity: 0.45 },
  pageBtnText: { fontSize: 13, fontWeight: '600', color: '#334155' },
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
  modalBody: { padding: 16, gap: 12, paddingBottom: 24 },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  footerBtn: { flex: 1, height: 44, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  btnDark: { backgroundColor: '#0f172a' },
  btnDarkText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
  detailBox: { backgroundColor: '#ffffff', borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0', padding: 14, gap: 6 },
  detailHeading: { fontSize: 14.5, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  subHeading: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 4 },
  kvRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  kvVal: { fontSize: 13, color: '#334155', flexShrink: 1, textAlign: 'right' },
  passengerRow: { paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  passengerName: { fontSize: 13.5, fontWeight: '600', color: '#0f172a' },
  qrBox: { marginTop: 10, alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  qrTitle: { fontSize: 13, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
  qrImage: { width: 220, height: 260 },
  primaryFullBtn: { marginTop: 10, width: '100%', height: 42, borderRadius: 8, backgroundColor: '#059669', justifyContent: 'center', alignItems: 'center' },
  primaryFullBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  switchLabel: { fontSize: 13.5, fontWeight: '600', color: '#0f172a', flex: 1, marginRight: 8 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: '#334155', marginTop: 4 },
  bankRow: { gap: 8, paddingVertical: 4 },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 14,
  },
  inputError: { borderColor: '#dc2626' },
  fieldError: { fontSize: 12, color: '#dc2626' },
});
