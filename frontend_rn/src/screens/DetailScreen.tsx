import React from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { Ionicons, MaterialIcons } from '@expo/vector-icons'
import { RootStackParamList } from '../../App'
import { useQuery } from '@tanstack/react-query'
import { ChiTietTour } from '../types/tourTypes'
import axiosClient from '../api/axiosClient'
import { formatChoNgoi, formatDate, formatPrice } from '../utils/tourUtils'

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>

function DetailScreen({ route }: Props) {
  const { maTour } = route.params

  const { data, isLoading, isError } = useQuery<ChiTietTour>({
    queryKey: ['tour', maTour],
    queryFn: async () => {
      const resp = await axiosClient.get(`/tour/${maTour}`)
      return resp.data
    },
  })

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#e91e63" />
        <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
      </View>
    )
  }

  if (isError || !data) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={56} color="#f48fb1" />
        <Text style={styles.errorText}>Không tìm thấy tour này!</Text>
      </View>
    )
  }

  return (
    <View style={styles.wrapper}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero image */}
        <View style={styles.heroBox}>
          <Image source={{ uri: data.hinhAnhChinh }} style={styles.image} resizeMode="cover" />
          <View style={styles.heroOverlay} />
        </View>

        {/* Basic info card */}
        <View style={styles.infoCard}>
          <Text style={styles.tourName}>{data.tenTour}</Text>

          <View style={styles.infoRow}>
            <Ionicons name="location-sharp" size={16} color="#e91e63" />
            <Text style={styles.destination}>{data.diemDen}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="cash-outline" size={16} color="#e91e63" />
            <Text style={styles.price}>{formatPrice(data.giaNguoiLon)}</Text>
            <Text style={styles.perPerson}> / khách</Text>
          </View>
        </View>

        {/* Lịch trình */}
        {data.lichTrinhs && data.lichTrinhs.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="list" size={18} color="#e91e63" />
              <Text style={styles.sectionTitle}>Lịch trình</Text>
            </View>
            {data.lichTrinhs.map((lt, index) => (
              <View key={index} style={styles.card}>
                <View style={styles.dayBadge}>
                  <Text style={styles.dayBadgeText}>Ngày {lt.ngayThu}</Text>
                </View>
                <Text style={styles.cardTitle}>{lt.tieuDe}</Text>
                <Text style={styles.cardBody}>{lt.noiDung}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Lịch khởi hành */}
        {data.lichKhoiHanhs && data.lichKhoiHanhs.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="calendar" size={18} color="#e91e63" />
              <Text style={styles.sectionTitle}>Lịch khởi hành</Text>
            </View>
            {data.lichKhoiHanhs.map((lkh, index) => (
              <View key={index} style={styles.card}>
                <View style={styles.scheduleRow}>
                  <Ionicons name="airplane" size={14} color="#e91e63" />
                  <Text style={styles.label}>Khởi hành:</Text>
                  <Text style={styles.value}>{formatDate(lkh.ngayKhoiHanh)}</Text>
                </View>
                <View style={styles.scheduleRow}>
                  <Ionicons name="flag" size={14} color="#e91e63" />
                  <Text style={styles.label}>Kết thúc:</Text>
                  <Text style={styles.value}>{formatDate(lkh.ngayKetThuc)}</Text>
                </View>
                <View style={styles.scheduleRow}>
                  <Ionicons name="people" size={14} color="#e91e63" />
                  <Text style={styles.label}>Chỗ còn:</Text>
                  <Text style={styles.value}>{formatChoNgoi(lkh.soChoConLai)}</Text>
                </View>
                <View style={styles.scheduleRow}>
                  <Ionicons name="bed" size={14} color="#e91e63" />
                  <Text style={styles.label}>Khách sạn:</Text>
                  <Text style={styles.value}>{lkh.tenKhachSan} {'⭐'.repeat(Number(lkh.hangSaoKhachSan) || 0)}</Text>
                </View>
                <View style={[styles.statusBadge, lkh.trangThai === 'Còn chỗ' ? styles.statusOpen : styles.statusFull]}>
                  <Ionicons
                    name={lkh.trangThai === 'Còn chỗ' ? 'checkmark-circle' : 'close-circle'}
                    size={13}
                    color={lkh.trangThai === 'Còn chỗ' ? '#2e7d32' : '#c62828'}
                    style={{ marginRight: 4 }}
                  />
                  <Text style={[styles.statusText, { color: lkh.trangThai === 'Còn chỗ' ? '#2e7d32' : '#c62828' }]}>
                    {lkh.trangThai}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* Bottom action bar */}
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={styles.cartButton}
          activeOpacity={0.8}
          onPress={() => Alert.alert('Giỏ hàng', `Đã thêm "${data.tenTour}" vào giỏ hàng!`)}
        >
          <Ionicons name="cart" size={19} color="#c2185b" style={{ marginRight: 7 }} />
          <Text style={styles.cartButtonText}>Thêm vào giỏ</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bookButton}
          activeOpacity={0.8}
          onPress={() => Alert.alert('Đặt tour', `Bạn muốn đặt tour "${data.tenTour}"?`)}
        >
          <Ionicons name="airplane" size={19} color="#fff" style={{ marginRight: 7 }} />
          <Text style={styles.bookButtonText}>Đặt ngay</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#fff0f4' },
  container: { flex: 1 },
  content: { paddingBottom: 10 },

  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff0f4',
  },
  loadingText: { fontSize: 14, color: '#c2185b' },
  errorText: { fontSize: 16, color: '#c2185b', fontWeight: '600' },

  /* Hero */
  heroBox: { position: 'relative' },
  image: {
    width: '100%',
    height: 260,
    backgroundColor: '#fce4ec',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    background: 'transparent',
  },

  /* Info card */
  infoCard: {
    backgroundColor: '#fff',
    marginHorizontal: 14,
    marginTop: -20,
    borderRadius: 18,
    padding: 16,
    gap: 8,
    shadowColor: '#e91e63',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    borderWidth: 1,
    borderColor: '#fce4ec',
  },
  tourName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1a1a1a',
    lineHeight: 28,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  destination: {
    fontSize: 14,
    color: '#c2185b',
    fontWeight: '600',
    flex: 1,
  },
  price: {
    fontSize: 20,
    fontWeight: '800',
    color: '#e91e63',
  },
  perPerson: {
    fontSize: 13,
    color: '#999',
  },

  /* Section */
  section: {
    marginHorizontal: 14,
    marginTop: 20,
    gap: 10,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#ad1457',
  },

  /* Cards */
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    gap: 7,
    shadowColor: '#e91e63',
    shadowOpacity: 0.07,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    borderWidth: 1,
    borderColor: '#fce4ec',
  },
  dayBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#fce4ec',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#f48fb1',
  },
  dayBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#c2185b',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#c2185b',
  },
  cardBody: {
    fontSize: 13,
    color: '#555',
    lineHeight: 20,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 13,
    color: '#999',
    width: 80,
  },
  value: {
    fontSize: 13,
    color: '#1a1a1a',
    flex: 1,
    fontWeight: '500',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 2,
  },
  statusOpen: { backgroundColor: '#e8f5e9' },
  statusFull: { backgroundColor: '#fce4ec' },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },

  /* Bottom action bar */
  actionBar: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 12,
    paddingBottom: 26,
    gap: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#fce4ec',
    shadowColor: '#e91e63',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -3 },
    elevation: 10,
  },
  cartButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 30,
    backgroundColor: '#fce4ec',
    borderWidth: 1.5,
    borderColor: '#f48fb1',
  },
  cartButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#c2185b',
  },
  bookButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 30,
    backgroundColor: '#e91e63',
    shadowColor: '#e91e63',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  bookButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
})

export default DetailScreen
