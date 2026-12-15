import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, StatusBar, ScrollView, AppState, ActivityIndicator, Alert, Animated,
} from 'react-native';
import { COLORS } from '../../data/menuData';
import { useApp } from '../../context/AppContext';
import { checkDokuPaymentStatus } from '../../services/dokuService';
import { triggerSuccessFeedback, triggerTapFeedback } from '../../utils/feedback';

export default function OrderSuccessScreen({ route, navigation }) {
  const { order: initialOrder } = route.params;
  const { orders, updateOrderStatus } = useApp();
  const order = orders.find((o) => o.id === initialOrder.id) || initialOrder;
  const [checking, setChecking] = useState(false);

  const isPaid = order.status === 'DIBAYAR' || order.status === 'SEDANG_DIKIRIM' || order.status === 'SELESAI';
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const confettiAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 80,
      useNativeDriver: true,
    }).start();
    if (isPaid) {
      triggerSuccessFeedback();
      confettiAnim.setValue(0);
      Animated.timing(confettiAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }).start();
    }
  }, [isPaid, scaleAnim, confettiAnim]);

  const handleCheckPayment = useCallback(async (silent = false) => {
    if (!order?.paymentUrl || isPaid) return;
    try {
      setChecking(true);
      const res = await checkDokuPaymentStatus(order.id);
      if (res.paid) {
        updateOrderStatus(order.id, 'DIBAYAR');
        if (!silent) {
          Alert.alert('Pembayaran Berhasil', 'Status pesanan otomatis diperbarui menjadi Sudah Dibayar.');
        }
      } else if (!silent) {
        Alert.alert('Belum Terbayar', `Status di DOKU Sandbox saat ini: ${res.transactionStatus}`);
      }
    } catch (err) {
      if (!silent) {
        Alert.alert('Gagal Cek Status', err?.message || 'Tidak dapat menghubungi DOKU Sandbox proxy.');
      }
    } finally {
      setChecking(false);
    }
  }, [order?.id, order?.paymentUrl, isPaid, updateOrderStatus]);

  useEffect(() => {
    if (!order?.paymentUrl || isPaid) return;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        handleCheckPayment(true);
      }
    });
    return () => sub.remove();
  }, [order?.paymentUrl, isPaid, handleCheckPayment]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.iconCircle, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.iconText}>{isPaid ? '🥳' : '🎉'}</Text>
        </Animated.View>
        {isPaid ? (
          <Animated.Text
            style={{
              fontSize: 20,
              marginBottom: 8,
              opacity: confettiAnim,
              transform: [
                {
                  translateY: confettiAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [12, -4],
                  }),
                },
              ],
            }}
          >
            🎊 ✨ Pembayaran Lunas! ✨ 🎊
          </Animated.Text>
        ) : null}

        <Text style={styles.title}>Pesanan Berhasil Dibuat!</Text>
        <Text style={styles.subtitle}>
          Terima kasih telah memesan Jungut Fresh Cendol. Pesanan Anda sedang disiapkan dengan higienis.
        </Text>

        <View style={styles.invoiceCard}>
          <View style={styles.invHeader}>
            <Text style={styles.invLabel}>Nomor Invoice</Text>
            <Text style={styles.invId}>{order.id}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Status Pembayaran:</Text>
            <Text style={[styles.val, { color: isPaid ? COLORS.primaryDark : '#D97706' }]}>
              {isPaid ? 'Sudah Dibayar ✅' : 'Menunggu Pembayaran'}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.label}>Penerima:</Text>
            <Text style={styles.val}>{order.customerName}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Nomor Kontak:</Text>
            <Text style={styles.val}>{order.phone}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Alamat:</Text>
            <Text style={styles.val}>{order.address}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Zona Kirim:</Text>
            <Text style={styles.val}>{order.zone}</Text>
          </View>
          {order.deliverySchedule ? (
            <View style={styles.row}>
              <Text style={styles.label}>Jadwal Kirim:</Text>
              <Text style={styles.val}>{order.deliverySchedule}</Text>
            </View>
          ) : null}
          <View style={styles.row}>
            <Text style={styles.label}>Metode Pembayaran:</Text>
            <Text style={styles.val}>{order.paymentMethod}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Status Pembayaran:</Text>
            <Text style={[styles.val, { color: isPaid ? COLORS.primaryDark : '#D97706' }]}>
              {isPaid ? 'Sudah Dibayar ✅' : 'Menunggu Pembayaran'}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.totalLabel}>Total Pembayaran:</Text>
            <Text style={styles.totalVal}>Rp {order.total.toLocaleString('id-ID')}</Text>
          </View>
        </View>

        {order?.paymentUrl && !isPaid ? (
          <>
            <TouchableOpacity
              style={[styles.btnTrack, { backgroundColor: '#D97706', marginBottom: 10 }]}
              onPress={() => handleCheckPayment(false)}
              disabled={checking}
              activeOpacity={0.85}
            >
              {checking ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.btnTrackText}>Cek Status Pembayaran 🔄</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnTrack, { backgroundColor: COLORS.primaryDark, marginBottom: 10 }]}
              onPress={() => {
                updateOrderStatus(order.id, 'DIBAYAR');
                Alert.alert('Pembayaran Dikonfirmasi', 'Status pesanan diperbarui menjadi Sudah Dibayar.');
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.btnTrackText}>Konfirmasi Sudah Bayar (Sandbox) ✅</Text>
            </TouchableOpacity>
          </>
        ) : null}

        <TouchableOpacity
          style={styles.btnTrack}
          onPress={() => navigation.replace('OrderTrack', { order })}
          activeOpacity={0.85}
        >
          <Text style={styles.btnTrackText}>Lacak Status Pengiriman 🛵</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnHome}
          onPress={() => navigation.navigate('MainApp')}
          activeOpacity={0.85}
        >
          <Text style={styles.btnHomeText}>Kembali ke Beranda</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  scroll: { padding: 24, paddingTop: 40, alignItems: 'center' },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  iconText: { fontSize: 44 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.primaryDark, textAlign: 'center' },
  subtitle: {
    fontSize: 13,
    color: COLORS.gray,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  invoiceCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
    elevation: 3,
  },
  invHeader: { alignItems: 'center', marginBottom: 10 },
  invLabel: { fontSize: 12, color: COLORS.gray, textTransform: 'uppercase' },
  invId: { fontSize: 16, fontWeight: '800', color: COLORS.primary, marginTop: 2 },
  divider: { height: 1, backgroundColor: COLORS.grayBorder, marginVertical: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { fontSize: 13, color: COLORS.gray },
  val: { fontSize: 13, fontWeight: '600', color: COLORS.text, maxWidth: '60%', textAlign: 'right' },
  totalLabel: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  totalVal: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  btnTrack: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  btnTrackText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  btnHome: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  btnHomeText: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },
});

