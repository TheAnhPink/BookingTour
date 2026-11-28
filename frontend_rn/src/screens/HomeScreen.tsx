import React from 'react'
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons, MaterialIcons } from '@expo/vector-icons'

// Ảnh banner du lịch nổi tiếng (unsplash – free)
const BANNERS = [
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80', // bãi biển
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80', // núi
  'https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=800&q=80', // phố cổ
]

const FEATURES = [
  { icon: 'shield-checkmark', label: 'An toàn & Uy tín', color: '#e91e63' },
  { icon: 'star', label: 'Đánh giá cao', color: '#ff9800' },
  { icon: 'headset', label: 'Hỗ trợ 24/7', color: '#9c27b0' },
  { icon: 'wallet', label: 'Giá tốt nhất', color: '#00bcd4' },
]

function HomeScreen({ navigation }: any) {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero banner */}
      <View style={styles.heroContainer}>
        <Image
          source={{ uri: BANNERS[0] }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.heroOverlay} />
        <View style={styles.heroContent}>
          <Ionicons name="airplane" size={36} color="#fff" />
          <Text style={styles.heroTitle}>Booking Tour</Text>
          <Text style={styles.heroSubtitle}>Hành trình đáng nhớ bắt đầu từ đây</Text>
        </View>
      </View>

      {/* Featured photos row */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Điểm đến nổi bật</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoRow}>
          {[
            { uri: BANNERS[1], label: 'Miền núi' },
            { uri: BANNERS[2], label: 'Phố cổ' },
            { uri: 'https://images.unsplash.com/photo-1540202404-a2f29016b523?w=400&q=80', label: 'Biển xanh' },
            { uri: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80', label: 'Vùng cao' },
          ].map((item, idx) => (
            <View key={idx} style={styles.photoCard}>
              <Image source={{ uri: item.uri }} style={styles.photoImg} resizeMode="cover" />
              <View style={styles.photoLabelBg} />
              <Text style={styles.photoLabel}>{item.label}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Feature chips */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tại sao chọn chúng tôi?</Text>
        <View style={styles.featureGrid}>
          {FEATURES.map((f, i) => (
            <View key={i} style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: f.color + '20' }]}>
                <Ionicons name={f.icon as any} size={26} color={f.color} />
              </View>
              <Text style={styles.featureLabel}>{f.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* CTA button */}
      <View style={styles.ctaContainer}>
        <Pressable
          style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
          onPress={() => navigation.navigate('List')}
        >
          <Ionicons name="map" size={20} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.btnText}>Xem danh sách tour</Text>
        </Pressable>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff0f4',
  },
  /* Hero */
  heroContainer: {
    height: 280,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.42)',
  },
  heroContent: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    gap: 6,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
  },
  heroSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.88)',
    fontWeight: '400',
  },
  /* Section */
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#c2185b',
    marginBottom: 12,
  },
  /* Photo row */
  photoRow: {
    marginLeft: -4,
  },
  photoCard: {
    width: 130,
    height: 90,
    borderRadius: 14,
    overflow: 'hidden',
    marginRight: 10,
    position: 'relative',
  },
  photoImg: {
    width: '100%',
    height: '100%',
  },
  photoLabelBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  photoLabel: {
    position: 'absolute',
    bottom: 7,
    left: 10,
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  /* Features */
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  featureItem: {
    width: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#fce4ec',
    shadowColor: '#e91e63',
    shadowOpacity: 0.07,
    shadowRadius: 5,
    elevation: 2,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    flexShrink: 1,
  },
  /* CTA */
  ctaContainer: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  btn: {
    backgroundColor: '#e91e63',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 30,
    shadowColor: '#e91e63',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  btnPressed: { opacity: 0.84 },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
})

export default HomeScreen
