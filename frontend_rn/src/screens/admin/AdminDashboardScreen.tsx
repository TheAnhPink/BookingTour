import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { adminDashboardApi } from '../../api/admin/adminDashboardApi';
import { formatCompactVnd, formatCurrency, formatDateOnly, parseAdminError } from '../../utils/adminUtils';

export default function AdminDashboardScreen({ navigation }: any) {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const { data, isLoading, isError, error, isRefetching, refetch } = useQuery({
    queryKey: ['rnAdminDashboard', selectedYear],
    queryFn: () => adminDashboardApi.getDashboard(selectedYear),
    placeholderData: keepPreviousData,
    retry: 0,
  });

  const years = data?.cacNamCoDuLieu?.length ? data.cacNamCoDuLieu : [currentYear];
  const monthly = data?.doanhThuTheoThang || [];
  const maxMonthlyRevenue = Math.max(1, ...monthly.map((m) => Number(m.doanhThu || 0)));

  const totalOrders = Number(data?.tongDonHang || 0);
  const pctConfirmed = totalOrders > 0 ? Math.round((Number(data?.soDonDaXacNhan || 0) / totalOrders) * 100) : 0;
  const pctPending = totalOrders > 0 ? Math.round((Number(data?.soDonChoXuLy || 0) / totalOrders) * 100) : 0;
  const pctCancelled = totalOrders > 0 ? Math.round((Number(data?.soDonDaHuy || 0) / totalOrders) * 100) : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => {
            refetch();
          }}
        />
      }
    >
      {/* Thanh chọn năm */}
      <View style={styles.yearRow}>
        <Text style={styles.sectionHeading}>Năm thống kê</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={styles.yearPills}>
          {years.map((y) => {
            const active = y === selectedYear;
            return (
              <TouchableOpacity
                key={y}
                onPress={() => setSelectedYear(y)}
                style={[styles.yearPill, active && styles.yearPillActive]}
              >
                <Text style={[styles.yearPillText, active && styles.yearPillTextActive]}>{y}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {isError && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>
            {parseAdminError(error, 'Không thể tải dữ liệu thống kê.').message}
          </Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
            <Text style={styles.retryBtnText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      )}

      {isLoading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.mutedText}>Đang tải số liệu thống kê...</Text>
        </View>
      ) : data ? (
        <>
          {data.laDuLieuRutGon && (
            <View style={styles.fallbackBox}>
              <Ionicons name="information-circle-outline" size={18} color="#1d4ed8" />
              <Text style={styles.fallbackText}>
                Đang hiển thị số liệu tổng quan nhanh ({data.lyDoRutGon}).
              </Text>
              <TouchableOpacity onPress={() => refetch()} style={styles.fallbackBtn}>
                <Text style={styles.fallbackBtnText}>Thử lại</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Nhắc việc cần xử lý */}
          {(data.soDonChoHoanTien > 0 || data.soDonChoXuLy > 0) && (
            <TouchableOpacity
              style={styles.alertCard}
              onPress={() => navigation.navigate('AdminOrders')}
              activeOpacity={0.8}
            >
              <Ionicons name="alert-circle-outline" size={20} color="#b45309" />
              <Text style={styles.alertText}>
                Có {data.soDonChoHoanTien} đơn chờ hoàn tiền và {data.soDonChoXuLy} đơn chờ xử lý.
              </Text>
              <Ionicons name="chevron-forward" size={18} color="#b45309" />
            </TouchableOpacity>
          )}

          {/* 4 thẻ KPI chính */}
          <View style={[styles.kpiGrid, isWide && styles.kpiGridWide]}>
            <View style={[styles.kpiCard, isWide && styles.kpiCardWide]}>
              <View style={styles.kpiTop}>
                <Text style={styles.kpiLabel}>Tổng doanh thu</Text>
                <View style={[styles.iconBox, { backgroundColor: '#ecfdf5' }]}>
                  <Ionicons name="wallet-outline" size={18} color="#059669" />
                </View>
              </View>
              <Text style={styles.kpiValue}>
                {data.laDuLieuRutGon ? '—' : formatCompactVnd(data.tongDoanhThu)}
              </Text>
              <Text style={styles.kpiMeta}>
                {data.laDuLieuRutGon
                  ? 'Chờ phản hồi /admin/dashboard'
                  : `Tháng này: ${formatCompactVnd(data.doanhThuThangNay)}`}
              </Text>
            </View>

            <View style={[styles.kpiCard, isWide && styles.kpiCardWide]}>
              <View style={styles.kpiTop}>
                <Text style={styles.kpiLabel}>Đơn đặt tour</Text>
                <View style={[styles.iconBox, { backgroundColor: '#eff6ff' }]}>
                  <Ionicons name="receipt-outline" size={18} color="#2563eb" />
                </View>
              </View>
              <Text style={styles.kpiValue}>{data.tongDonHang}</Text>
              <Text style={styles.kpiMeta}>{data.soDonDaXacNhan} đã xác nhận</Text>
            </View>

            <View style={[styles.kpiCard, isWide && styles.kpiCardWide]}>
              <View style={styles.kpiTop}>
                <Text style={styles.kpiLabel}>Tour mở bán</Text>
                <View style={[styles.iconBox, { backgroundColor: '#fffbeb' }]}>
                  <Ionicons name="map-outline" size={18} color="#d97706" />
                </View>
              </View>
              <Text style={styles.kpiValue}>
                {data.soTourHoatDong}/{data.tongSoTour}
              </Text>
              <Text style={styles.kpiMeta}>
                {data.laDuLieuRutGon ? 'Đang hoạt động / Tổng' : `${data.soLichKhoiHanhSapToi} lịch sắp tới`}
              </Text>
            </View>

            <View style={[styles.kpiCard, isWide && styles.kpiCardWide]}>
              <View style={styles.kpiTop}>
                <Text style={styles.kpiLabel}>Khách hàng</Text>
                <View style={[styles.iconBox, { backgroundColor: '#f5f3ff' }]}>
                  <Ionicons name="people-outline" size={18} color="#7c3aed" />
                </View>
              </View>
              <Text style={styles.kpiValue}>{data.tongKhachHang}</Text>
              <Text style={styles.kpiMeta}>
                {data.laDuLieuRutGon ? 'Tổng tài khoản khách' : `+${data.khachHangMoiThangNay} tháng này`}
              </Text>
            </View>
          </View>

          {/* Biểu đồ doanh thu 12 tháng */}
          {!data.laDuLieuRutGon && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardTitle}>Doanh thu năm {data.namThongKe}</Text>
                  <Text style={styles.mutedText}>Đơn đã xác nhận theo từng tháng</Text>
                </View>
                <Text style={styles.yearTotal}>{formatCompactVnd(data.doanhThuNam)}</Text>
              </View>

              <View style={styles.chartWrap}>
                {monthly.map((m) => {
                  const rev = Number(m.doanhThu || 0);
                  const heightPct = rev > 0 ? Math.max(8, Math.round((rev / maxMonthlyRevenue) * 100)) : 3;
                  return (
                    <View key={m.thang} style={styles.barCol}>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            { height: `${heightPct}%` },
                            rev === 0 && styles.barFillZero,
                          ]}
                        />
                      </View>
                      <Text style={styles.barLabel}>T{m.thang}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Phân bổ trạng thái đơn hàng */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Tình trạng đơn hàng</Text>

            <StatusBarRow label="Đã xác nhận" count={data.soDonDaXacNhan} pct={pctConfirmed} color="#10b981" />
            <StatusBarRow label="Chờ xử lý" count={data.soDonChoXuLy} pct={pctPending} color="#f59e0b" />
            <StatusBarRow label="Đã hủy" count={data.soDonDaHuy} pct={pctCancelled} color="#ef4444" />

            <View style={styles.miniRow}>
              <View style={styles.miniBox}>
                <Text style={styles.mutedText}>Chờ hoàn tiền</Text>
                <Text style={styles.miniVal}>{data.soDonChoHoanTien} đơn</Text>
              </View>
              <View style={styles.miniBox}>
                <Text style={styles.mutedText}>Khuyến mãi đang chạy</Text>
                <Text style={styles.miniVal}>{data.soKhuyenMaiDangChay} CT</Text>
              </View>
            </View>
          </View>

          {/* Top 5 tour doanh thu cao */}
          {!data.laDuLieuRutGon && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Top 5 Tour doanh thu cao</Text>
              {data.topTours.length === 0 ? (
                <Text style={styles.mutedText}>Chưa có dữ liệu đơn xác nhận.</Text>
              ) : (
                data.topTours.map((t) => (
                  <View key={t.maTour} style={styles.listRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rowTitle} numberOfLines={1}>{t.tenTour}</Text>
                      <Text style={styles.mutedText}>
                        {t.diemDen} · {t.soDonHang} đơn · {t.tongSoKhach} khách
                      </Text>
                    </View>
                    <Text style={styles.rowPrice}>{formatCompactVnd(t.doanhThu)}</Text>
                  </View>
                ))
              )}
            </View>
          )}

          {/* Đơn đặt tour gần đây */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Đơn đặt gần đây</Text>
              <TouchableOpacity onPress={() => navigation.navigate('AdminOrders')}>
                <Text style={styles.linkText}>Xem tất cả</Text>
              </TouchableOpacity>
            </View>
            {data.donHangGanDay.length === 0 ? (
              <Text style={styles.mutedText}>Chưa có đơn hàng nào.</Text>
            ) : (
              data.donHangGanDay.map((o) => (
                <View key={o.maDonHang} style={styles.listRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      #{o.maDonHang} · {o.tenKhachHang}
                    </Text>
                    <Text style={styles.mutedText} numberOfLines={1}>
                      {o.tenTour} ({formatDateOnly(o.ngayDat)})
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.rowPrice}>{formatCurrency(o.thanhTien)}</Text>
                    <Text
                      style={[
                        styles.statusTag,
                        o.trangThai === 'DA_XAC_NHAN'
                          ? styles.tagGreen
                          : o.trangThai === 'DA_HUY'
                          ? styles.tagRed
                          : styles.tagAmber,
                      ]}
                    >
                      {o.tenTrangThai}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

function StatusBarRow({ label, count, pct, color }: { label: string; count: number; pct: number; color: string }) {
  return (
    <View style={{ marginTop: 10 }}>
      <View style={styles.statusHead}>
        <Text style={styles.statusLabel}>{label}</Text>
        <Text style={styles.statusVal}>
          {count} ({pct}%)
        </Text>
      </View>
      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  yearRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  sectionHeading: { fontSize: 14, fontWeight: '700', color: '#334155' },
  yearPills: { gap: 8 },
  yearPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  yearPillActive: { backgroundColor: '#0f172a', borderColor: '#0f172a' },
  yearPillText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  yearPillTextActive: { color: '#ffffff' },
  errorBox: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  errorText: { color: '#991b1b', fontSize: 13, flex: 1 },
  retryBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#fff', borderRadius: 6, borderWidth: 1, borderColor: '#fca5a5' },
  retryBtnText: { color: '#991b1b', fontWeight: '600', fontSize: 12.5 },
  fallbackBox: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fallbackText: { flex: 1, fontSize: 12.5, color: '#1e40af' },
  fallbackBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#ffffff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#93c5fd',
  },
  fallbackBtnText: { color: '#1d4ed8', fontWeight: '600', fontSize: 12 },
  loadingBox: { padding: 40, alignItems: 'center', gap: 10 },
  mutedText: { fontSize: 12.5, color: '#64748b' },
  alertCard: {
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  alertText: { flex: 1, fontSize: 13, color: '#92400e', fontWeight: '500' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiGridWide: { flexWrap: 'nowrap', gap: 14 },
  kpiCard: {
    width: '48.5%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    gap: 6,
  },
  kpiCardWide: { width: undefined, flex: 1 },
  kpiTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kpiLabel: { fontSize: 12.5, fontWeight: '600', color: '#64748b' },
  iconBox: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  kpiValue: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  kpiMeta: { fontSize: 12, color: '#64748b' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  yearTotal: { fontSize: 15, fontWeight: '700', color: '#2563eb' },
  linkText: { fontSize: 13, fontWeight: '600', color: '#2563eb' },
  chartWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 150,
    gap: 4,
    paddingTop: 10,
  },
  barCol: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  barTrack: { flex: 1, width: '75%', justifyContent: 'flex-end' },
  barFill: { width: '100%', backgroundColor: '#3b82f6', borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  barFillZero: { backgroundColor: '#e2e8f0' },
  barLabel: { fontSize: 10, color: '#64748b', marginTop: 4 },
  statusHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  statusLabel: { fontSize: 13, color: '#334155' },
  statusVal: { fontSize: 13, fontWeight: '700', color: '#0f172a' },
  progressBg: { height: 7, backgroundColor: '#f1f5f9', borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999 },
  miniRow: { flexDirection: 'row', gap: 10, marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  miniBox: { flex: 1, backgroundColor: '#f8fafc', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  miniVal: { fontSize: 14, fontWeight: '700', color: '#0f172a', marginTop: 2 },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  rowTitle: { fontSize: 13.5, fontWeight: '600', color: '#0f172a', marginBottom: 2 },
  rowPrice: { fontSize: 13.5, fontWeight: '700', color: '#0f172a' },
  statusTag: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  tagGreen: { color: '#059669' },
  tagRed: { color: '#dc2626' },
  tagAmber: { color: '#d97706' },
});
