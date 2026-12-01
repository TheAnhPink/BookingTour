import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatPrice, formatDate } from '../utils/tourUtils';
import { useAuth } from '../contexts/AuthContext';
import {
  useGioHang,
  useCapNhatSoLuong,
  useXoaKhoiGio,
  useXoaSachGio,
} from '../hooks/useGioHang';
import ConfirmDialog from '../components/admin/ConfirmDialog';
import { parseAdminError } from '../utils/adminUtils';

export default function CartScreen({ navigation }: any) {
  const { user } = useAuth();
  const { data: items = [], isLoading } = useGioHang();
  const capNhatMut = useCapNhatSoLuong();
  const xoaTourMut = useXoaKhoiGio();
  const xoaSachMut = useXoaSachGio();

  const [notice, setNotice] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [selectedMaLichKH, setSelectedMaLichKH] = useState<number | null>(null);
  const [hienYeuCauDangNhap, setHienYeuCauDangNhap] = useState(false);

  // Mặc định chọn tour đầu tiên trong giỏ (hoặc cập nhật lại khi tour đang chọn bị xóa)
  useEffect(() => {
    if (!items || items.length === 0) {
      setSelectedMaLichKH(null);
      return;
    }
    const stillExists = items.some((it: any) => it.maLichKhoiHanh === selectedMaLichKH);
    if (!stillExists) {
      setSelectedMaLichKH(items[0].maLichKhoiHanh);
    }
  }, [items, selectedMaLichKH]);

  const selectedItem =
    (items || []).find((it: any) => it.maLichKhoiHanh === selectedMaLichKH) || items[0] || null;

  const showError = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  };

  const handleAdjust = async (item: any, field: 'soLuongNguoiLon' | 'soLuongTreEm' | 'soLuongEmBe', delta: number) => {
    const next = {
      soLuongNguoiLon: item.soLuongNguoiLon || 0,
      soLuongTreEm: item.soLuongTreEm || 0,
      soLuongEmBe: item.soLuongEmBe || 0,
    };
    next[field] = Math.max(0, next[field] + delta);

    try {
      await capNhatMut.mutateAsync({ maLichKhoiHanh: item.maLichKhoiHanh, data: next });
    } catch (err) {
      showError(parseAdminError(err, 'Không thể cập nhật số lượng.').message);
    }
  };

  const xuLyDatHang = () => {
    if (!selectedItem) {
      showError('Vui lòng chọn 1 tour trong giỏ để đặt!');
      return;
    }
    if (!user) {
      setHienYeuCauDangNhap(true);
      return;
    }
    navigation.navigate('Checkout', {
      tuGioHang: true,
      maLichKhoiHanh: selectedItem.maLichKhoiHanh,
    });
  };

  const tongTienChon = Number(selectedItem?.tongTien || 0);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0f172a" />
      </View>
    );
  }

  const renderItem = ({ item }: any) => {
    const isSelected = selectedItem?.maLichKhoiHanh === item.maLichKhoiHanh;
    return (
      <TouchableOpacity
        activeOpacity={0.95}
        onPress={() => setSelectedMaLichKH(item.maLichKhoiHanh)}
        style={[styles.card, isSelected && styles.cardSelected]}
      >
        <TouchableOpacity
          onPress={() => setSelectedMaLichKH(item.maLichKhoiHanh)}
          style={styles.radioBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={isSelected ? 'radio-button-on' : 'radio-button-off'}
            size={22}
            color={isSelected ? '#0f172a' : '#94a3b8'}
          />
        </TouchableOpacity>
        <Image source={{ uri: item.hinhAnh }} style={styles.img} />
        <View style={styles.info}>
          <View style={styles.titleRow}>
            <Text style={styles.tenTour} numberOfLines={2}>
              {item.tenTour}
            </Text>
            <TouchableOpacity onPress={() => setDeleteTarget(item)} style={styles.trashBtn}>
              <Ionicons name="trash-outline" size={18} color="#dc2626" />
            </TouchableOpacity>
          </View>

          <Text style={styles.subText}>Khởi hành: {formatDate(item.ngayKhoiHanh)}</Text>

          {/* Chi tiết đơn giá từng đối tượng và tăng/giảm số lượng */}
          <View style={styles.qtyList}>
            <QtyRow
              label="Người lớn"
              unitPrice={item.giaNguoiLon}
              value={item.soLuongNguoiLon || 0}
              onDec={() => handleAdjust(item, 'soLuongNguoiLon', -1)}
              onInc={() => handleAdjust(item, 'soLuongNguoiLon', 1)}
            />
            <QtyRow
              label="Trẻ em"
              unitPrice={item.giaTreEm}
              value={item.soLuongTreEm || 0}
              onDec={() => handleAdjust(item, 'soLuongTreEm', -1)}
              onInc={() => handleAdjust(item, 'soLuongTreEm', 1)}
            />
            <QtyRow
              label="Em bé"
              unitPrice={item.giaEmBe}
              value={item.soLuongEmBe || 0}
              onDec={() => handleAdjust(item, 'soLuongEmBe', -1)}
              onInc={() => handleAdjust(item, 'soLuongEmBe', 1)}
            />
          </View>

          <View style={styles.subtotalRow}>
            <Text style={styles.subText}>Tạm tính tour</Text>
            <Text style={styles.gia}>{formatPrice(item.tongTien)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Giỏ hàng ({items.length})</Text>
        {items.length > 0 ? (
          <TouchableOpacity onPress={() => setConfirmClear(true)}>
            <Text style={styles.clearText}>Xóa hết</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 48 }} />
        )}
      </View>

      {notice ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{notice}</Text>
        </View>
      ) : null}

      {items.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="cart-outline" size={64} color="#cbd5e1" />
          <Text style={styles.emptyTitle}>Giỏ hàng đang trống</Text>
          <Text style={styles.subText}>Hãy chọn tour yêu thích và thêm vào giỏ nhé.</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.maLichKhoiHanh)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      )}

      {items.length > 0 && (
        <View style={styles.bottomBar}>
          <View style={styles.bottomInner}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={styles.subText} numberOfLines={1}>
                Tour đã chọn: {selectedItem?.tenTour || '—'}
              </Text>
              <Text style={styles.tongTien}>{formatPrice(tongTienChon)}</Text>
            </View>
            <TouchableOpacity
              style={[styles.btnDatHang, !selectedItem && { opacity: 0.5 }]}
              onPress={xuLyDatHang}
              disabled={!selectedItem}
            >
              <Text style={styles.btnText}>Đặt tour đã chọn</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ConfirmDialog
        visible={Boolean(deleteTarget)}
        variant="danger"
        title="Xóa khỏi giỏ hàng"
        message={deleteTarget ? `Bỏ tour "${deleteTarget.tenTour}" khỏi giỏ hàng?` : ''}
        confirmText="Xóa"
        loading={xoaTourMut.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await xoaTourMut.mutateAsync(deleteTarget.maLichKhoiHanh);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        visible={confirmClear}
        variant="danger"
        title="Xóa toàn bộ giỏ hàng"
        message="Bạn có chắc muốn xóa tất cả tour trong giỏ hàng?"
        confirmText="Xóa hết"
        loading={xoaSachMut.isPending}
        onConfirm={async () => {
          await xoaSachMut.mutateAsync();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />

      <ConfirmDialog
        visible={hienYeuCauDangNhap}
        variant="warning"
        title="Yêu cầu đăng nhập"
        message="Vui lòng đăng nhập để đặt tour. Các tour trong giỏ hàng của bạn vẫn sẽ được giữ nguyên."
        confirmText="Đăng nhập"
        cancelText="Để sau"
        onConfirm={() => {
          setHienYeuCauDangNhap(false);
          navigation.navigate('Login');
        }}
        onCancel={() => setHienYeuCauDangNhap(false)}
      />
    </View>
  );
}

function QtyRow({
  label,
  unitPrice,
  value,
  onDec,
  onInc,
}: {
  label: string;
  unitPrice?: number;
  value: number;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <View style={styles.qtyRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.stepperLabel}>{label}</Text>
        <Text style={styles.unitPriceText}>{formatPrice(unitPrice || 0)}/khách</Text>
      </View>
      <View style={styles.stepperControls}>
        <TouchableOpacity onPress={onDec} style={styles.stepBtn}>
          <Text style={styles.stepBtnText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.stepVal}>{value}</Text>
        <TouchableOpacity onPress={onInc} style={styles.stepBtn}>
          <Text style={styles.stepBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#334155', marginTop: 6 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#0f172a' },
  clearText: { fontSize: 13.5, fontWeight: '600', color: '#dc2626' },
  errorBox: {
    margin: 12,
    marginBottom: 0,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  errorText: { color: '#991b1b', fontSize: 13 },
  listContent: {
    padding: 14,
    paddingBottom: 100,
    gap: 12,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    padding: 12,
    gap: 10,
  },
  cardSelected: {
    borderColor: '#0f172a',
    backgroundColor: '#f8fafc',
  },
  radioBtn: {
    paddingTop: 2,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  img: { width: 88, height: 88, borderRadius: 8, backgroundColor: '#f1f5f9' },
  info: { flex: 1, gap: 6 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  tenTour: { flex: 1, fontSize: 14.5, fontWeight: '700', color: '#0f172a' },
  trashBtn: { padding: 2 },
  subText: { fontSize: 12.5, color: '#64748b' },
  qtyList: {
    marginTop: 4,
    gap: 6,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 8,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  unitPriceText: { fontSize: 11.5, color: '#64748b' },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  stepperLabel: { fontSize: 12.5, fontWeight: '600', color: '#0f172a' },
  stepBtn: {
    width: 22,
    height: 22,
    borderRadius: 4,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBtnText: { fontSize: 13, fontWeight: '700', color: '#0f172a' },
  stepVal: { minWidth: 16, textAlign: 'center', fontSize: 12.5, fontWeight: '700', color: '#0f172a' },
  gia: { fontSize: 15, color: '#2563eb', fontWeight: '700', marginTop: 2 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  bottomInner: {
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tongTien: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  btnDatHang: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 22,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: { color: '#ffffff', fontWeight: '700', fontSize: 14.5 },
});
