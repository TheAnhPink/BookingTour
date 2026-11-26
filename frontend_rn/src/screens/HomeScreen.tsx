import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

function HomeScreen({navigation}:any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🌍 Booking Tour</Text>
      <Text style={styles.subtitle}>Khám phá những chuyến đi tuyệt vời</Text>

      <Pressable
        style={({pressed}) => [styles.btn, pressed && styles.btnPressed]}
        onPress={() => navigation.navigate("List")}
      >
        <Text style={styles.btnText}>Xem danh sách tour</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    gap: 12,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1a1a1a',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  btn: {
    backgroundColor: '#1976d2',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 8,
  },
  btnPressed: {
    opacity: 0.8,
  },
  btnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
})

export default HomeScreen
