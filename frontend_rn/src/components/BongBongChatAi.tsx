import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  TinNhanLichSuAi,
  TourGoiYAi,
  apiGuiTinNhanAI,
} from '../api/troLyAiApi';
import { formatPrice } from '../utils/tourUtils';
import { useAuth } from '../contexts/AuthContext';

interface TinNhanChat {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedTours?: TourGoiYAi[];
  yeuCauDangNhap?: boolean;
}

const TIN_NHAN_CHAO: TinNhanChat = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Xin chào! Mình là trợ lý AI Booking Tour. Bạn có thể hỏi mình về gợi ý tour theo nhu cầu, khuyến mãi hiện có hoặc chính sách hủy tour và thanh toán nhé.',
};

const CAU_HOI_GOI_Y = [
  'Gợi ý tour biển đẹp',
  'Hiện có khuyến mãi gì?',
  'Chính sách hủy tour thế nào?',
];

export default function BongBongChatAi({ navigationRef }: { navigationRef: any }) {
  const { user } = useAuth();
  const [dangMo, setDangMo] = useState(false);
  const [noiDungNhap, setNoiDungNhap] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const [danhSachTin, setDanhSachTin] = useState<TinNhanChat[]>([TIN_NHAN_CHAO]);

  const thanhCuonRef = useRef<any>(null);

  const cuonXuongCuoi = () => {
    setTimeout(() => {
      thanhCuonRef.current?.scrollToEnd({ animated: true });
    }, 80);
  };

  const lamMoiCuocTroChuyen = () => {
    setDanhSachTin([TIN_NHAN_CHAO]);
    setNoiDungNhap('');
  };

  const moChiTietTour = (maTour: number) => {
    setDangMo(false);
    if (navigationRef?.isReady?.()) {
      navigationRef.navigate('Detail', { maTour });
    }
  };

  const diToiDangNhap = () => {
    setDangMo(false);
    if (navigationRef?.isReady?.()) {
      navigationRef.navigate('Login');
    }
  };

  const xuLyDatTourTuAi = (tour: TourGoiYAi) => {
    if (!user) {
      setDanhSachTin((prev) => [
        ...prev,
        {
          id: `login-${Date.now()}`,
          role: 'assistant',
          content: `Để đặt "${tour.tenTour}", bạn cần đăng nhập tài khoản trước nhé! Nếu chưa đăng nhập, bạn vẫn có thể bấm "Xem chi tiết" để thêm tour vào giỏ hàng trước.`,
          yeuCauDangNhap: true,
        },
      ]);
      cuonXuongCuoi();
      return;
    }
    moChiTietTour(tour.maTour);
  };

  const guiTinNhan = async (noiDungMau?: string) => {
    const vanBan = (noiDungMau ?? noiDungNhap).trim();
    if (!vanBan || dangGui) return;

    const tinKhach: TinNhanChat = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: vanBan,
    };

    // Chuan bi lich su hoi thoai gan nhat gui len backend (bo tin nhan chao mac dinh)
    const lichSuGuiLen: TinNhanLichSuAi[] = danhSachTin
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setDanhSachTin((prev) => [...prev, tinKhach]);
    if (!noiDungMau) setNoiDungNhap('');
    setDangGui(true);
    cuonXuongCuoi();

    try {
      const data = await apiGuiTinNhanAI(vanBan, lichSuGuiLen, Boolean(user), user?.hoTen);
      const tinTroLy: TinNhanChat = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.reply || 'Mình đã nhận được câu hỏi của bạn.',
        suggestedTours: data.suggestedTours,
        yeuCauDangNhap: data.yeuCauDangNhap,
      };
      setDanhSachTin((prev) => [...prev, tinTroLy]);
    } catch {
      setDanhSachTin((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content:
            'Hiện không kết nối được tới máy chủ trợ lý AI. Bạn vui lòng kiểm tra lại kết nối và thử lại nhé.',
        },
      ]);
    } finally {
      setDangGui(false);
      cuonXuongCuoi();
    }
  };

  return (
    <>
      {/* Bong bong chat noi o goc duoi ben phai */}
      {!dangMo && (
        <TouchableOpacity
          activeOpacity={0.88}
          style={styles.nutNoi}
          onPress={() => setDangMo(true)}
          accessibilityLabel="Mở trợ lý AI"
        >
          <Ionicons name="chatbubble-ellipses" size={24} color="#ffffff" />
        </TouchableOpacity>
      )}

      {/* Khung hoi thoai AI */}
      <Modal
        visible={dangMo}
        transparent
        animationType="slide"
        onRequestClose={() => setDangMo(false)}
      >
        <View style={styles.lopNen}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.khungChat}
          >
            {/* Tieu de */}
            <View style={styles.dauKhung}>
              <View style={styles.dauKhungTrai}>
                <View style={styles.anhDaiDienBot}>
                  <Ionicons name="sparkles" size={16} color="#ffffff" />
                </View>
                <View>
                  <Text style={styles.tieuDeChinh}>Trợ lý AI Booking Tour</Text>
                  <Text style={styles.tieuDePhu}>Hỏi đáp & tìm tour thông minh</Text>
                </View>
              </View>

              <View style={styles.nhomNutDau}>
                <TouchableOpacity onPress={lamMoiCuocTroChuyen} style={styles.nutBieuTuong}>
                  <Ionicons name="refresh-outline" size={18} color="#475569" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setDangMo(false)} style={styles.nutBieuTuong}>
                  <Ionicons name="close" size={20} color="#0f172a" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Danh sach tin nhan */}
            <ScrollView
              ref={thanhCuonRef}
              style={styles.vungTinNhan}
              contentContainerStyle={styles.noiDungTinNhan}
              showsVerticalScrollIndicator={false}
            >
              {danhSachTin.map((tin) => {
                const laKhach = tin.role === 'user';
                return (
                  <View
                    key={tin.id}
                    style={[styles.dongTin, laKhach ? styles.dongTinKhach : styles.dongTinBot]}
                  >
                    <View
                      style={[
                        styles.bongTin,
                        laKhach ? styles.bongTinKhach : styles.bongTinBot,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chuTin,
                          laKhach ? styles.chuTinKhach : styles.chuTinBot,
                        ]}
                      >
                        {tin.content}
                      </Text>

                      {/* Nut dang nhap khi khach muon dat tour nhung chua dang nhap */}
                      {!laKhach && tin.yeuCauDangNhap && !user && (
                        <TouchableOpacity
                          style={styles.nutDangNhapAi}
                          onPress={diToiDangNhap}
                        >
                          <Ionicons name="log-in-outline" size={16} color="#ffffff" />
                          <Text style={styles.chuNutDangNhapAi}>Đăng nhập ngay để đặt tour</Text>
                        </TouchableOpacity>
                      )}

                      {/* The tour goi y tu RAG de nguoi dung xem va dat ngay */}
                      {!laKhach && tin.suggestedTours && tin.suggestedTours.length > 0 && (
                        <View style={styles.danhSachTourGoiY}>
                          {tin.suggestedTours.map((tour) => (
                            <View key={tour.maTour} style={styles.theTour}>
                              {tour.hinhAnhChinh ? (
                                <Image
                                  source={{ uri: tour.hinhAnhChinh }}
                                  style={styles.anhTour}
                                  resizeMode="cover"
                                />
                              ) : null}
                              <View style={styles.thongTinTour}>
                                <Text style={styles.tenTour} numberOfLines={2}>
                                  {tour.tenTour}
                                </Text>
                                <Text style={styles.diemDenTour} numberOfLines={1}>
                                  {tour.diemDen}
                                </Text>
                                <Text style={styles.giaTour}>
                                  {formatPrice(Number(tour.giaNguoiLon || 0))}
                                </Text>
                                <View style={styles.dongCuoiTour}>
                                  <TouchableOpacity
                                    style={styles.nutXemChiTiet}
                                    onPress={() => moChiTietTour(tour.maTour)}
                                  >
                                    <Text style={styles.chuNutXemChiTiet}>Xem chi tiết</Text>
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    style={styles.nutXemDat}
                                    onPress={() => xuLyDatTourTuAi(tour)}
                                  >
                                    <Text style={styles.chuNutXemDat}>Đặt ngay</Text>
                                  </TouchableOpacity>
                                </View>
                              </View>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}

              {/* Goi y nhanh khi moi mo chat */}
              {danhSachTin.length === 1 && (
                <View style={styles.nhomGoiY}>
                  {CAU_HOI_GOI_Y.map((cauGoiY) => (
                    <TouchableOpacity
                      key={cauGoiY}
                      style={styles.theGoiY}
                      onPress={() => guiTinNhan(cauGoiY)}
                    >
                      <Text style={styles.chuGoiY}>{cauGoiY}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {dangGui && (
                <View style={[styles.dongTin, styles.dongTinBot]}>
                  <View style={[styles.bongTin, styles.bongTinBot, styles.bongDangTraLoi]}>
                    <ActivityIndicator size="small" color="#0f172a" />
                    <Text style={styles.chuDangTraLoi}>Đang tìm thông tin...</Text>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* O nhap tin nhan */}
            <View style={styles.thanhNhap}>
              <TextInput
                style={styles.oNhap}
                value={noiDungNhap}
                onChangeText={setNoiDungNhap}
                placeholder="Nhập câu hỏi hoặc tour muốn tìm..."
                placeholderTextColor="#94a3b8"
                returnKeyType="send"
                onSubmitEditing={() => guiTinNhan()}
                editable={!dangGui}
              />
              <TouchableOpacity
                style={[styles.nutGui, (!noiDungNhap.trim() || dangGui) && { opacity: 0.5 }]}
                onPress={() => guiTinNhan()}
                disabled={!noiDungNhap.trim() || dangGui}
              >
                <Ionicons name="send" size={17} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  nutNoi: {
    position: 'absolute',
    right: 18,
    bottom: 76,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0f172a',
    shadowOpacity: 0.28,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    zIndex: 999,
  },
  lopNen: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 12,
  },
  khungChat: {
    width: '100%',
    maxWidth: 420,
    height: '82%',
    maxHeight: 620,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  dauKhung: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  dauKhungTrai: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  anhDaiDienBot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tieuDeChinh: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  tieuDePhu: {
    fontSize: 11.5,
    color: '#64748b',
  },
  nhomNutDau: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nutBieuTuong: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vungTinNhan: {
    flex: 1,
  },
  noiDungTinNhan: {
    padding: 12,
    gap: 10,
  },
  dongTin: {
    flexDirection: 'row',
  },
  dongTinKhach: {
    justifyContent: 'flex-end',
  },
  dongTinBot: {
    justifyContent: 'flex-start',
  },
  bongTin: {
    maxWidth: '88%',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bongTinKhach: {
    backgroundColor: '#0f172a',
    borderBottomRightRadius: 4,
  },
  bongTinBot: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderBottomLeftRadius: 4,
  },
  chuTin: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  chuTinKhach: {
    color: '#ffffff',
  },
  chuTinBot: {
    color: '#0f172a',
  },
  bongDangTraLoi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chuDangTraLoi: {
    fontSize: 13,
    color: '#64748b',
  },
  nhomGoiY: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  theGoiY: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  chuGoiY: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0f172a',
  },
  danhSachTourGoiY: {
    marginTop: 10,
    gap: 8,
  },
  theTour: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 8,
  },
  anhTour: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
  },
  thongTinTour: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 3,
  },
  tenTour: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  diemDenTour: {
    fontSize: 11.5,
    color: '#64748b',
  },
  dongCuoiTour: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 2,
  },
  giaTour: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#dc2626',
  },
  nutXemChiTiet: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  chuNutXemChiTiet: {
    color: '#0f172a',
    fontSize: 11.5,
    fontWeight: '700',
  },
  nutXemDat: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
  },
  chuNutXemDat: {
    color: '#ffffff',
    fontSize: 11.5,
    fontWeight: '700',
  },
  nutDangNhapAi: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#0f172a',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  chuNutDangNhapAi: {
    color: '#ffffff',
    fontSize: 12.5,
    fontWeight: '700',
  },
  thanhNhap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  oNhap: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    color: '#0f172a',
  },
  nutGui: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
