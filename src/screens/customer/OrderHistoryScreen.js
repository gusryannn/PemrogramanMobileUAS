import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, TextInput, StatusBar, Alert,
} from 'react-native';
import { COLORS } from '../../data/menuData';
import { ORDER_STATUS, getOrderStatusMeta } from '../../data/orderData';
import { useApp } from '../../context/AppContext';

export default function OrderHistoryScreen({ navigation }) {
  const { isGuest, orders, currentUser, findOrderByInvoice, unreadNotifCount, markNotificationsRead } = useApp();
  const [filter, setFilter] = useState('Semua');
  const [searchInv, setSearchInv] = useState('');
  const [manualInvoice, setManualInvoice] = useState('');

  if (isGuest) {
    return (
      <View style={styles.guestContainer}>
        <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />
        <View style={styles.guestCard}>
          <Text style={styles.guestIcon}>🔒</Text>
          <Text style={styles.guestTitle}>Silakan Masuk Terlebih Dahulu</Text>
          <Text style={styles.guestDesc}>
            Anda sedang dalam Mode Tamu. Masuk atau daftar untuk melihat riwayat pesanan, melacak pengiriman, dan chat dengan kurir.
          </Text>
          <TouchableOpacity
            style={styles.btnLogin}
            onPress={() => navigation.navigate('Login', { redirectTo: 'Orders' })}
            activeOpacity={0.85}
          >
            <Text style={styles.btnLoginText}>Masuk / Daftar Sekarang</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleManualTrack = () => {
    const query = manualInvoice.trim();
    if (!query) {
      Alert.alert('Peringatan', 'Silakan masukkan nomor invoice terlebih dahulu.');
      return;
    }
    const found = findOrderByInvoice(query);
    if (!found) {
      Alert.alert('Tidak Ditemukan', `Pesanan dengan nomor invoice "${query}" tidak ditemukan.`);
      return;
    }
    markNotificationsRead();
    navigation.navigate('OrderTrack', { order: found });
  };

  const myOrders = orders.filter((o) => {
    if (o.customerId) return o.customerId === currentUser?.id;
    return currentUser?.id === 'usr-customer-1';
  });

  const filteredOrders = myOrders.filter((o) => {
    const matchSearch = o.id.toLowerCase().includes(searchInv.toLowerCase());
    const canonical = getOrderStatusMeta(o.status).canonical;
    if (filter === 'Berlangsung') return matchSearch && canonical !== ORDER_STATUS.SELESAI;
    if (filter === 'Selesai') return matchSearch && canonical === ORDER_STATUS.SELESAI;
    return matchSearch;
  });

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

      <View style={styles.manualCard}>
        <View style={styles.manualHeaderRow}>
          <Text style={styles.manualTitle}>Lacak Manual Nomor Invoice</Text>
          {unreadNotifCount > 0 && (
            <TouchableOpacity style={styles.notifPill} onPress={markNotificationsRead}>
              <Text style={styles.notifPillText}>🔔 {unreadNotifCount} Update Baru</Text>
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.manualRow}>
          <TextInput
            style={styles.manualInput}
            placeholder="Contoh: INV-20261026-001"
            placeholderTextColor="#9CA3AF"
            value={manualInvoice}
            onChangeText={setManualInvoice}
            autoCapitalize="characters"
          />
          <TouchableOpacity style={styles.manualBtn} onPress={handleManualTrack} activeOpacity={0.85}>
            <Text style={styles.manualBtnText}>Lacak</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="Filter daftar pesanan berdasarkan invoice..."
          placeholderTextColor="#9CA3AF"
          value={searchInv}
          onChangeText={setSearchInv}
        />
      </View>

      <View style={styles.tabRow}>
        {['Semua', 'Berlangsung', 'Selesai'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabBtn, filter === tab && styles.tabBtnActive]}
            onPress={() => setFilter(tab)}
          >
            <Text style={[styles.tabText, filter === tab && styles.tabTextActive]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>Belum Ada Pesanan</Text>
            <Text style={styles.emptySub}>
              Pesanan Anda akan muncul di sini setelah Anda melakukan checkout.
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => {
            const badge = getOrderStatusMeta(order.status);
            return (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.cardHeader}>
                  <Text style={styles.orderId}>{order.id}</Text>
                  <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.badgeText, { color: badge.text }]}>
                      {badge.label}
                    </Text>
                  </View>
                </View>

                <Text style={styles.orderDate}>{order.date}</Text>

                <View style={styles.divider} />

                <View style={styles.itemList}>
                  {order.items.map((item, idx) => (
                    <Text key={idx} style={styles.itemRow}>
                      • {item.qty}x {item.name}
                    </Text>
                  ))}
                </View>

                <View style={styles.divider} />

                <View style={styles.cardFooter}>
                  <View>
                    <Text style={styles.totalLabel}>Total Tagihan</Text>
                    <Text style={styles.totalVal}>
                      Rp {order.total.toLocaleString('id-ID')}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.btnTrack}
                    onPress={() => {
                      markNotificationsRead();
                      navigation.navigate('OrderTrack', { order });
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.btnTrackText}>Lacak & Chat →</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  guestContainer: {
    flex: 1,
    backgroundColor: COLORS.cream,
    justifyContent: 'center',
    padding: 24,
  },
  guestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    elevation: 3,
  },
  guestIcon: { fontSize: 48, marginBottom: 12 },
  guestTitle: { fontSize: 20, fontWeight: '800', color: COLORS.primaryDark, marginBottom: 8, textAlign: 'center' },
  guestDesc: { fontSize: 13, color: COLORS.gray, textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  btnLogin: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 24,
    width: '100%',
    alignItems: 'center',
  },
  btnLoginText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  manualCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 14,
    padding: 12,
    elevation: 2,
  },
  manualHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  manualTitle: { fontSize: 13, fontWeight: '800', color: COLORS.primaryDark },
  notifPill: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  notifPillText: { fontSize: 11, fontWeight: '700', color: '#DC2626' },
  manualRow: { flexDirection: 'row', gap: 8 },
  manualInput: {
    flex: 1,
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.text,
  },
  manualBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  manualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  searchBox: { padding: 16, paddingTop: 10, paddingBottom: 8 },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: { fontSize: 13, fontWeight: '600', color: COLORS.gray },
  tabTextActive: { color: '#FFFFFF' },
  scroll: { padding: 16, paddingTop: 8, paddingBottom: 110 },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: { fontSize: 15, fontWeight: '800', color: COLORS.primaryDark },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '800' },
  orderDate: { fontSize: 12, color: COLORS.gray, marginTop: 4 },
  divider: { height: 1, backgroundColor: COLORS.grayBorder, marginVertical: 10 },
  itemList: { marginVertical: 4 },
  itemRow: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 2 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  totalLabel: { fontSize: 11, color: COLORS.gray },
  totalVal: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  btnTrack: {
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  btnTrackText: { color: COLORS.primaryDark, fontWeight: '700', fontSize: 13 },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyIcon: { fontSize: 50, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  emptySub: { fontSize: 13, color: COLORS.gray, textAlign: 'center', lineHeight: 18 },
});
