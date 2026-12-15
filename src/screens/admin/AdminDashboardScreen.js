import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { COLORS } from '../../data/menuData';
import {
  ORDER_STATUS,
  normalizeOrderStatus,
  getOrderStatusMeta,
} from '../../data/orderData';
import { useApp } from '../../context/AppContext';

const PENDING_SUBMISSION_STATUSES = new Set([
  'PENDING_ADMIN_CHECK',
  'PENDING_CHECK',
  'PENDING',
]);

/**
 * Computes order counts per operational status and pending admin submission queue
 * from global AppContext state.
 */
export function computeAdminMetrics(orders = [], submissions = []) {
  const summary = {
    totalOrders: orders.length,
    pendingCheck: 0,
    processing: 0,
    delivering: 0,
    completed: 0,
    pendingSubmissions: 0,
  };

  for (const order of orders) {
    const canonical = normalizeOrderStatus(order?.status);
    if (canonical === ORDER_STATUS.PENDING) {
      summary.pendingCheck += 1;
    } else if (canonical === ORDER_STATUS.DIBAYAR) {
      summary.processing += 1;
    } else if (
      canonical === ORDER_STATUS.SEDANG_DIKIRIM ||
      canonical === ORDER_STATUS.DIAMBIL
    ) {
      summary.delivering += 1;
    } else if (canonical === ORDER_STATUS.SELESAI) {
      summary.completed += 1;
    }
  }

  for (const submission of submissions) {
    const status = String(submission?.status || 'PENDING_ADMIN_CHECK')
      .trim()
      .toUpperCase();
    if (PENDING_SUBMISSION_STATUSES.has(status)) {
      summary.pendingSubmissions += 1;
    }
  }

  return summary;
}

const ORDER_METRIC_CARDS = [
  {
    key: 'pendingCheck',
    label: 'Menunggu Cek',
    emoji: '⏰',
    bg: '#FEF3C7',
    accent: '#D97706',
  },
  {
    key: 'processing',
    label: 'Diproses',
    emoji: '🍵',
    bg: '#E0F2FE',
    accent: '#0284C7',
  },
  {
    key: 'delivering',
    label: 'Sedang Dikirim',
    emoji: '🛵',
    bg: '#DBEAFE',
    accent: '#1D4ED8',
  },
  {
    key: 'completed',
    label: 'Selesai',
    emoji: '✅',
    bg: '#D1FAE5',
    accent: '#059669',
  },
];

const QUICK_ACTIONS = [
  {
    route: 'AdminOrders',
    emoji: '📦',
    title: 'Verifikasi Pesanan',
    subtitle: 'Cek pembayaran & update status kurir',
  },
  {
    route: 'AdminSubmissions',
    emoji: '🛡️',
    title: 'Cek Pengajuan',
    subtitle: 'Tinjau katering, franchise & refund',
  },
  {
    route: 'AdminMenuManage',
    emoji: '📋',
    title: 'Kelola Menu & Stok',
    subtitle: 'Atur ketersediaan & harga menu',
  },
];

export default function AdminDashboardScreen({ navigation }) {
  const appContext = useApp() || {};
  const orders = appContext.orders || [];
  const submissions = appContext.submissions || [];
  const currentUser = appContext.currentUser;

  const metrics = computeAdminMetrics(orders, submissions);

  const ordersToCheck = orders
    .filter((o) => normalizeOrderStatus(o.status) !== ORDER_STATUS.SELESAI)
    .slice(0, 3);

  const pendingSubmissionItems = submissions
    .filter((s) =>
      PENDING_SUBMISSION_STATUSES.has(
        String(s?.status || 'PENDING_ADMIN_CHECK').trim().toUpperCase()
      )
    )
    .slice(0, 3);

  const navigateToTab = (routeName) => {
    navigation?.navigate?.(routeName);
  };

  const handleLogout = () => {
    Alert.alert('Konfirmasi Keluar', 'Keluar dari panel Admin Operasional?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: () => {
          if (typeof appContext.logout === 'function') {
            appContext.logout();
          }
          navigation?.replace?.('Login');
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroHeader}>
          <View style={styles.heroTopRow}>
            <View style={styles.adminBadge}>
              <Text style={styles.adminBadgeText}>ADMIN OPERASIONAL</Text>
            </View>
            <TouchableOpacity
              style={styles.logoutPill}
              onPress={handleLogout}
              activeOpacity={0.8}
            >
              <Text style={styles.logoutPillText}>Keluar</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.heroTitle}>Dashboard Operasional</Text>
          <Text style={styles.heroSub}>
            {currentUser?.name ? `${currentUser.name} • ` : ''}
            Jungut Fresh Cendol Kesiman ({metrics.totalOrders} total pesanan)
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ringkasan Status Pesanan</Text>
          <View style={styles.metricsGrid}>
            {ORDER_METRIC_CARDS.map((card) => (
              <TouchableOpacity
                key={card.key}
                style={styles.metricCard}
                onPress={() => navigateToTab('AdminOrders')}
                activeOpacity={0.85}
              >
                <View style={[styles.metricIconBox, { backgroundColor: card.bg }]}>
                  <Text style={styles.metricEmoji}>{card.emoji}</Text>
                </View>
                <Text style={[styles.metricValue, { color: card.accent }]}>
                  {metrics[card.key]}
                </Text>
                <Text style={styles.metricLabel}>{card.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.queueCard}>
            <View style={styles.queueHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.queueTitle}>Antrean Pengecekan Pengajuan</Text>
                <Text style={styles.queueSubtitle}>
                  Pesanan jumlah besar, kemitraan/franchise & pembatalan
                </Text>
              </View>
              <View
                style={[
                  styles.queueBadge,
                  {
                    backgroundColor:
                      metrics.pendingSubmissions > 0 ? '#FEF3C7' : '#D1FAE5',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.queueBadgeText,
                    {
                      color:
                        metrics.pendingSubmissions > 0 ? '#D97706' : '#059669',
                    },
                  ]}
                >
                  {metrics.pendingSubmissions} Menunggu Cek
                </Text>
              </View>
            </View>

            {pendingSubmissionItems.length > 0 ? (
              pendingSubmissionItems.map((sub, idx) => (
                <View key={sub.id || idx} style={styles.previewRow}>
                  <Text style={styles.previewPrimary} numberOfLines={1}>
                    • {sub.topic || sub.type || 'Pengajuan Pelanggan'} —{' '}
                    {sub.name || sub.customerName || 'Pelanggan'}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyHint}>
                Belum ada pengajuan baru yang menunggu pemeriksaan awal Admin.
              </Text>
            )}

            <TouchableOpacity
              style={styles.btnActionPrimary}
              onPress={() => navigateToTab('AdminSubmissions')}
              activeOpacity={0.85}
            >
              <Text style={styles.btnActionPrimaryText}>
                Periksa Antrean Pengajuan →
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Pesanan Perlu Ditindaklanjuti</Text>
            <TouchableOpacity onPress={() => navigateToTab('AdminOrders')}>
              <Text style={styles.seeAllText}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>

          {ordersToCheck.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyHint}>
                Semua pesanan sudah selesai diproses.
              </Text>
            </View>
          ) : (
            ordersToCheck.map((order) => {
              const meta = getOrderStatusMeta(order.status);
              return (
                <TouchableOpacity
                  key={order.id}
                  style={styles.orderRowCard}
                  onPress={() => navigateToTab('AdminOrders')}
                  activeOpacity={0.85}
                >
                  <View style={styles.orderRowTop}>
                    <Text style={styles.orderId}>{order.id}</Text>
                    <View style={[styles.statusPill, { backgroundColor: meta.bg }]}>
                      <Text style={[styles.statusPillText, { color: meta.text }]}>
                        {meta.label}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.orderMeta}>
                    {order.customerName || 'Pelanggan'} • {order.zone || 'Bali'} • Rp{' '}
                    {(order.total || 0).toLocaleString('id-ID')}
                  </Text>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pintasan Cepat</Text>
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.route}
              style={styles.quickActionCard}
              onPress={() => navigateToTab(action.route)}
              activeOpacity={0.85}
            >
              <View style={styles.quickActionIcon}>
                <Text style={{ fontSize: 22 }}>{action.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.quickActionTitle}>{action.title}</Text>
                <Text style={styles.quickActionSub}>{action.subtitle}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  scroll: { paddingBottom: 110 },
  heroHeader: {
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  adminBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  adminBadgeText: {
    color: '#A7F3D0',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  logoutPill: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
  },
  logoutPillText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 4,
  },
  heroSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.78)',
  },
  section: { paddingHorizontal: 16, paddingTop: 18 },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  metricCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    alignItems: 'flex-start',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  metricIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  metricEmoji: { fontSize: 18 },
  metricValue: { fontSize: 26, fontWeight: '800', marginBottom: 6, lineHeight: 32 },
  metricLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, lineHeight: 18 },
  queueCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  queueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  queueTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  queueSubtitle: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  queueBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  queueBadgeText: { fontSize: 11, fontWeight: '800' },
  previewRow: { paddingVertical: 4 },
  previewPrimary: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  emptyHint: { fontSize: 13, color: COLORS.gray, lineHeight: 19 },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 16,
    elevation: 1,
  },
  btnActionPrimary: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 14,
  },
  btnActionPrimaryText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  orderRowCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  orderRowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  orderId: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusPillText: { fontSize: 11, fontWeight: '700' },
  orderMeta: { fontSize: 12, color: COLORS.textSecondary },
  quickActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  quickActionSub: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  chevron: { fontSize: 22, color: COLORS.gray, paddingHorizontal: 4 },
});
