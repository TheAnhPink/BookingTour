import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { apiLayCaNhan } from '../api/authApi';
import axiosClient from '../api/axiosClient';
import { useGioHang, useXoaKhoiGio } from '../hooks/useGioHang';
import { formatDate, formatPrice } from '../utils/tourUtils';
import { parseAdminError } from '../utils/adminUtils';
import DatePickerField from '../components/common/DatePickerField';

type PassengerType = 'NGUOI_LON' | 'TRE_EM' | 'EM_BE';
type PaymentMethod = 'CHUYEN_KHOAN' | 'VNPAY';

interface PassengerForm {
  hoTen: string;
  loaiHanhKhach: PassengerType;
  ngaySinh: string;
  gioiTinh: 'Nam' | 'Nữ' | 'Khác';
  cccdHoChieu: string;
}

interface BookingItem {
  maLichKH: number;
  tenTour: string;
  ngayKhoiHanh?: string;
  soChoConLai?: number;
  giaNguoiLon: number;
  giaTreEm: number;
  giaEmBe: number;
  soLuongNguoiLon: number;
  soLuongTreEm: number;
  soLuongEmBe: number;
}

interface ActivePromo {
  maKhuyenMai: number;
  tenChuongTrinh: string;
  moTa?: string;
  loaiGiamGia: string;
  giaTriGiam: number;
  giamToiDa?: number | null;
  ngayBatDau?: string | null;
  ngayKetThuc?: string | null;
  soLuongToiDa?: number | null;
  soLuongDaDung?: number | null;
}

const PASSENGER_LABEL: Record<PassengerType, string> = {
  NGUOI_LON: 'Người lớn',
  TRE_EM: 'Trẻ em',
  EM_BE: 'Em bé',
};

const GENDER_OPTIONS: Array<'Nam' | 'Nữ' | 'Khác'> = ['Nam', 'Nữ', 'Khác'];

function normalizeDateInput(raw: any): string {
  if (!raw) return '';
  const str = String(raw).trim();
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(str);
  return match ? match[1] : '';
}

function buildPassengerList(
  adults: number,
  children: number,
  babies: number,
  prev: PassengerForm[],
  bookerIsFirst: boolean,
  bookerProfile: { hoTen: string; ngaySinh: string; cccdHoChieu: string }
): PassengerForm[] {
  const types: PassengerType[] = [
    ...Array(Math.max(0, adults)).fill('NGUOI_LON'),
    ...Array(Math.max(0, children)).fill('TRE_EM'),
    ...Array(Math.max(0, babies)).fill('EM_BE'),
  ];

  return types.map((type, idx) => {
    const existing = prev[idx];
    if (idx === 0 && type === 'NGUOI_LON' && bookerIsFirst) {
      return {
        hoTen: existing?.hoTen || bookerProfile.hoTen || '',
        loaiHanhKhach: type,
        ngaySinh: existing?.ngaySinh || bookerProfile.ngaySinh || '',
        gioiTinh: existing?.gioiTinh || 'Nam',
        cccdHoChieu: existing?.cccdHoChieu || bookerProfile.cccdHoChieu || '',
      };
    }

    if (existing && existing.loaiHanhKhach === type) {
      return existing;
    }

    return {
      hoTen: '',
      loaiHanhKhach: type,
      ngaySinh: '',
      gioiTinh: 'Nam',
      cccdHoChieu: '',
    };
  });
}

function isPastDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`;
  return dateStr < todayStr;
}

export default function CheckoutScreen({ route, navigation }: any) {
  const params = route.params || {};
  const { tuGioHang } = params;
  const { user, capNhatUserLocal } = useAuth();
  const { data: cartItems = [], isLoading: loadingCart } = useGioHang();
  const xoaKhoiGioMut = useXoaKhoiGio();

  // Nếu đi từ giỏ hàng và có nhiều tour, cho phép chọn tour cần đặt
  const [selectedCartIndex, setSelectedCartIndex] = useState(0);

  // Thông tin người đặt (tự động lấy từ tài khoản đang đăng nhập)
  const [contactName, setContactName] = useState(user?.hoTen || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState(user?.soDienThoai || '');
  const [bookerBirthDate, setBookerBirthDate] = useState(normalizeDateInput(user?.ngaySinh));
  const [bookerCccd, setBookerCccd] = useState(user?.cccdHoChieu || '');
  const [bookerIsFirst, setBookerIsFirst] = useState(true);

  // Danh sách hành khách, khuyến mãi, thanh toán
  const [passengers, setPassengers] = useState<PassengerForm[]>([]);
  const [promos, setPromos] = useState<ActivePromo[]>([]);
  const [selectedPromoId, setSelectedPromoId] = useState<number | null>(null);
  const [promoDropdownOpen, setPromoDropdownOpen] = useState(false);
  const [promoSearch, setPromoSearch] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CHUYEN_KHOAN');
  const [ghiChu, setGhiChu] = useState('');

  // Trạng thái submit & thanh toán
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  const [paymentInfo, setPaymentInfo] = useState<any>(null);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string>('DANG_CHO');
  const [secondsLeft, setSecondsLeft] = useState<number>(900);
  const [simulating, setSimulating] = useState(false);

  // Lấy lại thông tin người dùng mới nhất từ backend khi vào màn hình đặt tour
  useEffect(() => {
    if (!user) return;
    let active = true;
    apiLayCaNhan()
      .then((res: any) => {
        if (!active) return;
        const fresh = res?.data ?? res;
        if (!fresh) return;
        capNhatUserLocal(fresh);
        setContactName((prev: string) => prev || fresh.hoTen || '');
        setContactEmail((prev: string) => prev || fresh.email || '');
        setContactPhone((prev: string) => prev || fresh.soDienThoai || '');
        const bDate = normalizeDateInput(fresh.ngaySinh);
        setBookerBirthDate(bDate);
        setBookerCccd(fresh.cccdHoChieu || '');
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Tải danh sách khuyến mãi và chỉ giữ lại các chương trình đủ điều kiện hiệu lực
  useEffect(() => {
    let active = true;
    axiosClient
      .get('/khuyen-mai/active')
      .then((res: any) => {
        if (!active) return;
        const rawList: ActivePromo[] = Array.isArray(res?.data) ? res.data : [];
        const nowMs = Date.now();
        const eligible = rawList.filter((km) => {
          if (km.ngayBatDau) {
            const startMs = new Date(km.ngayBatDau).getTime();
            if (!Number.isNaN(startMs) && nowMs < startMs) return false;
          }
          if (km.ngayKetThuc) {
            const endMs = new Date(km.ngayKetThuc).getTime();
            if (!Number.isNaN(endMs) && nowMs > endMs) return false;
          }
          if (
            km.soLuongToiDa != null &&
            km.soLuongDaDung != null &&
            Number(km.soLuongDaDung) >= Number(km.soLuongToiDa)
          ) {
            return false;
          }
          return Number(km.giaTriGiam || 0) > 0;
        });
        setPromos(eligible);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Xác định tour đang đặt (từ DetailScreen hoặc từ Giỏ hàng)
  const activeItem: BookingItem | null = useMemo(() => {
    if (tuGioHang) {
      if (!cartItems || cartItems.length === 0) return null;
      const requestedId = params.maLichKhoiHanh ? Number(params.maLichKhoiHanh) : null;
      const matchedItem = requestedId
        ? cartItems.find((i: any) => Number(i.maLichKhoiHanh ?? i.maLichKH) === requestedId)
        : null;
      const safeIdx = selectedCartIndex < cartItems.length ? selectedCartIndex : 0;
      const item = matchedItem || cartItems[safeIdx];
      if (!item) return null;
      return {
        maLichKH: Number(item.maLichKhoiHanh ?? item.maLichKH),
        tenTour: item.tenTour || 'Tour du lịch',
        ngayKhoiHanh: item.ngayKhoiHanh,
        soChoConLai: item.soChoConLai,
        giaNguoiLon: Number(item.giaNguoiLon || 0),
        giaTreEm: Number(item.giaTreEm || 0),
        giaEmBe: Number(item.giaEmBe || 0),
        soLuongNguoiLon: Number(item.soLuongNguoiLon || 0),
        soLuongTreEm: Number(item.soLuongTreEm || 0),
        soLuongEmBe: Number(item.soLuongEmBe || 0),
      };
    }

    if (!params.maLichKhoiHanh) return null;
    const giaNL = Number(params.giaNguoiLon || 0);
    return {
      maLichKH: Number(params.maLichKhoiHanh),
      tenTour: params.tenTour || `Lịch khởi hành #${params.maLichKhoiHanh}`,
      ngayKhoiHanh: params.ngayKhoiHanh,
      soChoConLai: params.soChoConLai,
      giaNguoiLon: giaNL,
      giaTreEm: Number(params.giaTreEm ?? giaNL * 0.75),
      giaEmBe: Number(params.giaEmBe ?? giaNL * 0.25),
      soLuongNguoiLon: Number(params.soLuongNguoiLon ?? 1),
      soLuongTreEm: Number(params.soLuongTreEm ?? 0),
      soLuongEmBe: Number(params.soLuongEmBe ?? 0),
    };
  }, [tuGioHang, cartItems, selectedCartIndex, params]);

  // Đồng bộ danh sách hành khách theo số lượng khách và thông tin người đặt
  useEffect(() => {
    if (!activeItem) return;
    setPassengers((prev) =>
      buildPassengerList(
        activeItem.soLuongNguoiLon,
        activeItem.soLuongTreEm,
        activeItem.soLuongEmBe,
        prev,
        bookerIsFirst,
        {
          hoTen: contactName,
          ngaySinh: bookerBirthDate,
          cccdHoChieu: bookerCccd,
        }
      )
    );
  }, [
    activeItem?.maLichKH,
    activeItem?.soLuongNguoiLon,
    activeItem?.soLuongTreEm,
    activeItem?.soLuongEmBe,
    contactName,
    bookerBirthDate,
    bookerCccd,
    bookerIsFirst,
  ]);

  // Bật/tắt "Người đặt là hành khách #1"
  const handleToggleBookerIsFirst = (checked: boolean) => {
    setBookerIsFirst(checked);
    setPassengers((prev) => {
      if (prev.length === 0 || prev[0].loaiHanhKhach !== 'NGUOI_LON') return prev;
      const updated = [...prev];
      if (checked) {
        updated[0] = {
          ...updated[0],
          hoTen: contactName,
          ngaySinh: bookerBirthDate,
          cccdHoChieu: bookerCccd,
        };
      } else {
        updated[0] = {
          ...updated[0],
          hoTen: '',
          ngaySinh: '',
          cccdHoChieu: '',
        };
      }
      return updated;
    });
  };

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updatePassenger = (index: number, field: keyof PassengerForm, value: string) => {
    clearFieldError(`p_${index}_${field}`);
    setPassengers((prev) =>
      prev.map((p, idx) => (idx === index ? { ...p, [field]: value } : p))
    );
  };

  // Tính tạm tính, giảm giá dự kiến và tổng thanh toán
  const priceSummary = useMemo(() => {
    if (!activeItem) return { subtotal: 0, discount: 0, total: 0 };
    const subtotal =
      activeItem.soLuongNguoiLon * activeItem.giaNguoiLon +
      activeItem.soLuongTreEm * activeItem.giaTreEm +
      activeItem.soLuongEmBe * activeItem.giaEmBe;

    let discount = 0;
    const promo = promos.find((p) => p.maKhuyenMai === selectedPromoId);
    if (promo && subtotal > 0) {
      const isPercent =
        promo.loaiGiamGia === 'PHAN_TRAM' ||
        String(promo.loaiGiamGia).toLowerCase().includes('phần trăm');
      if (isPercent) {
        discount = Math.round((subtotal * Number(promo.giaTriGiam || 0)) / 100);
        if (promo.giamToiDa && discount > Number(promo.giamToiDa)) {
          discount = Number(promo.giamToiDa);
        }
      } else {
        discount = Number(promo.giaTriGiam || 0);
      }
      if (discount > subtotal) discount = subtotal;
    }

    return {
      subtotal,
      discount,
      total: Math.max(0, subtotal - discount),
    };
  }, [activeItem, promos, selectedPromoId]);

  // Kiểm tra dữ liệu trước khi gửi lên backend (ghi nhận lỗi chi tiết cho từng ô)
  const validateForm = (): string | null => {
    const errs: Record<string, string> = {};
    if (!activeItem) return 'Không tìm thấy thông tin tour cần đặt.';

    const cName = contactName.trim();
    const cEmail = contactEmail.trim();
    const cPhone = contactPhone.trim();

    if (cName.length < 2 || !/^[\p{L}\s]+$/u.test(cName)) {
      errs.contactName = 'Vui lòng nhập họ tên người đặt hợp lệ (ít nhất 2 ký tự chữ).';
    }
    if (cEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cEmail)) {
      errs.contactEmail = 'Email không đúng định dạng.';
    }
    if (!cPhone) {
      errs.contactPhone = 'Vui lòng nhập số điện thoại liên hệ.';
    } else if (!/^0[0-9]{9}$/.test(cPhone)) {
      errs.contactPhone = 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.';
    }

    if (passengers.length === 0) {
      setFieldErrors(errs);
      return 'Đơn hàng phải có ít nhất 1 hành khách.';
    }

    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      const name = p.hoTen.trim();
      if (name.length < 2 || !/^[\p{L}\s]+$/u.test(name)) {
        errs[`p_${i}_hoTen`] = 'Họ tên phải có ít nhất 2 ký tự và chỉ chứa chữ cái.';
      }
      if (!p.ngaySinh || !isPastDate(p.ngaySinh)) {
        errs[`p_${i}_ngaySinh`] = 'Vui lòng chọn ngày sinh hợp lệ trong quá khứ.';
      }
      const cccd = p.cccdHoChieu.trim().toUpperCase();
      if (p.loaiHanhKhach === 'NGUOI_LON' && !cccd) {
        errs[`p_${i}_cccdHoChieu`] = 'Người lớn bắt buộc nhập CCCD (12 số) hoặc Hộ chiếu.';
      } else if (cccd && !/^([0-9]{12}|[A-Z][0-9]{7,8})$/.test(cccd)) {
        errs[`p_${i}_cccdHoChieu`] = 'CCCD phải gồm 12 chữ số hoặc Hộ chiếu dạng 1 chữ cái + 7-8 số.';
      }
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      return 'Vui lòng kiểm tra và sửa các ô bị báo lỗi bên trên trước khi đặt tour.';
    }
    return null;
  };

  // Gửi yêu cầu đặt tour thật lên Backend POST /api/dat-tour
  const handleSubmit = async () => {
    setErrorMsg('');
    const validationErr = validateForm();
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }
    if (!activeItem || submitting) return;

    const noteParts = [
      `Người đặt: ${contactName.trim()}`,
      `SĐT: ${contactPhone.trim()}`,
      contactEmail.trim() ? `Email: ${contactEmail.trim()}` : '',
      ghiChu.trim() ? `Ghi chú: ${ghiChu.trim()}` : '',
    ].filter(Boolean);

    const payload = {
      maLichKH: activeItem.maLichKH,
      danhSachHanhKhach: passengers.map((p) => ({
        hoTen: p.hoTen.trim(),
        loaiHanhKhach: p.loaiHanhKhach,
        ngaySinh: p.ngaySinh,
        gioiTinh: p.gioiTinh,
        cccdHoChieu: p.cccdHoChieu.trim().toUpperCase(),
      })),
      maKhuyenMai: selectedPromoId,
      ghiChu: noteParts.join(' | '),
      phuongThucThanhToan: paymentMethod,
    };

    try {
      setSubmitting(true);
      const res = await axiosClient.post('/dat-tour', payload);
      const order = res.data;
      setCreatedOrder(order);

      // Nếu đặt từ giỏ hàng thì xóa tour vừa đặt khỏi giỏ
      if (tuGioHang) {
        try {
          await xoaKhoiGioMut.mutateAsync(activeItem.maLichKH);
        } catch {
          // Không chặn luồng thanh toán nếu xóa giỏ gặp lỗi nhẹ
        }
      }

      // Khởi tạo thông tin thanh toán (VietQR hoặc VNPay)
      setLoadingPayment(true);
      const payType = paymentMethod === 'VNPAY' ? 'VNPAY' : 'VIETQR';
      const apiBase = String(axiosClient.defaults.baseURL || '').replace(/\/+$/, '');
      const vnPayReturnPage =
        payType === 'VNPAY' && apiBase ? `${apiBase}/public/thanh-toan/vnpay/return-page` : undefined;
      const payRes = await axiosClient.get(
        `/public/thanh-toan/khoi-tao/${order.maDonHang}`,
        {
          params: vnPayReturnPage
            ? { phuongThuc: payType, returnUrl: vnPayReturnPage }
            : { phuongThuc: payType },
        }
      );
      setPaymentInfo(payRes.data);
      setPaymentStatus(payRes.data?.trangThai || 'DANG_CHO');
      if (typeof payRes.data?.conLaiGiay === 'number') {
        setSecondsLeft(payRes.data.conLaiGiay);
      }
    } catch (err: any) {
      setErrorMsg(parseAdminError(err, 'Không thể đặt tour. Vui lòng kiểm tra lại thông tin.').message);
    } finally {
      setSubmitting(false);
      setLoadingPayment(false);
    }
  };

  // Dong ho dem nguoc 15 phut (cho ca VietQR va VNPay)
  useEffect(() => {
    const isDone =
      paymentStatus === 'DA_THANH_TOAN' ||
      paymentStatus === 'THANH_CONG' ||
      paymentStatus === 'DA_HUY';
    if (!createdOrder?.maDonHang || isDone) return;

    const tick = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(tick);
  }, [createdOrder?.maDonHang, paymentStatus]);

  // Tự động kiểm tra trạng thái thanh toán mỗi 4 giây (cho cả VietQR và VNPay)
  useEffect(() => {
    const isDone =
      paymentStatus === 'DA_THANH_TOAN' ||
      paymentStatus === 'THANH_CONG' ||
      paymentStatus === 'DA_HUY';
    if (!createdOrder?.maDonHang || isDone) return;

    const timer = setInterval(async () => {
      try {
        const res = await axiosClient.get(
          `/public/thanh-toan/trang-thai/${createdOrder.maDonHang}`
        );
        const st = res.data?.trangThai;
        const orderSt = res.data?.trangThaiDonHang;
        if (typeof res.data?.conLaiGiay === 'number') {
          setSecondsLeft(res.data.conLaiGiay);
        }
        if (st === 'DA_THANH_TOAN' || st === 'THANH_CONG') {
          setPaymentStatus('DA_THANH_TOAN');
        } else if (st === 'DA_HUY' || orderSt === 'DA_HUY') {
          setPaymentStatus('DA_HUY');
        }
      } catch {
        // Bỏ qua lỗi mạng tạm thời khi polling
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [createdOrder?.maDonHang, paymentStatus]);

  const handleCheckPaymentStatus = async () => {
    if (!createdOrder?.maDonHang) return;
    try {
      const res = await axiosClient.get(
        `/public/thanh-toan/trang-thai/${createdOrder.maDonHang}`
      );
      const st = res.data?.trangThai;
      const orderSt = res.data?.trangThaiDonHang;
      if (typeof res.data?.conLaiGiay === 'number') {
        setSecondsLeft(res.data.conLaiGiay);
      }
      if (st === 'DA_THANH_TOAN' || st === 'THANH_CONG') {
        setPaymentStatus('DA_THANH_TOAN');
      } else if (st === 'DA_HUY' || orderSt === 'DA_HUY') {
        setPaymentStatus('DA_HUY');
      }
    } catch {
      // Bỏ qua lỗi mạng tạm thời
    }
  };

  const handleSimulateSuccess = async () => {
    if (!createdOrder?.maDonHang || simulating) return;
    try {
      setSimulating(true);
      await axiosClient.post(
        `/public/thanh-toan/vietqr/gia-lap-thanh-cong/${createdOrder.maDonHang}`
      );
      setPaymentStatus('DA_THANH_TOAN');
    } catch (err) {
      setErrorMsg(parseAdminError(err, 'Không thể giả lập thanh toán.').message);
    } finally {
      setSimulating(false);
    }
  };

  const goHome = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'MainTabs' }],
    });
  };

  // Chưa đăng nhập
  if (!user) {
    return (
      <View style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Đặt tour</Text>
          <View style={{ width: 34 }} />
        </View>
        <View style={styles.centeredBox}>
          <Ionicons name="lock-closed-outline" size={48} color="#94a3b8" />
          <Text style={styles.emptyTitle}>Vui lòng đăng nhập để đặt tour</Text>
          <Text style={styles.emptySub}>
            Thông tin cá nhân của bạn sẽ được tự động điền khi đăng nhập.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.primaryBtnText}>Đi đến Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Bước 2: Đã tạo đơn hàng -> hiển thị màn hình Thanh toán
  if (createdOrder) {
    const isPaid = paymentStatus === 'DA_THANH_TOAN' || paymentStatus === 'THANH_CONG';
    const isExpired = paymentStatus === 'DA_HUY';
    const mins = Math.floor(Math.max(0, secondsLeft) / 60);
    const secs = Math.max(0, secondsLeft) % 60;
    const countdownText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    return (
      <View style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity onPress={goHome} style={styles.backBtn}>
            <Ionicons name="home-outline" size={20} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Thanh toán đơn hàng #{createdOrder.maDonHang}</Text>
          <View style={{ width: 34 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.maxWidthWrap}>
            <View style={[styles.card, isPaid ? styles.paidCard : undefined]}>
              <View style={styles.statusRow}>
                <Ionicons
                  name={isPaid ? 'checkmark-circle' : isExpired ? 'close-circle' : 'time-outline'}
                  size={28}
                  color={isPaid ? '#15803d' : isExpired ? '#dc2626' : '#d97706'}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>
                    {isPaid
                      ? 'Thanh toán thành công!'
                      : isExpired
                      ? 'Đơn hàng đã hết hạn thanh toán (15 phút)'
                      : 'Đặt tour thành công - Chờ thanh toán'}
                  </Text>
                  <Text style={styles.mutedText}>
                    Mã đơn hàng: #{createdOrder.maDonHang}
                    {!isPaid && !isExpired ? ` · Còn lại: ${countdownText}` : ''}
                  </Text>
                </View>
              </View>

              <View style={styles.summaryDivider} />

              <View style={styles.summaryLine}>
                <Text style={styles.mutedText}>Tổng tiền tour</Text>
                <Text style={styles.valueText}>{formatPrice(createdOrder.tongTien)}</Text>
              </View>
              {Number(createdOrder.tienGiam || 0) > 0 && (
                <View style={styles.summaryLine}>
                  <Text style={styles.mutedText}>Giảm giá</Text>
                  <Text style={[styles.valueText, { color: '#15803d' }]}>
                    -{formatPrice(createdOrder.tienGiam)}
                  </Text>
                </View>
              )}
              <View style={styles.summaryLine}>
                <Text style={styles.totalLabel}>Thành tiền</Text>
                <Text style={styles.totalValue}>{formatPrice(createdOrder.thanhTien)}</Text>
              </View>
            </View>

            {!isPaid && !isExpired && (
              <View style={styles.card}>
                {loadingPayment ? (
                  <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                    <ActivityIndicator size="large" color="#0f172a" />
                    <Text style={[styles.mutedText, { marginTop: 10 }]}>
                      Đang khởi tạo thông tin thanh toán...
                    </Text>
                  </View>
                ) : paymentMethod === 'VNPAY' && paymentInfo?.paymentUrl ? (
                  <View style={{ gap: 12 }}>
                    <Text style={styles.cardTitle}>Thanh toán qua cổng VNPay</Text>
                    <Text style={styles.mutedText}>
                      Nhấn nút bên dưới để mở cổng thanh toán VNPay cho đơn hàng #{createdOrder.maDonHang}. Sau khi hoàn tất, ứng dụng sẽ tự động cập nhật trạng thái.
                    </Text>
                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={() => Linking.openURL(paymentInfo.paymentUrl)}
                    >
                      <Ionicons name="open-outline" size={18} color="#fff" />
                      <Text style={styles.primaryBtnText}>Mở trang thanh toán VNPay</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={handleCheckPaymentStatus}
                    >
                      <Ionicons name="refresh-outline" size={18} color="#0f172a" />
                      <Text style={styles.secondaryBtnText}>Kiểm tra trạng thái thanh toán</Text>
                    </TouchableOpacity>
                  </View>
                ) : paymentInfo?.qrUrl ? (
                  <View style={{ alignItems: 'center', gap: 10 }}>
                    <Text style={styles.cardTitle}>Quét mã VietQR để thanh toán</Text>
                    <View
                      style={{
                        backgroundColor: secondsLeft <= 180 ? '#fef2f2' : '#fef3c7',
                        paddingHorizontal: 14,
                        paddingVertical: 6,
                        borderRadius: 999,
                      }}
                    >
                      <Text
                        style={{
                          fontWeight: '700',
                          fontSize: 13.5,
                          color: secondsLeft <= 180 ? '#b91c1c' : '#92400e',
                        }}
                      >
                        Thời gian còn lại: {countdownText}
                      </Text>
                    </View>
                    <Image
                      source={{ uri: paymentInfo.qrUrl }}
                      style={styles.qrImage}
                      resizeMode="contain"
                    />
                    <View style={styles.qrInfoBox}>
                      <Text style={styles.qrInfoText}>
                        Ngân hàng: <Text style={styles.boldText}>{paymentInfo.bankId || 'BIDV'}</Text>
                      </Text>
                      <Text style={styles.qrInfoText}>
                        Số tài khoản: <Text style={styles.boldText}>{paymentInfo.accountNo || '6513141365'}</Text>
                      </Text>
                      <Text style={styles.qrInfoText}>
                        Chủ tài khoản: <Text style={styles.boldText}>{paymentInfo.accountName || 'LE THE ANH'}</Text>
                      </Text>
                      <Text style={styles.qrInfoText}>
                        Số tiền: <Text style={styles.boldText}>{formatPrice(paymentInfo.soTien)}</Text>
                      </Text>
                      <Text style={styles.qrInfoText}>
                        Nội dung CK: <Text style={styles.boldText}>{paymentInfo.noiDung}</Text>
                      </Text>
                    </View>
                    <Text style={styles.mutedText}>
                      Hệ thống tự động kiểm tra trạng thái thanh toán mỗi 4 giây...
                    </Text>

                    <TouchableOpacity
                      style={[styles.secondaryBtn, simulating && { opacity: 0.6 }]}
                      onPress={handleSimulateSuccess}
                      disabled={simulating}
                    >
                      <Ionicons name="checkmark-done-outline" size={18} color="#0f172a" />
                      <Text style={styles.secondaryBtnText}>
                        {simulating ? 'Đang xử lý...' : 'Giả lập thanh toán thành công (Demo)'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            )}

            <TouchableOpacity style={styles.primaryBtn} onPress={goHome}>
              <Text style={styles.primaryBtnText}>Về trang chủ</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  // Đang tải giỏ hàng
  if (tuGioHang && loadingCart) {
    return (
      <View style={styles.centeredBox}>
        <ActivityIndicator size="large" color="#0f172a" />
      </View>
    );
  }

  // Không có tour nào để đặt
  if (!activeItem) {
    return (
      <View style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Đặt tour</Text>
          <View style={{ width: 34 }} />
        </View>
        <View style={styles.centeredBox}>
          <Ionicons name="cart-outline" size={48} color="#94a3b8" />
          <Text style={styles.emptyTitle}>Chưa có tour nào để đặt</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={goHome}>
            <Text style={styles.primaryBtnText}>Khám phá tour</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thông tin đặt tour</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.maxWidthWrap}>
          {/* Nếu đi từ giỏ hàng mà chưa chọn sẵn 1 tour cụ thể thì cho chọn */}
          {tuGioHang && !params.maLichKhoiHanh && cartItems.length > 1 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Chọn tour trong giỏ hàng ({cartItems.length} tour)</Text>
              <Text style={styles.mutedText}>
                Mỗi đơn hàng áp dụng cho một lịch khởi hành. Sau khi đặt xong tour này, các tour còn lại vẫn được giữ trong giỏ.
              </Text>
              <View style={{ gap: 8, marginTop: 8 }}>
                {cartItems.map((item: any, idx: number) => {
                  const active = idx === selectedCartIndex;
                  return (
                    <TouchableOpacity
                      key={item.maLichKhoiHanh ?? idx}
                      style={[styles.selectRow, active && styles.selectRowActive]}
                      onPress={() => {
                        setSelectedCartIndex(idx);
                        setPassengers([]);
                      }}
                    >
                      <Ionicons
                        name={active ? 'radio-button-on' : 'radio-button-off'}
                        size={18}
                        color={active ? '#0f172a' : '#94a3b8'}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.selectRowTitle} numberOfLines={1}>
                          {item.tenTour}
                        </Text>
                        <Text style={styles.mutedText}>
                          KH: {formatDate(item.ngayKhoiHanh)} · {formatPrice(item.tongTien)}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Thông tin tour đang đặt */}
          <View style={styles.card}>
            <Text style={styles.sectionBadge}>TOUR ĐÃ CHỌN</Text>
            <Text style={styles.tourTitle}>{activeItem.tenTour}</Text>
            {activeItem.ngayKhoiHanh ? (
              <View style={styles.inlineMeta}>
                <Ionicons name="calendar-outline" size={15} color="#475569" />
                <Text style={styles.mutedText}>
                  Ngày khởi hành: {formatDate(activeItem.ngayKhoiHanh)}
                </Text>
              </View>
            ) : null}

            <View style={styles.priceBreakdown}>
              {activeItem.soLuongNguoiLon > 0 && (
                <View style={styles.summaryLine}>
                  <Text style={styles.mutedText}>
                    Người lớn ({activeItem.soLuongNguoiLon} × {formatPrice(activeItem.giaNguoiLon)})
                  </Text>
                  <Text style={styles.valueText}>
                    {formatPrice(activeItem.soLuongNguoiLon * activeItem.giaNguoiLon)}
                  </Text>
                </View>
              )}
              {activeItem.soLuongTreEm > 0 && (
                <View style={styles.summaryLine}>
                  <Text style={styles.mutedText}>
                    Trẻ em ({activeItem.soLuongTreEm} × {formatPrice(activeItem.giaTreEm)})
                  </Text>
                  <Text style={styles.valueText}>
                    {formatPrice(activeItem.soLuongTreEm * activeItem.giaTreEm)}
                  </Text>
                </View>
              )}
              {activeItem.soLuongEmBe > 0 && (
                <View style={styles.summaryLine}>
                  <Text style={styles.mutedText}>
                    Em bé ({activeItem.soLuongEmBe} × {formatPrice(activeItem.giaEmBe)})
                  </Text>
                  <Text style={styles.valueText}>
                    {formatPrice(activeItem.soLuongEmBe * activeItem.giaEmBe)}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Phần 1: Thông tin người đặt (tự động điền từ tài khoản) */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardTitle}>1. Thông tin người đặt</Text>
              <View style={styles.autoPill}>
                <Ionicons name="person-circle-outline" size={14} color="#0369a1" />
                <Text style={styles.autoPillText}>Từ tài khoản</Text>
              </View>
            </View>

            <Text style={styles.label}>Họ và tên *</Text>
            <TextInput
              style={[styles.input, fieldErrors.contactName && styles.inputError]}
              value={contactName}
              onChangeText={(v) => {
                clearFieldError('contactName');
                setContactName(v);
              }}
              placeholder="Nhập họ tên người đặt"
              placeholderTextColor="#94a3b8"
            />
            {fieldErrors.contactName ? (
              <Text style={styles.fieldErrorText}>{fieldErrors.contactName}</Text>
            ) : null}

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, fieldErrors.contactEmail && styles.inputError]}
              value={contactEmail}
              onChangeText={(v) => {
                clearFieldError('contactEmail');
                setContactEmail(v);
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="email@example.com"
              placeholderTextColor="#94a3b8"
            />
            {fieldErrors.contactEmail ? (
              <Text style={styles.fieldErrorText}>{fieldErrors.contactEmail}</Text>
            ) : null}

            <Text style={styles.label}>Số điện thoại liên hệ *</Text>
            <TextInput
              style={[styles.input, fieldErrors.contactPhone && styles.inputError]}
              value={contactPhone}
              onChangeText={(v) => {
                clearFieldError('contactPhone');
                setContactPhone(v);
              }}
              keyboardType="phone-pad"
              placeholder="09xxxxxxxx"
              placeholderTextColor="#94a3b8"
            />
            {fieldErrors.contactPhone ? (
              <Text style={styles.fieldErrorText}>{fieldErrors.contactPhone}</Text>
            ) : null}
          </View>

          {/* Phần 2: Danh sách hành khách */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              2. Thông tin hành khách ({passengers.length} khách)
            </Text>

            {activeItem.soLuongNguoiLon > 0 && (
              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.switchTitle}>Người đặt là hành khách #1</Text>
                  <Text style={styles.mutedText}>
                    Tự động điền thông tin tài khoản vào Hành khách #1. Tắt nếu bạn đặt hộ người khác.
                  </Text>
                </View>
                <Switch
                  value={bookerIsFirst}
                  onValueChange={handleToggleBookerIsFirst}
                  trackColor={{ false: '#cbd5e1', true: '#0f172a' }}
                  thumbColor="#ffffff"
                />
              </View>
            )}

            <View style={{ gap: 14, marginTop: 10 }}>
              {passengers.map((p, index) => {
                const isAdult = p.loaiHanhKhach === 'NGUOI_LON';
                const isBookerCard = index === 0 && isAdult && bookerIsFirst;
                return (
                  <View key={index} style={styles.passengerBox}>
                    <View style={styles.passengerHeader}>
                      <Text style={styles.passengerTitle}>
                        Hành khách #{index + 1} · {PASSENGER_LABEL[p.loaiHanhKhach]}
                      </Text>
                      {isBookerCard && (
                        <View style={styles.bookerTag}>
                          <Text style={styles.bookerTagText}>Người đặt</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.label}>Họ và tên *</Text>
                    <TextInput
                      style={[styles.input, fieldErrors[`p_${index}_hoTen`] && styles.inputError]}
                      value={p.hoTen}
                      onChangeText={(val) => updatePassenger(index, 'hoTen', val)}
                      placeholder="Nhập họ tên theo CCCD / giấy khai sinh"
                      placeholderTextColor="#94a3b8"
                    />
                    {fieldErrors[`p_${index}_hoTen`] ? (
                      <Text style={styles.fieldErrorText}>{fieldErrors[`p_${index}_hoTen`]}</Text>
                    ) : null}

                    <Text style={styles.label}>Giới tính *</Text>
                    <View style={styles.chipRow}>
                      {GENDER_OPTIONS.map((g) => {
                        const selected = p.gioiTinh === g;
                        return (
                          <TouchableOpacity
                            key={g}
                            style={[styles.chip, selected && styles.chipActive]}
                            onPress={() => updatePassenger(index, 'gioiTinh', g)}
                          >
                            <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                              {g}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    <Text style={styles.label}>Ngày sinh *</Text>
                    <DatePickerField
                      value={p.ngaySinh}
                      onChange={(val) => updatePassenger(index, 'ngaySinh', val)}
                      placeholder="Chọn ngày sinh"
                      hasError={Boolean(fieldErrors[`p_${index}_ngaySinh`])}
                      minYear={1920}
                      maxYear={new Date().getFullYear()}
                    />
                    {fieldErrors[`p_${index}_ngaySinh`] ? (
                      <Text style={styles.fieldErrorText}>{fieldErrors[`p_${index}_ngaySinh`]}</Text>
                    ) : null}

                    <Text style={styles.label}>
                      CCCD / Hộ chiếu {isAdult ? '*' : '(không bắt buộc)'}
                    </Text>
                    <TextInput
                      style={[styles.input, fieldErrors[`p_${index}_cccdHoChieu`] && styles.inputError]}
                      value={p.cccdHoChieu}
                      onChangeText={(val) => updatePassenger(index, 'cccdHoChieu', val)}
                      autoCapitalize="characters"
                      placeholder={
                        isAdult ? '12 chữ số CCCD hoặc số hộ chiếu' : 'Để trống nếu chưa có'
                      }
                      placeholderTextColor="#94a3b8"
                    />
                    {fieldErrors[`p_${index}_cccdHoChieu`] ? (
                      <Text style={styles.fieldErrorText}>{fieldErrors[`p_${index}_cccdHoChieu`]}</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>

          {/* Phần 3: Mã khuyến mãi (tìm theo mã/tên hoặc chọn từ select xổ xuống) */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>3. Khuyến mãi áp dụng (tùy chọn)</Text>
            {(() => {
              const selectedPromo = promos.find((p) => p.maKhuyenMai === selectedPromoId) || null;
              const q = promoSearch.trim().toLowerCase();
              const filteredPromos = !q
                ? promos
                : promos.filter(
                    (km) =>
                      String(km.maKhuyenMai) === q ||
                      String(km.maKhuyenMai).includes(q) ||
                      (km.tenChuongTrinh || '').toLowerCase().includes(q)
                  );
              const formatPromoBadge = (promo: ActivePromo) => {
                const isPercent =
                  promo.loaiGiamGia === 'PHAN_TRAM' ||
                  String(promo.loaiGiamGia).toLowerCase().includes('phần trăm');
                return isPercent
                  ? `Giảm ${promo.giaTriGiam}%`
                  : `Giảm ${formatPrice(promo.giaTriGiam)}`;
              };

              return (
                <>
                  <View style={{ marginBottom: 8 }}>
                    <Text style={styles.label}>Nhập mã hoặc tìm theo tên khuyến mãi</Text>
                    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                      <TextInput
                        style={[styles.input, { flex: 1 }]}
                        value={promoSearch}
                        onChangeText={(text) => {
                          setPromoSearch(text);
                          const trimmed = text.trim();
                          if (trimmed) {
                            const exact = promos.find((km) => String(km.maKhuyenMai) === trimmed);
                            if (exact) {
                              setSelectedPromoId(exact.maKhuyenMai);
                            }
                            if (promos.length > 0) setPromoDropdownOpen(true);
                          }
                        }}
                        placeholder="Nhập mã (VD: 1) hoặc tên ưu đãi..."
                        placeholderTextColor="#94a3b8"
                      />
                      <TouchableOpacity
                        style={styles.applyPromoBtn}
                        onPress={() => {
                          const trimmed = promoSearch.trim();
                          if (!trimmed) {
                            setSelectedPromoId(null);
                            return;
                          }
                          const match = promos.find(
                            (km) =>
                              String(km.maKhuyenMai) === trimmed ||
                              (km.tenChuongTrinh || '').toLowerCase() === trimmed.toLowerCase()
                          );
                          if (match) {
                            setSelectedPromoId(match.maKhuyenMai);
                            setPromoDropdownOpen(false);
                            setErrorMsg('');
                          } else {
                            setErrorMsg(`Không tìm thấy mã khuyến mãi "${trimmed}" đang có hiệu lực.`);
                          }
                        }}
                      >
                        <Text style={styles.applyPromoBtnText}>Áp dụng</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    disabled={promos.length === 0}
                    onPress={() => setPromoDropdownOpen((prev) => !prev)}
                    style={[
                      styles.dropdownTrigger,
                      promoDropdownOpen && styles.dropdownTriggerOpen,
                      promos.length === 0 && { opacity: 0.6 },
                    ]}
                  >
                    <Ionicons
                      name="pricetag-outline"
                      size={18}
                      color={selectedPromo ? '#15803d' : '#64748b'}
                    />
                    <Text
                      style={[
                        styles.dropdownTriggerText,
                        !selectedPromo && { color: '#64748b', fontWeight: '500' },
                      ]}
                      numberOfLines={1}
                    >
                      {promos.length === 0
                        ? 'Hiện chưa có chương trình khuyến mãi đủ điều kiện'
                        : selectedPromo
                        ? `#${selectedPromo.maKhuyenMai} · ${selectedPromo.tenChuongTrinh} (${formatPromoBadge(selectedPromo)})`
                        : '-- Chọn mã khuyến mãi (không áp dụng) --'}
                    </Text>
                    <Ionicons
                      name={promoDropdownOpen ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color="#64748b"
                    />
                  </TouchableOpacity>

                  {promoDropdownOpen && promos.length > 0 && (
                    <View style={styles.dropdownMenu}>
                      <TouchableOpacity
                        style={[
                          styles.dropdownItem,
                          selectedPromoId === null && styles.dropdownItemActive,
                        ]}
                        onPress={() => {
                          setSelectedPromoId(null);
                          setPromoDropdownOpen(false);
                        }}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={styles.dropdownItemTitle}>Không áp dụng khuyến mãi</Text>
                        </View>
                        {selectedPromoId === null && (
                          <Ionicons name="checkmark" size={18} color="#0f172a" />
                        )}
                      </TouchableOpacity>

                      {filteredPromos.length === 0 ? (
                        <View style={styles.dropdownItem}>
                          <Text style={styles.dropdownItemSub}>
                            Không tìm thấy khuyến mãi khớp "{promoSearch}".
                          </Text>
                        </View>
                      ) : (
                        filteredPromos.map((promo) => {
                          const isSelected = selectedPromoId === promo.maKhuyenMai;
                          const isPercent =
                            promo.loaiGiamGia === 'PHAN_TRAM' ||
                            String(promo.loaiGiamGia).toLowerCase().includes('phần trăm');
                          return (
                            <TouchableOpacity
                              key={promo.maKhuyenMai}
                              style={[
                                styles.dropdownItem,
                                isSelected && styles.dropdownItemActive,
                              ]}
                              onPress={() => {
                                setSelectedPromoId(promo.maKhuyenMai);
                                setPromoDropdownOpen(false);
                              }}
                            >
                              <View style={{ flex: 1, gap: 2 }}>
                                <View style={styles.dropdownItemHeader}>
                                  <Text style={styles.dropdownItemTitle} numberOfLines={1}>
                                    #{promo.maKhuyenMai} · {promo.tenChuongTrinh}
                                  </Text>
                                  <View style={styles.promoBadgePill}>
                                    <Text style={styles.promoBadgeText}>
                                      {formatPromoBadge(promo)}
                                    </Text>
                                  </View>
                                </View>
                                <Text style={styles.dropdownItemSub}>
                                  {isPercent && promo.giamToiDa
                                    ? `Tối đa ${formatPrice(promo.giamToiDa)} · `
                                    : ''}
                                  {promo.ngayKetThuc
                                    ? `HSD: ${formatDate(promo.ngayKetThuc)}`
                                    : 'Đang áp dụng'}
                                </Text>
                                {promo.moTa ? (
                                  <Text style={styles.dropdownItemSub} numberOfLines={2}>
                                    {promo.moTa}
                                  </Text>
                                ) : null}
                              </View>
                              {isSelected && (
                                <Ionicons name="checkmark" size={18} color="#0f172a" />
                              )}
                            </TouchableOpacity>
                          );
                        })
                      )}
                    </View>
                  )}

                  {selectedPromo && (
                    <View style={styles.promoAppliedBox}>
                      <Ionicons name="checkmark-circle" size={16} color="#15803d" />
                      <Text style={styles.promoAppliedText}>
                        Đã chọn "{selectedPromo.tenChuongTrinh}" — Giảm dự kiến{' '}
                        {formatPrice(priceSummary.discount)}
                      </Text>
                    </View>
                  )}
                </>
              );
            })()}
          </View>

          {/* Phần 4: Phương thức thanh toán & Ghi chú */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>4. Phương thức thanh toán & Ghi chú</Text>

            <View style={{ gap: 8, marginTop: 4 }}>
              <TouchableOpacity
                style={[
                  styles.selectRow,
                  paymentMethod === 'CHUYEN_KHOAN' && styles.selectRowActive,
                ]}
                onPress={() => setPaymentMethod('CHUYEN_KHOAN')}
              >
                <Ionicons
                  name={paymentMethod === 'CHUYEN_KHOAN' ? 'radio-button-on' : 'radio-button-off'}
                  size={18}
                  color={paymentMethod === 'CHUYEN_KHOAN' ? '#0f172a' : '#94a3b8'}
                />
                <Ionicons name="qr-code-outline" size={20} color="#0f172a" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.selectRowTitle}>Chuyển khoản VietQR</Text>
                  <Text style={styles.mutedText}>Quét mã QR ngân hàng, xác nhận nhanh</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.selectRow, paymentMethod === 'VNPAY' && styles.selectRowActive]}
                onPress={() => setPaymentMethod('VNPAY')}
              >
                <Ionicons
                  name={paymentMethod === 'VNPAY' ? 'radio-button-on' : 'radio-button-off'}
                  size={18}
                  color={paymentMethod === 'VNPAY' ? '#0f172a' : '#94a3b8'}
                />
                <Ionicons name="card-outline" size={20} color="#0f172a" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.selectRowTitle}>Cổng thanh toán VNPay</Text>
                  <Text style={styles.mutedText}>Thẻ ATM nội địa, Visa/MasterCard, ví VNPay</Text>
                </View>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Ghi chú thêm (không bắt buộc)</Text>
            <TextInput
              style={[styles.input, { height: 76, textAlignVertical: 'top' }]}
              value={ghiChu}
              onChangeText={setGhiChu}
              maxLength={350}
              multiline
              placeholder="Ví dụ: ăn chay, yêu cầu phòng gần nhau, đón tại sân bay..."
              placeholderTextColor="#94a3b8"
            />
          </View>

          {/* Tổng cộng & Nút xác nhận */}
          <View style={styles.card}>
            <View style={styles.summaryLine}>
              <Text style={styles.mutedText}>Tạm tính</Text>
              <Text style={styles.valueText}>{formatPrice(priceSummary.subtotal)}</Text>
            </View>
            {priceSummary.discount > 0 && (
              <View style={styles.summaryLine}>
                <Text style={styles.mutedText}>Khuyến mãi dự kiến</Text>
                <Text style={[styles.valueText, { color: '#15803d' }]}>
                  -{formatPrice(priceSummary.discount)}
                </Text>
              </View>
            )}
            <View style={styles.summaryDivider} />
            <View style={styles.summaryLine}>
              <Text style={styles.totalLabel}>Tổng thanh toán</Text>
              <Text style={styles.totalValue}>{formatPrice(priceSummary.total)}</Text>
            </View>

            {errorMsg ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color="#b91c1c" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[styles.primaryBtn, { marginTop: 14 }, submitting && { opacity: 0.6 }]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                  <Text style={styles.primaryBtnText}>Xác nhận đặt tour</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    alignItems: 'center',
  },
  maxWidthWrap: {
    width: '100%',
    maxWidth: 780,
    gap: 14,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  paidCard: {
    borderColor: '#86efac',
    backgroundColor: '#f0fdf4',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  sectionBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  tourTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  inlineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  priceBreakdown: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  autoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  autoPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0369a1',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0f172a',
  },
  inputError: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  fieldErrorText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 4,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 2,
  },
  passengerBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  passengerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  passengerTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  bookerTag: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  bookerTagText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  promoList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  applyPromoBtn: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyPromoBtnText: {
    color: '#ffffff',
    fontSize: 13.5,
    fontWeight: '700',
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginTop: 4,
  },
  dropdownTriggerOpen: {
    borderColor: '#0f172a',
  },
  dropdownTriggerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  dropdownMenu: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  dropdownItemActive: {
    backgroundColor: '#f8fafc',
  },
  dropdownItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  dropdownItemTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  dropdownItemSub: {
    fontSize: 12,
    color: '#64748b',
  },
  promoBadgePill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  promoBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#15803d',
  },
  promoAppliedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  promoAppliedText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#166534',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  chipActive: {
    backgroundColor: '#0f172a',
    borderColor: '#0f172a',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  chipTextActive: {
    color: '#ffffff',
  },
  selectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  selectRowActive: {
    borderColor: '#0f172a',
    backgroundColor: '#f8fafc',
  },
  selectRowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 3,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 10,
  },
  mutedText: {
    fontSize: 13,
    color: '#64748b',
  },
  valueText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
  },
  totalValue: {
    fontSize: 19,
    fontWeight: '800',
    color: '#dc2626',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 10,
    padding: 10,
    marginTop: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#b91c1c',
    fontWeight: '500',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0f172a',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  primaryBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 6,
  },
  secondaryBtnText: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '700',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  qrImage: {
    width: 240,
    height: 240,
    borderRadius: 10,
    backgroundColor: '#ffffff',
  },
  qrInfoBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 12,
    width: '100%',
    gap: 4,
  },
  qrInfoText: {
    fontSize: 13.5,
    color: '#334155',
  },
  boldText: {
    fontWeight: '700',
    color: '#0f172a',
  },
  centeredBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13.5,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 6,
  },
});
