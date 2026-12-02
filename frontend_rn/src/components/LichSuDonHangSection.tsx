import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosClient from '../api/axiosClient';
import {
  apiCapNhatDanhGiaDonHang,
  apiChiTietDonHangCuaToi,
  apiDoiLichDonHang,
  apiGuiDanhGiaDonHang,
  apiHuyDonHangCuaToi,
  apiLayDonHangCuaToi,
} from '../api/donHangKhachApi';
import { formatDate, formatPrice } from '../utils/tourUtils';
import { parseAdminError } from '../utils/adminUtils';
import DatePickerField from './common/DatePickerField';

const TAB_TRANG_THAI = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'DA_XAC_NHAN', label: 'Đã xác nhận' },
  { id: 'HOAN_THANH', label: 'Hoàn thành' },
  { id: 'CHO_XU_LY', label: 'Chờ thanh toán' },
  { id: 'DA_HUY', label: 'Đã hủy' },
];

const PHUONG_THUC_THANH_TOAN = [
  { id: 'CHUYEN_KHOAN', label: 'VietQR' },
  { id: 'VNPAY', label: 'VNPay' },
  { id: 'MOMO', label: 'MoMo' },
];

export default function LichSuDonHangSection() {
  const queryClient = useQueryClient();
  const [boLocTrangThai, setBoLocTrangThai] = useState('ALL');
  const [dangTaiChiTiet, setDangTaiChiTiet] = useState(false);
  const [thongBao, setThongBao] = useState<{ loai: 'success' | 'error'; noiDung: string } | null>(null);

  // Hop thoai chi tiet / hoa don
  const [donChiTiet, setDonChiTiet] = useState<any>(null);

  // Hop thoai huy tour
  const [donDangHuy, setDonDangHuy] = useState<any>(null);
  const [lyDoHuy, setLyDoHuy] = useState('');
  const [nganHang, setNganHang] = useState('');
  const [tenChuTaiKhoan, setTenChuTaiKhoan] = useState('');
  const [soTaiKhoan, setSoTaiKhoan] = useState('');
  const [loiHuy, setLoiHuy] = useState<Record<string, string>>({});
  const [thongBaoLoiHuy, setThongBaoLoiHuy] = useState('');

  // Hop thoai doi lich
  const [donDangDoiLich, setDonDangDoiLich] = useState<any>(null);
  const [maLichMoiChon, setMaLichMoiChon] = useState<number | null>(null);
  const [phuongThucPhiDoi, setPhuongThucPhiDoi] = useState('CHUYEN_KHOAN');
  const [ghiChuDoiLich, setGhiChuDoiLich] = useState('');
  const [hanhKhachDoiLich, setHanhKhachDoiLich] = useState<any[]>([]);
  const [loiDoiLich, setLoiDoiLich] = useState<Record<string, string>>({});
  const [thongBaoLoiDoi, setThongBaoLoiDoi] = useState('');

  // Hop thoai danh gia tour hoan thanh
  const [donDangDanhGia, setDonDangDanhGia] = useState<any>(null);
  const [soSaoChon, setSoSaoChon] = useState(5);
  const [noiDungDanhGia, setNoiDungDanhGia] = useState('');
  const [loiDanhGia, setLoiDanhGia] = useState('');

  // Hop thoai thanh toan lai cho don cho thanh toan
  const [donDangThanhToan, setDonDangThanhToan] = useState<any>(null);
  const [phuongThucThanhToanLai, setPhuongThucThanhToanLai] = useState<'VIETQR' | 'VNPAY'>('VIETQR');
  const [thongTinThanhToan, setThongTinThanhToan] = useState<any>(null);
  const [dangTaiThanhToan, setDangTaiThanhToan] = useState(false);
  const [trangThaiThanhToan, setTrangThaiThanhToan] = useState('DANG_CHO');
  const [giayConLai, setGiayConLai] = useState(900);
  const [loiThanhToan, setLoiThanhToan] = useState('');
  const [dangGiaLapThanhToan, setDangGiaLapThanhToan] = useState(false);

  // Lay danh sach don hang bang TanStack Query
  const { data: danhSachDon = [], isLoading: dangTai } = useQuery({
    queryKey: ['donHangCuaToi', boLocTrangThai],
    queryFn: () => apiLayDonHangCuaToi(boLocTrangThai),
    staleTime: 30 * 1000,
  });

  const huyDonMut = useMutation({
    mutationFn: ({ maDonHang, duLieu }: { maDonHang: number; duLieu: any }) =>
      apiHuyDonHangCuaToi(maDonHang, duLieu),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['donHangCuaToi'] });
    },
  });

  const doiLichMut = useMutation({
    mutationFn: ({ maDonHang, duLieu }: { maDonHang: number; duLieu: any }) =>
      apiDoiLichDonHang(maDonHang, duLieu),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['donHangCuaToi'] });
    },
  });

  const danhGiaMut = useMutation({
    mutationFn: ({
      maDonHang,
      soSao,
      binhLuan,
      laChinhSua,
    }: {
      maDonHang: number;
      soSao: number;
      binhLuan: string;
      laChinhSua?: boolean;
    }) =>
      laChinhSua
        ? apiCapNhatDanhGiaDonHang(maDonHang, { soSao, binhLuan })
        : apiGuiDanhGiaDonHang(maDonHang, { soSao, binhLuan }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['donHangCuaToi'] });
      queryClient.invalidateQueries({ queryKey: ['homeData'] });
    },
  });

  const dangHuy = huyDonMut.isPending;
  const dangDoiLich = doiLichMut.isPending;
  const dangGuiDanhGia = danhGiaMut.isPending;

  const hienThongBao = (loai: 'success' | 'error', noiDung: string) => {
    setThongBao({ loai, noiDung });
    setTimeout(() => setThongBao(null), 4500);
  };

  const moChiTiet = async (maDonHang: number) => {
    try {
      setDangTaiChiTiet(true);
      const data = await apiChiTietDonHangCuaToi(maDonHang);
      setDonChiTiet(data);
    } catch (err) {
      hienThongBao('error', parseAdminError(err, 'Không thể tải chi tiết đơn hàng.').message);
    } finally {
      setDangTaiChiTiet(false);
    }
  };

  const moHopThoaiHuy = async (maDonHang: number) => {
    try {
      setDangTaiChiTiet(true);
      const data = await apiChiTietDonHangCuaToi(maDonHang);
      setDonDangHuy(data);
      setLyDoHuy('');
      setNganHang('');
      setTenChuTaiKhoan('');
      setSoTaiKhoan('');
      setLoiHuy({});
      setThongBaoLoiHuy('');
    } catch (err) {
      hienThongBao('error', parseAdminError(err, 'Không thể tải thông tin hủy tour.').message);
    } finally {
      setDangTaiChiTiet(false);
    }
  };

  const moHopThoaiDoiLich = async (maDonHang: number) => {
    try {
      setDangTaiChiTiet(true);
      const data = await apiChiTietDonHangCuaToi(maDonHang);
      setDonDangDoiLich(data);
      const lichDauTien = data.lichKhoiHanhThayThe?.[0]?.maLichKhoiHanh ?? null;
      setMaLichMoiChon(lichDauTien);
      setPhuongThucPhiDoi('CHUYEN_KHOAN');
      setGhiChuDoiLich(data.ghiChu || '');
      setHanhKhachDoiLich(
        (data.danhSachHanhKhach || []).map((hk: any) => ({
          maHanhKhach: hk.maHanhKhach,
          loaiHanhKhach: hk.loaiHanhKhach,
          hoTen: hk.hoTen || '',
          ngaySinh: hk.ngaySinh || '',
          gioiTinh: hk.gioiTinh || 'Nam',
          cccdHoChieu: hk.cccdHoChieu || '',
        }))
      );
      setLoiDoiLich({});
      setThongBaoLoiDoi('');
    } catch (err) {
      hienThongBao('error', parseAdminError(err, 'Không thể tải thông tin đổi lịch.').message);
    } finally {
      setDangTaiChiTiet(false);
    }
  };

  const xuLyXacNhanHuy = async () => {
    if (!donDangHuy || dangHuy) return;
    setLoiHuy({});
    setThongBaoLoiHuy('');

    const canTaiKhoanHoan =
      donDangHuy.trangThai === 'DA_XAC_NHAN' && Number(donDangHuy.soTienHoanDuKien || 0) > 0;
    const loi: Record<string, string> = {};
    if (lyDoHuy.length > 1000) loi.lyDoHuy = 'Lý do hủy không vượt quá 1000 ký tự.';
    if (canTaiKhoanHoan) {
      if (!nganHang.trim()) loi.nganHangHoanTien = 'Vui lòng nhập tên ngân hàng.';
      if (!tenChuTaiKhoan.trim()) loi.tenChuTaiKhoan = 'Vui lòng nhập tên chủ tài khoản.';
      if (!/^[0-9]{6,20}$/.test(soTaiKhoan.trim())) {
        loi.soTaiKhoanHoanTien = 'Số tài khoản phải gồm từ 6 đến 20 chữ số.';
      }
    }
    if (Object.keys(loi).length > 0) {
      setLoiHuy(loi);
      setThongBaoLoiHuy('Vui lòng kiểm tra lại các ô bị báo lỗi bên dưới.');
      return;
    }

    try {
      await huyDonMut.mutateAsync({
        maDonHang: donDangHuy.maDonHang,
        duLieu: {
          lyDoHuy: lyDoHuy.trim(),
          nganHangHoanTien: nganHang.trim(),
          tenChuTaiKhoan: tenChuTaiKhoan.trim(),
          soTaiKhoanHoanTien: soTaiKhoan.trim(),
        },
      });
      setDonDangHuy(null);
      hienThongBao(
        'success',
        canTaiKhoanHoan
          ? 'Hủy tour thành công! Quản trị viên sẽ kiểm tra và chuyển khoản hoàn tiền cho bạn.'
          : 'Hủy tour thành công!'
      );
    } catch (err) {
      const parsed = parseAdminError(err, 'Không thể hủy đơn hàng.');
      setLoiHuy(parsed.fieldErrors || {});
      setThongBaoLoiHuy(parsed.message);
    }
  };

  const xuLyXacNhanDoiLich = async () => {
    if (!donDangDoiLich || dangDoiLich) return;
    setLoiDoiLich({});
    setThongBaoLoiDoi('');

    if (!maLichMoiChon) {
      setLoiDoiLich({ maLichKhoiHanhMoi: 'Vui lòng chọn ngày khởi hành mới.' });
      setThongBaoLoiDoi('Vui lòng chọn ngày khởi hành mới.');
      return;
    }

    try {
      await doiLichMut.mutateAsync({
        maDonHang: donDangDoiLich.maDonHang,
        duLieu: {
          maLichKhoiHanhMoi: maLichMoiChon,
          phuongThucThanhToan: phuongThucPhiDoi,
          ghiChu: ghiChuDoiLich,
          danhSachHanhKhach: hanhKhachDoiLich,
        },
      });
      setDonDangDoiLich(null);
      hienThongBao('success', 'Đổi lịch khởi hành và thanh toán phí 200.000 đ thành công!');
    } catch (err) {
      const parsed = parseAdminError(err, 'Không thể đổi lịch khởi hành.');
      setLoiDoiLich(parsed.fieldErrors || {});
      setThongBaoLoiDoi(parsed.message);
    }
  };

  const moHopThoaiDanhGia = (don: any) => {
    setDonDangDanhGia(don);
    setSoSaoChon(don.danhGia?.soSao || 5);
    setNoiDungDanhGia(don.danhGia?.binhLuan || '');
    setLoiDanhGia('');
  };

  const taiThongTinThanhToan = async (maDonHang: number, phuongThuc: 'VIETQR' | 'VNPAY') => {
    try {
      setDangTaiThanhToan(true);
      setLoiThanhToan('');
      const apiBase = String(axiosClient.defaults.baseURL || '').replace(/\/+$/, '');
      const vnPayReturnPage =
        phuongThuc === 'VNPAY' && apiBase ? `${apiBase}/public/thanh-toan/vnpay/return-page` : undefined;
      const res = await axiosClient.get(`/public/thanh-toan/khoi-tao/${maDonHang}`, {
        params: vnPayReturnPage
          ? { phuongThuc, returnUrl: vnPayReturnPage }
          : { phuongThuc },
      });
      const data = res.data;
      setThongTinThanhToan(data);
      const st = data?.trangThai || 'DANG_CHO';
      const orderSt = data?.trangThaiDonHang;
      if (st === 'DA_THANH_TOAN' || st === 'THANH_CONG') {
        setTrangThaiThanhToan('DA_THANH_TOAN');
        queryClient.invalidateQueries({ queryKey: ['donHangCuaToi'] });
      } else if (st === 'DA_HUY' || orderSt === 'DA_HUY') {
        setTrangThaiThanhToan('DA_HUY');
        setGiayConLai(0);
        queryClient.invalidateQueries({ queryKey: ['donHangCuaToi'] });
      } else {
        setTrangThaiThanhToan(st);
        if (typeof data?.conLaiGiay === 'number') {
          setGiayConLai(data.conLaiGiay);
        }
      }
    } catch (err) {
      setLoiThanhToan(parseAdminError(err, 'Không thể tải thông tin thanh toán cho đơn hàng này.').message);
    } finally {
      setDangTaiThanhToan(false);
    }
  };

  const moHopThoaiThanhToan = (don: any, phuongThucMacDinh?: string) => {
    const method: 'VIETQR' | 'VNPAY' =
      (phuongThucMacDinh || don?.phuongThucThanhToan) === 'VNPAY' ? 'VNPAY' : 'VIETQR';
    setDonDangThanhToan(don);
    setPhuongThucThanhToanLai(method);
    setThongTinThanhToan(null);
    setTrangThaiThanhToan('DANG_CHO');
    setGiayConLai(900);
    setLoiThanhToan('');
    taiThongTinThanhToan(don.maDonHang, method);
  };

  const kiemTraTrangThaiThanhToan = async () => {
    if (!donDangThanhToan?.maDonHang) return;
    try {
      const res = await axiosClient.get(
        `/public/thanh-toan/trang-thai/${donDangThanhToan.maDonHang}`
      );
      const st = res.data?.trangThai;
      const orderSt = res.data?.trangThaiDonHang;
      if (typeof res.data?.conLaiGiay === 'number') {
        setGiayConLai(res.data.conLaiGiay);
      }
      if (st === 'DA_THANH_TOAN' || st === 'THANH_CONG') {
        setTrangThaiThanhToan('DA_THANH_TOAN');
        queryClient.invalidateQueries({ queryKey: ['donHangCuaToi'] });
      } else if (st === 'DA_HUY' || orderSt === 'DA_HUY') {
        setTrangThaiThanhToan('DA_HUY');
        setGiayConLai(0);
        queryClient.invalidateQueries({ queryKey: ['donHangCuaToi'] });
      }
    } catch {
      // Bo qua loi mang tam thoi
    }
  };

  const giaLapThanhToanThanhCong = async () => {
    if (!donDangThanhToan?.maDonHang || dangGiaLapThanhToan) return;
    try {
      setDangGiaLapThanhToan(true);
      await axiosClient.post(
        `/public/thanh-toan/vietqr/gia-lap-thanh-cong/${donDangThanhToan.maDonHang}`
      );
      setTrangThaiThanhToan('DA_THANH_TOAN');
      queryClient.invalidateQueries({ queryKey: ['donHangCuaToi'] });
    } catch (err) {
      setLoiThanhToan(parseAdminError(err, 'Không thể giả lập thanh toán.').message);
    } finally {
      setDangGiaLapThanhToan(false);
    }
  };

  // Dem nguoc thoi gian thanh toan trong modal thanh toan lai
  useEffect(() => {
    const daXong =
      trangThaiThanhToan === 'DA_THANH_TOAN' ||
      trangThaiThanhToan === 'THANH_CONG' ||
      trangThaiThanhToan === 'DA_HUY';
    if (!donDangThanhToan?.maDonHang || daXong) return;

    const tick = setInterval(() => {
      setGiayConLai((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(tick);
  }, [donDangThanhToan?.maDonHang, trangThaiThanhToan]);

  // Tu dong kiem tra trang thai thanh toan moi 4 giay trong modal thanh toan lai
  useEffect(() => {
    const daXong =
      trangThaiThanhToan === 'DA_THANH_TOAN' ||
      trangThaiThanhToan === 'THANH_CONG' ||
      trangThaiThanhToan === 'DA_HUY';
    if (!donDangThanhToan?.maDonHang || daXong) return;

    const timer = setInterval(() => {
      kiemTraTrangThaiThanhToan();
    }, 4000);
    return () => clearInterval(timer);
  }, [donDangThanhToan?.maDonHang, trangThaiThanhToan]);

  const xuLyGuiDanhGia = async () => {
    if (!donDangDanhGia || dangGuiDanhGia) return;
    setLoiDanhGia('');

    if (soSaoChon < 1 || soSaoChon > 5) {
      setLoiDanhGia('Vui lòng chọn số sao từ 1 đến 5.');
      return;
    }
    if (noiDungDanhGia.trim().length > 1000) {
      setLoiDanhGia('Nội dung đánh giá không vượt quá 1000 ký tự.');
      return;
    }

    const laChinhSua = Boolean(donDangDanhGia.daDanhGia);
    try {
      await danhGiaMut.mutateAsync({
        maDonHang: donDangDanhGia.maDonHang,
        soSao: soSaoChon,
        binhLuan: noiDungDanhGia.trim(),
        laChinhSua,
      });
      setDonDangDanhGia(null);
      hienThongBao(
        'success',
        laChinhSua
          ? 'Cập nhật đánh giá thành công!'
          : 'Cảm ơn bạn đã gửi đánh giá cho chuyến đi!'
      );
    } catch (err) {
      setLoiDanhGia(
        parseAdminError(
          err,
          laChinhSua ? 'Không thể cập nhật đánh giá lúc này.' : 'Không thể gửi đánh giá lúc này.'
        ).message
      );
    }
  };

  return (
    <View style={{ gap: 12 }}>
      {thongBao ? (
        <View
          style={[
            styles.oThongBao,
            thongBao.loai === 'success' ? styles.oThongBaoThanhCong : styles.oThongBaoLoi,
          ]}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: '600',
              color: thongBao.loai === 'success' ? '#166534' : '#991b1b',
            }}
          >
            {thongBao.noiDung}
          </Text>
        </View>
      ) : null}

      {/* Bo loc trang thai */}
      <View style={styles.hangLoc}>
        {TAB_TRANG_THAI.map((tab) => {
          const dangChon = boLocTrangThai === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.theLoc, dangChon && styles.theLocDangChon]}
              onPress={() => setBoLocTrangThai(tab.id)}
            >
              <Text style={[styles.chuTheLoc, dangChon && styles.chuTheLocDangChon]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {dangTai ? (
        <View style={{ paddingVertical: 28, alignItems: 'center' }}>
          <ActivityIndicator color="#0f172a" />
        </View>
      ) : danhSachDon.length === 0 ? (
        <View style={styles.theTrong}>
          <Ionicons name="receipt-outline" size={38} color="#cbd5e1" />
          <Text style={styles.chuMo}>Bạn chưa có đơn đặt tour nào trong mục này.</Text>
        </View>
      ) : (
        danhSachDon.map((don) => {
          const daXacNhan = don.trangThai === 'DA_XAC_NHAN';
          const daHuy = don.trangThai === 'DA_HUY';
          return (
            <View key={don.maDonHang} style={styles.theDonHang}>
              <View style={styles.hangDauDon}>
                <Text style={styles.maDon}>Đơn #{don.maDonHang}</Text>
                <View
                  style={[
                    styles.nhanTrangThai,
                    {
                      backgroundColor: daXacNhan
                        ? '#dcfce7'
                        : daHuy
                          ? '#fee2e2'
                          : '#fef3c7',
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11.5,
                      fontWeight: '700',
                      color: daXacNhan ? '#15803d' : daHuy ? '#b91c1c' : '#b45309',
                    }}
                  >
                    {don.tenTrangThai}
                  </Text>
                </View>
              </View>

              <Text style={styles.tenTour}>{don.tenTour}</Text>
              <Text style={styles.chuMo}>
                Khởi hành: {formatDate(don.ngayKhoiHanh)} · {don.tongSoKhach} khách
              </Text>
              <Text style={styles.giaTien}>{formatPrice(Number(don.thanhTien || 0))}</Text>

              {don.daDanhGia && don.danhGia ? (
                <View style={styles.oXemTruocDanhGia}>
                  <Ionicons name="star" size={13} color="#f59e0b" />
                  <Text style={styles.chuSaoXemTruoc}>{don.danhGia.soSao}/5</Text>
                  <Text style={styles.chuBinhLuanXemTruoc} numberOfLines={1}>
                    {don.danhGia.binhLuan ? `“${don.danhGia.binhLuan}”` : 'Không có nhận xét'}
                  </Text>
                </View>
              ) : null}

              <View style={styles.hangNut}>
                {don.trangThai === 'CHO_XU_LY' && (
                  <TouchableOpacity
                    style={styles.nutThanhToan}
                    onPress={() => moHopThoaiThanhToan(don)}
                  >
                    <Ionicons name="card-outline" size={14} color="#ffffff" />
                    <Text style={styles.chuNutThanhToan}>Thanh toán</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.nutVien}
                  disabled={dangTaiChiTiet}
                  onPress={() => moChiTiet(don.maDonHang)}
                >
                  <Text style={styles.chuNutVien}>Chi tiết / Hóa đơn</Text>
                </TouchableOpacity>

                {don.coTheDoiLich && (
                  <TouchableOpacity
                    style={styles.nutXanh}
                    disabled={dangTaiChiTiet}
                    onPress={() => moHopThoaiDoiLich(don.maDonHang)}
                  >
                    <Text style={styles.chuNutXanh}>Đổi lịch</Text>
                  </TouchableOpacity>
                )}

                {don.coTheHuy && (
                  <TouchableOpacity
                    style={styles.nutDo}
                    disabled={dangTaiChiTiet}
                    onPress={() => moHopThoaiHuy(don.maDonHang)}
                  >
                    <Text style={styles.chuNutDo}>Hủy tour</Text>
                  </TouchableOpacity>
                )}

                {don.coTheDanhGia && (
                  <TouchableOpacity
                    style={styles.nutDanhGia}
                    onPress={() => moHopThoaiDanhGia(don)}
                  >
                    <Ionicons name="star" size={13} color="#b45309" />
                    <Text style={styles.chuNutDanhGia}>Đánh giá</Text>
                  </TouchableOpacity>
                )}

                {don.daDanhGia && (
                  <TouchableOpacity
                    style={styles.nhanDaDanhGia}
                    onPress={() => moHopThoaiDanhGia(don)}
                  >
                    <Ionicons name="checkmark-circle" size={13} color="#15803d" />
                    <Text style={styles.chuDaDanhGia}>
                      {don.danhGia?.soSao ? `${don.danhGia.soSao}★ · ` : ''}Xem / Sửa
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })
      )}

      {/* Hop thoai chi tiet & hoa don */}
      <Modal
        visible={Boolean(donChiTiet)}
        animationType="slide"
        onRequestClose={() => setDonChiTiet(null)}
      >
        <View style={styles.manHinhModal}>
          <View style={styles.dauModal}>
            <Text style={styles.tieuDeModal}>Hóa đơn đơn hàng #{donChiTiet?.maDonHang}</Text>
            <TouchableOpacity onPress={() => setDonChiTiet(null)} style={styles.nutDong}>
              <Ionicons name="close" size={20} color="#0f172a" />
            </TouchableOpacity>
          </View>
          {donChiTiet && (
            <ScrollView contentContainerStyle={styles.thanModal}>
              <View style={styles.oThongTin}>
                <Text style={styles.tieuDeO}>{donChiTiet.tenTour}</Text>
                <Text style={styles.chuMo}>Khởi hành: {formatDate(donChiTiet.ngayKhoiHanh)}</Text>
                <Text style={styles.chuMo}>
                  Số khách: {donChiTiet.soLuongNguoiLon} NL, {donChiTiet.soLuongTreEm} TE,{' '}
                  {donChiTiet.soLuongEmBe} EB
                </Text>
                {donChiTiet.ghiChu ? (
                  <Text style={styles.chuMo}>Ghi chú: {donChiTiet.ghiChu}</Text>
                ) : null}
              </View>

              <View style={styles.oThongTin}>
                <Text style={styles.tieuDeO}>Hành khách ({donChiTiet.danhSachHanhKhach?.length || 0})</Text>
                {(donChiTiet.danhSachHanhKhach || []).map((hk: any, idx: number) => (
                  <Text key={hk.maHanhKhach || idx} style={styles.chuNoiDung}>
                    #{idx + 1} {hk.hoTen} ({hk.loaiHanhKhach}) · {formatDate(hk.ngaySinh)} · {hk.gioiTinh}
                    {hk.cccdHoChieu ? ` · ${hk.cccdHoChieu}` : ''}
                  </Text>
                ))}
              </View>

              <View style={styles.oThongTin}>
                <Text style={styles.tieuDeO}>Thanh toán</Text>
                <Text style={styles.chuNoiDung}>Tổng tiền: {formatPrice(Number(donChiTiet.tongTien || 0))}</Text>
                <Text style={[styles.chuNoiDung, { color: '#15803d' }]}>
                  Giảm giá: -{formatPrice(Number(donChiTiet.tienGiam || 0))}
                </Text>
                <Text style={[styles.chuNoiDung, { fontWeight: '800', color: '#dc2626' }]}>
                  Thành tiền: {formatPrice(Number(donChiTiet.thanhTien || 0))}
                </Text>
              </View>

              {donChiTiet.trangThai === 'DA_HUY' && (
                <View style={[styles.oThongTin, { backgroundColor: '#fef2f2', borderColor: '#fecaca' }]}>
                  <Text style={[styles.tieuDeO, { color: '#991b1b' }]}>Thông tin hủy & hoàn tiền</Text>
                  <Text style={styles.chuNoiDung}>Lý do: {donChiTiet.lyDoHuy}</Text>
                  <Text style={styles.chuNoiDung}>
                    Phí phạt: {formatPrice(Number(donChiTiet.tienPhatHuy || 0))} · Hoàn:{' '}
                    {formatPrice(Number(donChiTiet.soTienHoan || 0))}
                  </Text>
                  <Text style={styles.chuNoiDung}>
                    Trạng thái: {donChiTiet.daHoanTien ? 'Đã hoàn tiền' : 'Chờ admin chuyển khoản'}
                  </Text>
                </View>
              )}

              {donChiTiet.trangThai === 'CHO_XU_LY' && (
                <TouchableOpacity
                  style={[styles.nutChinhDam, { backgroundColor: '#16a34a' }]}
                  onPress={() => {
                    const pt = donChiTiet.danhSachThanhToan?.[0]?.phuongThuc;
                    const donTam = donChiTiet;
                    setDonChiTiet(null);
                    moHopThoaiThanhToan(donTam, pt);
                  }}
                >
                  <Text style={styles.chuNutDam}>Thanh toán ngay</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Hop thoai huy tour */}
      <Modal
        visible={Boolean(donDangHuy)}
        animationType="slide"
        onRequestClose={() => setDonDangHuy(null)}
      >
        <View style={styles.manHinhModal}>
          <View style={styles.dauModal}>
            <Text style={[styles.tieuDeModal, { color: '#b91c1c' }]}>
              Hủy tour — Đơn #{donDangHuy?.maDonHang}
            </Text>
            <TouchableOpacity onPress={() => setDonDangHuy(null)} style={styles.nutDong}>
              <Ionicons name="close" size={20} color="#0f172a" />
            </TouchableOpacity>
          </View>

          {donDangHuy && (
            <ScrollView contentContainerStyle={styles.thanModal}>
              <View style={styles.oThongTin}>
                <Text style={styles.tieuDeO}>{donDangHuy.tenTour}</Text>
                <Text style={styles.chuMo}>Khởi hành: {formatDate(donDangHuy.ngayKhoiHanh)}</Text>
                <Text style={styles.chuNoiDung}>
                  Phí phạt dự kiến: {formatPrice(Number(donDangHuy.phiHuyDuKien || 0))}
                </Text>
                <Text style={[styles.chuNoiDung, { color: '#15803d', fontWeight: '700' }]}>
                  Số tiền hoàn dự kiến: {formatPrice(Number(donDangHuy.soTienHoanDuKien || 0))}
                </Text>
              </View>

              {thongBaoLoiHuy ? (
                <View style={[styles.oThongBao, styles.oThongBaoLoi]}>
                  <Text style={{ color: '#991b1b', fontSize: 13 }}>{thongBaoLoiHuy}</Text>
                </View>
              ) : null}

              {donDangHuy.trangThai === 'DA_XAC_NHAN' &&
                Number(donDangHuy.soTienHoanDuKien || 0) > 0 && (
                  <>
                    <Text style={styles.nhan}>Ngân hàng nhận hoàn tiền *</Text>
                    <TextInput
                      style={[styles.oNhap, loiHuy.nganHangHoanTien && styles.oNhapLoi]}
                      value={nganHang}
                      onChangeText={setNganHang}
                      placeholder="Vietcombank, MBBank..."
                    />
                    {loiHuy.nganHangHoanTien ? (
                      <Text style={styles.chuLoi}>{loiHuy.nganHangHoanTien}</Text>
                    ) : null}

                    <Text style={styles.nhan}>Số tài khoản *</Text>
                    <TextInput
                      style={[styles.oNhap, loiHuy.soTaiKhoanHoanTien && styles.oNhapLoi]}
                      value={soTaiKhoan}
                      onChangeText={(t) => setSoTaiKhoan(t.replace(/[^0-9]/g, ''))}
                      keyboardType="numeric"
                      placeholder="6 - 20 chữ số"
                    />
                    {loiHuy.soTaiKhoanHoanTien ? (
                      <Text style={styles.chuLoi}>{loiHuy.soTaiKhoanHoanTien}</Text>
                    ) : null}

                    <Text style={styles.nhan}>Tên chủ tài khoản *</Text>
                    <TextInput
                      style={[styles.oNhap, loiHuy.tenChuTaiKhoan && styles.oNhapLoi]}
                      value={tenChuTaiKhoan}
                      onChangeText={setTenChuTaiKhoan}
                      placeholder="NGUYEN VAN A"
                    />
                    {loiHuy.tenChuTaiKhoan ? (
                      <Text style={styles.chuLoi}>{loiHuy.tenChuTaiKhoan}</Text>
                    ) : null}
                  </>
                )}

              <Text style={styles.nhan}>Lý do hủy tour (tùy chọn)</Text>
              <TextInput
                style={[styles.oNhap, { height: 80, textAlignVertical: 'top' }]}
                value={lyDoHuy}
                onChangeText={setLyDoHuy}
                multiline
                maxLength={1000}
                placeholder="Nhập lý do hủy chuyến đi..."
              />

              <TouchableOpacity
                style={[styles.nutDoDam, dangHuy && { opacity: 0.6 }]}
                onPress={xuLyXacNhanHuy}
                disabled={dangHuy}
              >
                <Text style={styles.chuNutDam}>
                  {dangHuy ? 'Đang xử lý...' : 'Xác nhận hủy tour'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Hop thoai doi lich khoi hanh */}
      <Modal
        visible={Boolean(donDangDoiLich)}
        animationType="slide"
        onRequestClose={() => setDonDangDoiLich(null)}
      >
        <View style={styles.manHinhModal}>
          <View style={styles.dauModal}>
            <Text style={styles.tieuDeModal}>Đổi lịch — Đơn #{donDangDoiLich?.maDonHang}</Text>
            <TouchableOpacity onPress={() => setDonDangDoiLich(null)} style={styles.nutDong}>
              <Ionicons name="close" size={20} color="#0f172a" />
            </TouchableOpacity>
          </View>

          {donDangDoiLich && (
            <ScrollView contentContainerStyle={styles.thanModal}>
              <View style={styles.oThongTin}>
                <Text style={styles.tieuDeO}>{donDangDoiLich.tenTour}</Text>
                <Text style={styles.chuMo}>
                  Lịch cũ: {formatDate(donDangDoiLich.ngayKhoiHanh)} · {donDangDoiLich.tongSoKhach} khách
                </Text>
                <Text style={[styles.chuNoiDung, { color: '#dc2626', fontWeight: '700' }]}>
                  Phí dịch vụ đổi lịch: 200.000 đ
                </Text>
              </View>

              {thongBaoLoiDoi ? (
                <View style={[styles.oThongBao, styles.oThongBaoLoi]}>
                  <Text style={{ color: '#991b1b', fontSize: 13 }}>{thongBaoLoiDoi}</Text>
                </View>
              ) : null}

              {(!donDangDoiLich.lichKhoiHanhThayThe ||
                donDangDoiLich.lichKhoiHanhThayThe.length === 0) ? (
                <View style={styles.oThongTin}>
                  <Text style={styles.chuNoiDung}>
                    Hiện không có lịch khởi hành thay thế nào khác còn đủ chỗ cho tour này.
                  </Text>
                </View>
              ) : (
                <>
                  <Text style={styles.nhan}>Chọn ngày khởi hành mới *</Text>
                  <View style={{ gap: 8 }}>
                    {donDangDoiLich.lichKhoiHanhThayThe.map((lich: any) => {
                      const dangChon = maLichMoiChon === lich.maLichKhoiHanh;
                      return (
                        <TouchableOpacity
                          key={lich.maLichKhoiHanh}
                          style={[styles.mucChonLich, dangChon && styles.mucChonLichDangChon]}
                          onPress={() => setMaLichMoiChon(lich.maLichKhoiHanh)}
                        >
                          <Ionicons
                            name={dangChon ? 'radio-button-on' : 'radio-button-off'}
                            size={18}
                            color={dangChon ? '#0f172a' : '#94a3b8'}
                          />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.chuNoiDung}>
                              {formatDate(lich.ngayKhoiHanh)} → {formatDate(lich.ngayKetThuc)}
                            </Text>
                            <Text style={styles.chuMo}>
                              Còn {lich.soChoConLai} chỗ · {lich.tenKhachSan}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={styles.nhan}>Phương thức thanh toán phí đổi (200.000 đ)</Text>
                  <View style={styles.hangLoc}>
                    {PHUONG_THUC_THANH_TOAN.map((opt) => {
                      const dangChon = phuongThucPhiDoi === opt.id;
                      return (
                        <TouchableOpacity
                          key={opt.id}
                          style={[styles.theLoc, dangChon && styles.theLocDangChon]}
                          onPress={() => setPhuongThucPhiDoi(opt.id)}
                        >
                          <Text
                            style={[
                              styles.chuTheLoc,
                              dangChon && styles.chuTheLocDangChon,
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={styles.nhan}>Cập nhật hành khách (nếu cần)</Text>
                  {hanhKhachDoiLich.map((hk, idx) => (
                    <View key={hk.maHanhKhach || idx} style={styles.oThongTin}>
                      <Text style={styles.tieuDeO}>
                        Hành khách #{idx + 1} ({hk.loaiHanhKhach})
                      </Text>
                      <TextInput
                        style={[styles.oNhap, loiDoiLich[`p_${idx}_hoTen`] && styles.oNhapLoi]}
                        value={hk.hoTen}
                        onChangeText={(v) =>
                          setHanhKhachDoiLich((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, hoTen: v } : it))
                          )
                        }
                        placeholder="Họ và tên"
                      />
                      {loiDoiLich[`p_${idx}_hoTen`] ? (
                        <Text style={styles.chuLoi}>{loiDoiLich[`p_${idx}_hoTen`]}</Text>
                      ) : null}

                      <DatePickerField
                        value={hk.ngaySinh}
                        onChange={(v) =>
                          setHanhKhachDoiLich((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, ngaySinh: v } : it))
                          )
                        }
                        placeholder="Ngày sinh"
                        hasError={Boolean(loiDoiLich[`p_${idx}_ngaySinh`])}
                        minYear={1920}
                        maxYear={new Date().getFullYear()}
                      />
                      {loiDoiLich[`p_${idx}_ngaySinh`] ? (
                        <Text style={styles.chuLoi}>{loiDoiLich[`p_${idx}_ngaySinh`]}</Text>
                      ) : null}

                      <TextInput
                        style={[
                          styles.oNhap,
                          loiDoiLich[`p_${idx}_cccdHoChieu`] && styles.oNhapLoi,
                        ]}
                        value={hk.cccdHoChieu}
                        onChangeText={(v) =>
                          setHanhKhachDoiLich((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, cccdHoChieu: v } : it))
                          )
                        }
                        placeholder="CCCD / Hộ chiếu"
                      />
                      {loiDoiLich[`p_${idx}_cccdHoChieu`] ? (
                        <Text style={styles.chuLoi}>{loiDoiLich[`p_${idx}_cccdHoChieu`]}</Text>
                      ) : null}
                    </View>
                  ))}

                  <Text style={styles.nhan}>Ghi chú</Text>
                  <TextInput
                    style={styles.oNhap}
                    value={ghiChuDoiLich}
                    onChangeText={setGhiChuDoiLich}
                    maxLength={350}
                    placeholder="Ghi chú thêm..."
                  />

                  <TouchableOpacity
                    style={[styles.nutChinhDam, dangDoiLich && { opacity: 0.6 }]}
                    onPress={xuLyXacNhanDoiLich}
                    disabled={dangDoiLich}
                  >
                    <Text style={styles.chuNutDam}>
                      {dangDoiLich ? 'Đang xử lý...' : 'Xác nhận đổi lịch & Thanh toán 200.000 đ'}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Hop thoai danh gia tour hoan thanh */}
      <Modal
        visible={Boolean(donDangDanhGia)}
        animationType="slide"
        onRequestClose={() => setDonDangDanhGia(null)}
      >
        <View style={styles.manHinhModal}>
          <View style={styles.dauModal}>
            <Text style={styles.tieuDeModal}>
              {donDangDanhGia?.daDanhGia ? 'Đánh giá của bạn' : 'Đánh giá chuyến đi'}
            </Text>
            <TouchableOpacity onPress={() => setDonDangDanhGia(null)} style={styles.nutDong}>
              <Ionicons name="close" size={20} color="#0f172a" />
            </TouchableOpacity>
          </View>

          {donDangDanhGia && (
            <ScrollView contentContainerStyle={styles.thanModal}>
              <View style={styles.oThongTin}>
                <Text style={styles.tieuDeO}>{donDangDanhGia.tenTour}</Text>
                <Text style={styles.chuMo}>
                  Đơn #{donDangDanhGia.maDonHang} · Khởi hành: {formatDate(donDangDanhGia.ngayKhoiHanh)}
                </Text>
                {donDangDanhGia.daDanhGia && donDangDanhGia.danhGia?.ngayTao ? (
                  <Text style={styles.chuMo}>
                    Đánh giá gần nhất: {formatDate(donDangDanhGia.danhGia.ngayTao)}
                  </Text>
                ) : null}
              </View>

              {loiDanhGia ? (
                <View style={[styles.oThongBao, styles.oThongBaoLoi]}>
                  <Text style={{ color: '#991b1b', fontSize: 13 }}>{loiDanhGia}</Text>
                </View>
              ) : null}

              <Text style={styles.nhan}>Mức độ hài lòng của bạn *</Text>
              <View style={styles.hangSao}>
                {[1, 2, 3, 4, 5].map((sao) => (
                  <TouchableOpacity key={sao} onPress={() => setSoSaoChon(sao)} style={{ padding: 4 }}>
                    <Ionicons
                      name={sao <= soSaoChon ? 'star' : 'star-outline'}
                      size={32}
                      color={sao <= soSaoChon ? '#f59e0b' : '#cbd5e1'}
                    />
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.nhan}>Nhận xét về tour (tùy chọn)</Text>
              <TextInput
                style={[styles.oNhap, { height: 100, textAlignVertical: 'top' }]}
                value={noiDungDanhGia}
                onChangeText={setNoiDungDanhGia}
                multiline
                maxLength={1000}
                placeholder="Chia sẻ trải nghiệm về lịch trình, hướng dẫn viên, khách sạn..."
              />

              <TouchableOpacity
                style={[styles.nutChinhDam, dangGuiDanhGia && { opacity: 0.6 }]}
                onPress={xuLyGuiDanhGia}
                disabled={dangGuiDanhGia}
              >
                <Text style={styles.chuNutDam}>
                  {dangGuiDanhGia
                    ? donDangDanhGia.daDanhGia
                      ? 'Đang lưu...'
                      : 'Đang gửi...'
                    : donDangDanhGia.daDanhGia
                      ? 'Lưu thay đổi'
                      : 'Gửi đánh giá'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Hop thoai thanh toan lai don hang cho thanh toan */}
      <Modal
        visible={Boolean(donDangThanhToan)}
        animationType="slide"
        onRequestClose={() => setDonDangThanhToan(null)}
      >
        <View style={styles.manHinhModal}>
          <View style={styles.dauModal}>
            <Text style={styles.tieuDeModal}>
              Thanh toán đơn #{donDangThanhToan?.maDonHang}
            </Text>
            <TouchableOpacity onPress={() => setDonDangThanhToan(null)} style={styles.nutDong}>
              <Ionicons name="close" size={20} color="#0f172a" />
            </TouchableOpacity>
          </View>

          {donDangThanhToan && (() => {
            const daThanhToan =
              trangThaiThanhToan === 'DA_THANH_TOAN' || trangThaiThanhToan === 'THANH_CONG';
            const daHetHan = trangThaiThanhToan === 'DA_HUY';
            const phut = Math.floor(Math.max(0, giayConLai) / 60);
            const giay = Math.max(0, giayConLai) % 60;
            const chuDemNguoc = `${String(phut).padStart(2, '0')}:${String(giay).padStart(2, '0')}`;

            return (
              <ScrollView contentContainerStyle={styles.thanModal}>
                <View style={styles.oThongTin}>
                  <Text style={styles.tieuDeO}>{donDangThanhToan.tenTour}</Text>
                  <Text style={styles.giaTien}>
                    {formatPrice(Number(thongTinThanhToan?.soTien ?? donDangThanhToan.thanhTien ?? 0))}
                  </Text>
                  {!daThanhToan && !daHetHan && (
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: '700',
                        color: giayConLai <= 180 ? '#b91c1c' : '#b45309',
                      }}
                    >
                      Thời gian thanh toán còn lại: {chuDemNguoc}
                    </Text>
                  )}
                </View>

                {loiThanhToan ? (
                  <View style={[styles.oThongBao, styles.oThongBaoLoi]}>
                    <Text style={{ color: '#991b1b', fontSize: 13 }}>{loiThanhToan}</Text>
                  </View>
                ) : null}

                {daThanhToan ? (
                  <View style={[styles.oThongTin, { alignItems: 'center', paddingVertical: 20, gap: 8 }]}>
                    <Ionicons name="checkmark-circle" size={48} color="#15803d" />
                    <Text style={[styles.tieuDeO, { color: '#15803d', fontSize: 17 }]}>
                      Thanh toán thành công!
                    </Text>
                    <Text style={[styles.chuMo, { textAlign: 'center' }]}>
                      Đơn hàng #{donDangThanhToan.maDonHang} đã được xác nhận.
                    </Text>
                    <TouchableOpacity
                      style={[styles.nutChinhDam, { width: '100%' }]}
                      onPress={() => setDonDangThanhToan(null)}
                    >
                      <Text style={styles.chuNutDam}>Đóng</Text>
                    </TouchableOpacity>
                  </View>
                ) : daHetHan ? (
                  <View style={[styles.oThongTin, { alignItems: 'center', paddingVertical: 20, gap: 8 }]}>
                    <Ionicons name="close-circle" size={48} color="#dc2626" />
                    <Text style={[styles.tieuDeO, { color: '#dc2626', fontSize: 16 }]}>
                      Đơn hàng đã hết hạn thanh toán
                    </Text>
                    <Text style={[styles.chuMo, { textAlign: 'center' }]}>
                      Đơn hàng #{donDangThanhToan.maDonHang} đã tự động hủy do quá thời hạn 15 phút.
                    </Text>
                    <TouchableOpacity
                      style={[styles.nutChinhDam, { width: '100%' }]}
                      onPress={() => setDonDangThanhToan(null)}
                    >
                      <Text style={styles.chuNutDam}>Đóng</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <>
                    <Text style={styles.nhan}>Chọn phương thức thanh toán</Text>
                    <View style={styles.hangLoc}>
                      {([
                        { id: 'VIETQR', label: 'Chuyển khoản VietQR' },
                        { id: 'VNPAY', label: 'Cổng VNPay' },
                      ] as const).map((opt) => {
                        const dangChon = phuongThucThanhToanLai === opt.id;
                        return (
                          <TouchableOpacity
                            key={opt.id}
                            style={[styles.theLoc, dangChon && styles.theLocDangChon]}
                            onPress={() => {
                              setPhuongThucThanhToanLai(opt.id);
                              taiThongTinThanhToan(donDangThanhToan.maDonHang, opt.id);
                            }}
                          >
                            <Text style={[styles.chuTheLoc, dangChon && styles.chuTheLocDangChon]}>
                              {opt.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    {dangTaiThanhToan ? (
                      <View style={{ paddingVertical: 28, alignItems: 'center' }}>
                        <ActivityIndicator size="large" color="#0f172a" />
                        <Text style={[styles.chuMo, { marginTop: 8 }]}>
                          Đang tải thông tin thanh toán...
                        </Text>
                      </View>
                    ) : phuongThucThanhToanLai === 'VNPAY' && thongTinThanhToan?.paymentUrl ? (
                      <View style={styles.oThongTin}>
                        <Text style={styles.tieuDeO}>Thanh toán qua cổng VNPay</Text>
                        <Text style={styles.chuMo}>
                          Nhấn nút bên dưới để mở cổng thanh toán VNPay. Sau khi thanh toán xong, ứng dụng sẽ tự động cập nhật trạng thái đơn hàng.
                        </Text>
                        <TouchableOpacity
                          style={styles.nutChinhDam}
                          onPress={() => Linking.openURL(thongTinThanhToan.paymentUrl)}
                        >
                          <Text style={styles.chuNutDam}>Mở trang thanh toán VNPay</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.nutVien, { alignItems: 'center', paddingVertical: 11 }]}
                          onPress={kiemTraTrangThaiThanhToan}
                        >
                          <Text style={styles.chuNutVien}>Kiểm tra trạng thái thanh toán</Text>
                        </TouchableOpacity>
                      </View>
                    ) : thongTinThanhToan?.qrUrl ? (
                      <View style={[styles.oThongTin, { alignItems: 'center', gap: 10 }]}>
                        <Text style={styles.tieuDeO}>Quét mã VietQR để thanh toán</Text>
                        <Image
                          source={{ uri: thongTinThanhToan.qrUrl }}
                          style={{ width: 220, height: 220, borderRadius: 10, backgroundColor: '#f8fafc' }}
                          resizeMode="contain"
                        />
                        <View style={{ width: '100%', gap: 4 }}>
                          <Text style={styles.chuNoiDung}>
                            Ngân hàng: <Text style={{ fontWeight: '700' }}>{thongTinThanhToan.bankId || 'MB'}</Text>
                          </Text>
                          <Text style={styles.chuNoiDung}>
                            Số tài khoản: <Text style={{ fontWeight: '700' }}>{thongTinThanhToan.accountNo || '040905300905'}</Text>
                          </Text>
                          <Text style={styles.chuNoiDung}>
                            Chủ tài khoản: <Text style={{ fontWeight: '700' }}>{thongTinThanhToan.accountName || 'LE THE ANH'}</Text>
                          </Text>
                          <Text style={styles.chuNoiDung}>
                            Số tiền: <Text style={{ fontWeight: '700', color: '#dc2626' }}>{formatPrice(Number(thongTinThanhToan.soTien || 0))}</Text>
                          </Text>
                          <Text style={styles.chuNoiDung}>
                            Nội dung CK: <Text style={{ fontWeight: '700' }}>{thongTinThanhToan.noiDung}</Text>
                          </Text>
                        </View>
                        <Text style={[styles.chuMo, { textAlign: 'center' }]}>
                          Hệ thống tự động kiểm tra trạng thái thanh toán mỗi 4 giây...
                        </Text>
                        <TouchableOpacity
                          style={[
                            styles.nutVien,
                            { width: '100%', alignItems: 'center', paddingVertical: 11 },
                            dangGiaLapThanhToan && { opacity: 0.6 },
                          ]}
                          disabled={dangGiaLapThanhToan}
                          onPress={giaLapThanhToanThanhCong}
                        >
                          <Text style={styles.chuNutVien}>
                            {dangGiaLapThanhToan ? 'Đang xử lý...' : 'Giả lập thanh toán thành công (Demo)'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    ) : null}
                  </>
                )}
              </ScrollView>
            );
          })()}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  oThongBao: { padding: 10, borderRadius: 10, borderWidth: 1 },
  oThongBaoThanhCong: { backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' },
  oThongBaoLoi: { backgroundColor: '#fef2f2', borderColor: '#fecaca' },
  hangLoc: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  theLoc: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  theLocDangChon: { backgroundColor: '#0f172a', borderColor: '#0f172a' },
  chuTheLoc: { fontSize: 12.5, fontWeight: '600', color: '#334155' },
  chuTheLocDangChon: { color: '#ffffff' },
  theTrong: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  theDonHang: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    gap: 6,
  },
  hangDauDon: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  maDon: { fontSize: 14, fontWeight: '800', color: '#0f172a' },
  nhanTrangThai: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  tenTour: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  chuMo: { fontSize: 12.5, color: '#64748b' },
  chuNoiDung: { fontSize: 13.5, color: '#0f172a' },
  giaTien: { fontSize: 16, fontWeight: '800', color: '#dc2626', marginTop: 2 },
  hangNut: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  nutVien: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  chuNutVien: { fontSize: 12.5, fontWeight: '600', color: '#0f172a' },
  nutThanhToan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#16a34a',
  },
  chuNutThanhToan: { fontSize: 12.5, fontWeight: '700', color: '#ffffff' },
  nutXanh: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bfdbfe',
    backgroundColor: '#eff6ff',
  },
  chuNutXanh: { fontSize: 12.5, fontWeight: '600', color: '#1d4ed8' },
  nutDo: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
    backgroundColor: '#fef2f2',
  },
  chuNutDo: { fontSize: 12.5, fontWeight: '600', color: '#dc2626' },
  nutDanhGia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fde68a',
    backgroundColor: '#fffbeb',
  },
  chuNutDanhGia: { fontSize: 12.5, fontWeight: '700', color: '#b45309' },
  nhanDaDanhGia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    backgroundColor: '#f0fdf4',
  },
  chuDaDanhGia: { fontSize: 12, fontWeight: '600', color: '#15803d' },
  oXemTruocDanhGia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
    marginTop: 2,
  },
  chuSaoXemTruoc: { fontSize: 12, fontWeight: '700', color: '#d97706' },
  chuBinhLuanXemTruoc: { flex: 1, fontSize: 12, color: '#475569' },
  hangSao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  manHinhModal: { flex: 1, backgroundColor: '#f8fafc' },
  dauModal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tieuDeModal: { fontSize: 17, fontWeight: '800', color: '#0f172a' },
  nutDong: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thanModal: { padding: 16, gap: 10, paddingBottom: 40 },
  oThongTin: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 12,
    gap: 6,
  },
  tieuDeO: { fontSize: 14.5, fontWeight: '700', color: '#0f172a' },
  nhan: { fontSize: 13, fontWeight: '600', color: '#334155', marginTop: 6 },
  oNhap: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0f172a',
  },
  oNhapLoi: { borderColor: '#dc2626', backgroundColor: '#fef2f2' },
  chuLoi: { color: '#dc2626', fontSize: 12 },
  mucChonLich: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  mucChonLichDangChon: { borderColor: '#0f172a', backgroundColor: '#f8fafc' },
  nutChinhDam: {
    marginTop: 10,
    backgroundColor: '#0f172a',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  nutDoDam: {
    marginTop: 10,
    backgroundColor: '#dc2626',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  chuNutDam: { color: '#ffffff', fontWeight: '700', fontSize: 14.5 },
});
