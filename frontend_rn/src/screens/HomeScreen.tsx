import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import axiosClient from '../api/axiosClient';
import { getDSLoaiTourAPI } from '../api/loaiTourApi';
import { useAuth } from '../contexts/AuthContext';
import { formatDate, formatPrice } from '../utils/tourUtils';
import { LoaiTour } from '../types/tourTypes';
import GoiYTimKiemBox from '../components/GoiYTimKiemBox';

const FALLBACK_BANNER =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80';

const FALLBACK_TOUR_IMG =
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80';

function HomeScreen({ navigation }: any) {
  const { user } = useAuth();
  const [keyword, setKeyword] = useState('');
  const [moGoiY, setMoGoiY] = useState(false);

  // Tải đồng thời toàn bộ dữ liệu thật của trang chủ từ Backend
  const {
    data: homeData,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['homeData'],
    queryFn: async () => {
      const [bannerRes, toursRes, dealsRes, reviewsRes, loaiTourList] = await Promise.all([
        axiosClient.get('/home/banner').catch(() => ({ data: { imageUrl: FALLBACK_BANNER } })),
        axiosClient.get('/home/featured-tours').catch(() => ({ data: [] })),
        axiosClient.get('/khuyen-mai/active').catch(() => ({ data: [] })),
        axiosClient.get('/home/latest-reviews').catch(() => ({ data: [] })),
        getDSLoaiTourAPI().catch(() => [] as LoaiTour[]),
      ]);

      let featuredTours = Array.isArray(toursRes?.data) ? toursRes.data : [];
      if (featuredTours.length === 0) {
        try {
          const fallbackRes = await axiosClient.get('/tour', { params: { trang: 0, size: 6 } });
          featuredTours = fallbackRes?.data?.content ?? [];
        } catch {
          featuredTours = [];
        }
      }

      const nowMs = Date.now();
      const rawDeals = Array.isArray(dealsRes?.data) ? dealsRes.data : [];
      const activeDeals = rawDeals.filter((km: any) => {
        if (km.ngayBatDau && nowMs < new Date(km.ngayBatDau).getTime()) return false;
        if (km.ngayKetThuc && nowMs > new Date(km.ngayKetThuc).getTime()) return false;
        return Number(km.giaTriGiam || 0) > 0;
      });

      return {
        bannerUrl: bannerRes?.data?.imageUrl || FALLBACK_BANNER,
        featuredTours,
        activeDeals,
        latestReviews: Array.isArray(reviewsRes?.data) ? reviewsRes.data : [],
        loaiTours: Array.isArray(loaiTourList) ? loaiTourList : [],
      };
    },
    staleTime: 2 * 60 * 1000,
  });

  const handleSearch = () => {
    setMoGoiY(false);
    const trimmed = keyword.trim();
    navigation.navigate('List', { tenTim: trimmed, maLoaiTim: undefined });
  };

  const handleSelectCategory = (loai: LoaiTour) => {
    const id = loai.maLoai ?? loai.maLoaiTour;
    navigation.navigate('List', { tenTim: '', maLoaiTim: id });
  };

  const handleOpenTour = (maTour: number) => {
    navigation.navigate('Detail', { maTour });
  };

  const bannerUrl = homeData?.bannerUrl || FALLBACK_BANNER;
  const featuredTours = homeData?.featuredTours ?? [];
  const activeDeals = homeData?.activeDeals ?? [];
  const latestReviews = homeData?.latestReviews ?? [];
  const loaiTours = homeData?.loaiTours ?? [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor="#0f172a" />
      }
    >
      <View style={styles.maxWrap}>
        {/* Hero Banner + Thanh tìm kiếm thật */}
        <View style={{ position: 'relative', zIndex: 50 }}>
          <View style={styles.heroCard}>
          <Image source={{ uri: bannerUrl }} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroOverlay} />

          <View style={styles.heroContent}>
            <View style={styles.heroTopRow}>
              <View style={styles.brandBadge}>
                <Ionicons name="compass-outline" size={16} color="#ffffff" />
                <Text style={styles.brandBadgeText}>Booking Tour</Text>
              </View>
              {user?.hoTen ? (
                <Text style={styles.greetingText} numberOfLines={1}>
                  Xin chào, {user.hoTen}
                </Text>
              ) : null}
            </View>

            <Text style={styles.heroTitle}>Khám phá điểm đến tiếp theo của bạn</Text>
            <Text style={styles.heroSubtitle}>
              Tìm kiếm nhanh lịch khởi hành, so sánh giá và đặt tour chỉ trong vài bước.
            </Text>

            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={18} color="#64748b" />
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm tên tour, điểm đến (Đà Nẵng, Phú Quốc...)"
                placeholderTextColor="#94a3b8"
                value={keyword}
                onFocus={() => {
                  if (keyword.trim()) setMoGoiY(true);
                }}
                onChangeText={(text) => {
                  setKeyword(text);
                  setMoGoiY(text.trim().length > 0);
                }}
                returnKeyType="search"
                onSubmitEditing={handleSearch}
              />
              {keyword.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    setKeyword('');
                    setMoGoiY(false);
                  }}
                >
                  <Ionicons name="close-circle" size={18} color="#94a3b8" />
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
                <Text style={styles.searchBtnText}>Tìm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <GoiYTimKiemBox
          tuKhoa={keyword}
          dangMo={moGoiY}
          onDong={() => setMoGoiY(false)}
          onChonTuKhoa={(tuChon) => {
            setMoGoiY(false);
            setKeyword(tuChon);
            navigation.navigate('List', { tenTim: tuChon, maLoaiTim: undefined });
          }}
          onChonTour={(tour) => {
            setMoGoiY(false);
            handleOpenTour(tour.maTour);
          }}
        />
        </View>

        {isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#0f172a" />
            <Text style={styles.mutedText}>Đang tải dữ liệu trang chủ...</Text>
          </View>
        ) : (
          <>
            {/* Danh mục Loại tour thật từ DB */}
            {loaiTours.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Khám phá theo loại tour</Text>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('List', { tenTim: '', maLoaiTim: undefined })}
                  >
                    <Text style={styles.seeAllText}>Tất cả →</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.categoryWrap}>
                  {loaiTours.map((loai, idx) => {
                    const id = loai.maLoai ?? loai.maLoaiTour ?? idx;
                    const label = loai.tenLoai || loai.tenLoaiTour || 'Loại tour';
                    return (
                      <TouchableOpacity
                        key={id}
                        style={styles.categoryChip}
                        onPress={() => handleSelectCategory(loai)}
                      >
                        <Ionicons name="map-outline" size={15} color="#0f172a" />
                        <Text style={styles.categoryChipText}>{label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Tour nổi bật */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Tour nổi bật</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('List', { tenTim: '', maLoaiTim: undefined })}
                >
                  <Text style={styles.seeAllText}>Xem tất cả →</Text>
                </TouchableOpacity>
              </View>

              {featuredTours.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Text style={styles.mutedText}>Hiện chưa có tour nổi bật nào.</Text>
                </View>
              ) : (
                <View style={styles.tourGrid}>
                  {featuredTours.map((tour: any) => (
                    <TouchableOpacity
                      key={tour.maTour}
                      activeOpacity={0.9}
                      style={styles.tourCard}
                      onPress={() => handleOpenTour(tour.maTour)}
                    >
                      <Image
                        source={{ uri: tour.hinhAnhChinh || FALLBACK_TOUR_IMG }}
                        style={styles.tourImage}
                        resizeMode="cover"
                      />
                      <View style={styles.tourBody}>
                        {tour.tenLoaiTour ? (
                          <View style={styles.typeBadge}>
                            <Text style={styles.typeBadgeText} numberOfLines={1}>
                              {tour.tenLoaiTour}
                            </Text>
                          </View>
                        ) : null}

                        <Text style={styles.tourName} numberOfLines={2}>
                          {tour.tenTour}
                        </Text>

                        <View style={styles.metaRow}>
                          <Ionicons name="location-outline" size={14} color="#64748b" />
                          <Text style={styles.metaText} numberOfLines={1}>
                            {tour.diemDen || 'Việt Nam'}
                          </Text>
                        </View>

                        <View style={styles.tourFooter}>
                          <View>
                            <Text style={styles.priceLabel}>Giá từ</Text>
                            <Text style={styles.priceValue}>
                              {formatPrice(tour.giaNguoiLon)}
                            </Text>
                          </View>
                          <View style={styles.detailPill}>
                            <Text style={styles.detailPillText}>Chi tiết</Text>
                          </View>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Ưu đãi & Khuyến mãi đang áp dụng */}
            {activeDeals.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Ưu đãi đang diễn ra</Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={Platform.OS === 'web'}
                  contentContainerStyle={styles.horizontalGap}
                >
                  {activeDeals.map((deal: any) => {
                    const isPercent =
                      deal.loaiGiamGia === 'PHAN_TRAM' ||
                      String(deal.loaiGiamGia).toLowerCase().includes('phần trăm');
                    const badge = isPercent
                      ? `Giảm ${deal.giaTriGiam}%`
                      : `Giảm ${formatPrice(deal.giaTriGiam)}`;
                    return (
                      <TouchableOpacity
                        key={deal.maKhuyenMai}
                        activeOpacity={0.9}
                        style={styles.dealCard}
                        onPress={() =>
                          navigation.navigate('List', { tenTim: '', maLoaiTim: undefined })
                        }
                      >
                        <View style={styles.dealTopRow}>
                          <View style={styles.dealBadge}>
                            <Ionicons name="pricetag" size={12} color="#15803d" />
                            <Text style={styles.dealBadgeText}>{badge}</Text>
                          </View>
                          {deal.ngayKetThuc ? (
                            <Text style={styles.dealExpiry}>
                              HSD: {formatDate(deal.ngayKetThuc)}
                            </Text>
                          ) : null}
                        </View>
                        <Text style={styles.dealTitle} numberOfLines={2}>
                          {deal.tenChuongTrinh}
                        </Text>
                        {deal.moTa ? (
                          <Text style={styles.dealDesc} numberOfLines={2}>
                            {deal.moTa}
                          </Text>
                        ) : null}
                        <Text style={styles.dealAction}>Chọn tour áp dụng →</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Đánh giá mới nhất từ khách hàng */}
            {latestReviews.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Đánh giá từ khách hàng</Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={Platform.OS === 'web'}
                  contentContainerStyle={styles.horizontalGap}
                >
                  {latestReviews.map((rv: any) => {
                    const stars = Math.max(1, Math.min(5, Number(rv.soSao || 5)));
                    return (
                      <View key={rv.maDanhGia} style={styles.reviewCard}>
                        <View style={styles.reviewHeader}>
                          <View style={styles.reviewAvatar}>
                            <Text style={styles.reviewAvatarText}>
                              {(rv.tenNguoiDung || 'K').charAt(0).toUpperCase()}
                            </Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.reviewUser} numberOfLines={1}>
                              {rv.tenNguoiDung || 'Khách hàng'}
                            </Text>
                            <View style={styles.starRow}>
                              {Array.from({ length: stars }).map((_, idx) => (
                                <Ionicons key={idx} name="star" size={13} color="#f59e0b" />
                              ))}
                              {rv.ngayTao ? (
                                <Text style={styles.reviewDate}>
                                  {' · '}
                                  {formatDate(rv.ngayTao)}
                                </Text>
                              ) : null}
                            </View>
                          </View>
                        </View>
                        {rv.tenTour ? (
                          <Text style={styles.reviewTour} numberOfLines={1}>
                            Tour: {rv.tenTour}
                          </Text>
                        ) : null}
                        <Text style={styles.reviewComment} numberOfLines={3}>
                          {rv.binhLuan || 'Trải nghiệm tuyệt vời!'}
                        </Text>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
    alignItems: 'center',
  },
  maxWrap: {
    width: '100%',
    maxWidth: 1080,
    gap: 20,
  },
  /* Hero */
  heroCard: {
    minHeight: 250,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0f172a',
    justifyContent: 'flex-end',
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.56)',
  },
  heroContent: {
    padding: 20,
    gap: 10,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  brandBadgeText: {
    color: '#ffffff',
    fontSize: 12.5,
    fontWeight: '700',
  },
  greetingText: {
    color: '#e2e8f0',
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
    lineHeight: 31,
  },
  heroSubtitle: {
    fontSize: 13.5,
    color: '#e2e8f0',
    lineHeight: 19,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 6,
    marginTop: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0f172a',
    paddingVertical: 6,
  },
  searchBtn: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 9,
  },
  searchBtnText: {
    color: '#ffffff',
    fontSize: 13.5,
    fontWeight: '700',
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 10,
  },
  mutedText: {
    fontSize: 13.5,
    color: '#64748b',
  },
  /* Section */
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  seeAllText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#2563eb',
  },
  horizontalGap: {
    gap: 10,
    paddingRight: 4,
    paddingBottom: 6,
  },
  /* Categories */
  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  categoryChipText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0f172a',
  },
  /* Tours */
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 20,
    alignItems: 'center',
  },
  tourGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  tourCard: {
    flexGrow: 1,
    flexBasis: 290,
    maxWidth: 350,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  tourImage: {
    width: '100%',
    height: 165,
    backgroundColor: '#f1f5f9',
  },
  tourBody: {
    padding: 14,
    gap: 6,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeBadgeText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#475569',
  },
  tourName: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0f172a',
    lineHeight: 21,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: '#64748b',
    flex: 1,
  },
  tourFooter: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  priceLabel: {
    fontSize: 11.5,
    color: '#64748b',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#dc2626',
  },
  detailPill: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  detailPillText: {
    color: '#ffffff',
    fontSize: 12.5,
    fontWeight: '700',
  },
  /* Deals */
  dealCard: {
    width: 265,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    padding: 14,
    gap: 6,
  },
  dealTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dealBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  dealBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803d',
  },
  dealExpiry: {
    fontSize: 11.5,
    color: '#64748b',
  },
  dealTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  dealDesc: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 17,
  },
  dealAction: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#15803d',
    marginTop: 4,
  },
  /* Reviews */
  reviewCard: {
    width: 265,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    gap: 8,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewAvatarText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  reviewUser: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  starRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  reviewDate: {
    fontSize: 11.5,
    color: '#64748b',
  },
  reviewTour: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563eb',
  },
  reviewComment: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
});

export default HomeScreen;
