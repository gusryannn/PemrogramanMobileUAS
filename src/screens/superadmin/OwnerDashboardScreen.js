import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal,
} from 'react-native';
import { COLORS } from '../../data/menuData';
import {
  ORDER_STATUS,
  SUBMISSION_STATUS,
  normalizeOrderStatus,
} from '../../data/orderData';
import { useApp } from '../../context/AppContext';
import { AppButton, BrandCard, StatusBadge } from '../../components';

const REVENUE_ORDER_STATUSES = new Set([
  ORDER_STATUS.DIBAYAR,
  ORDER_STATUS.SEDANG_DIKIRIM,
  ORDER_STATUS.DIAMBIL,
  ORDER_STATUS.SELESAI,
]);

/**
 * Format numeric amount to Indonesian Rupiah string.
 */
export function formatRupiah(amount) {
  const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return `Rp ${Math.round(safe).toLocaleString('id-ID')}`;
}

function buildTopMenus(verifiedOrders) {
  const menuMap = new Map();
  for (const order of verifiedOrders) {
    const items = Array.isArray(order?.items) ? order.items : [];
    for (const item of items) {
      const name = item?.name || 'Menu Jungut';
      const qty = Number(item?.qty) || 0;
      const revenue = (Number(item?.price) || 0) * qty;
      const current = menuMap.get(name) || { name, qty: 0, revenue: 0 };
      menuMap.set(name, {
        name,
        qty: current.qty + qty,
        revenue: current.revenue + revenue,
      });
    }
  }
  const sorted = Array.from(menuMap.values()).sort((a, b) => b.qty - a.qty).slice(0, 5);
  const maxQty = sorted[0]?.qty || 1;
  return sorted.map((m) => ({
    ...m,
    percent: Math.round((m.qty / maxQty) * 100),
  }));
}

function buildZoneDistribution(verifiedOrders) {
  const zoneMap = new Map();
  for (const order of verifiedOrders) {
    const zone = (order?.zone || 'Lainnya').trim() || 'Lainnya';
    const total = Number(order?.total) || 0;
    const current = zoneMap.get(zone) || { zone, count: 0, revenue: 0 };
    zoneMap.set(zone, {
      zone,
      count: current.count + 1,
      revenue: current.revenue + total,
    });
  }
  const totalOrders = verifiedOrders.length || 1;
  return Array.from(zoneMap.values())
    .sort((a, b) => b.count - a.count || b.revenue - a.revenue)
    .map((z) => ({
      ...z,
      percent: Math.round((z.count / totalOrders) * 100),
    }));
}

/**
 * Compute Owner/Super Admin revenue, average order value, submission queue,
 * top menus, and Bali delivery zone distribution from AppContext state.
 */
export function computeOwnerMetrics(orders = [], submissions = []) {
  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeSubmissions = Array.isArray(submissions) ? submissions : [];

  let totalRevenue = 0;
  let completedRevenue = 0;
  let completedCount = 0;
  let pendingOrdersCount = 0;
  const verifiedOrders = [];

  for (const order of safeOrders) {
    const canonical = normalizeOrderStatus(order?.status);
    const amount = Number(order?.total) || 0;

    if (canonical === ORDER_STATUS.PENDING) {
      pendingOrdersCount += 1;
    }
    if (REVENUE_ORDER_STATUSES.has(canonical)) {
      verifiedOrders.push(order);
      totalRevenue += amount;
    }
    if (canonical === ORDER_STATUS.SELESAI) {
      completedCount += 1;
      completedRevenue += amount;
    }
  }

  const verifiedCount = verifiedOrders.length;
  const averageOrderValue = verifiedCount > 0 ? Math.round(totalRevenue / verifiedCount) : 0;

  let pendingOwnerApproval = 0;
  let pendingAdminCheck = 0;
  let approvedSubmissions = 0;
  let rejectedSubmissions = 0;

  for (const sub of safeSubmissions) {
    const status = String(sub?.status || '').trim().toUpperCase();
    if (status === SUBMISSION_STATUS.VERIFIED_BY_ADMIN) pendingOwnerApproval += 1;
    else if (status === SUBMISSION_STATUS.PENDING_ADMIN_CHECK) pendingAdminCheck += 1;
    else if (status === SUBMISSION_STATUS.APPROVED) approvedSubmissions += 1;
    else if (status === SUBMISSION_STATUS.REJECTED) rejectedSubmissions += 1;
  }

  return {
    totalOrders: safeOrders.length,
    verifiedCount,
    completedCount,
    pendingOrdersCount,
    totalRevenue,
    completedRevenue,
    averageOrderValue,
    pendingOwnerApproval,
    pendingAdminCheck,
    approvedSubmissions,
    rejectedSubmissions,
    topMenus: buildTopMenus(verifiedOrders),
    zoneDistribution: buildZoneDistribution(verifiedOrders),
  };
}

const OWNER_QUICK_ACTIONS = [
  {
    route: 'OwnerApproval',
    emoji: '👑',
    title: 'Approval Final Pengajuan',
    subtitle: 'Setujui atau tolak franchise, katering & refund terverifikasi Admin',
  },
  {
    route: 'OwnerUsersVoucher',
    emoji: '🎟️',
    title: 'Manajemen Role & Voucher',
    subtitle: 'Atur peran pengguna (Customer/Admin) & kelola kode promo',
  },
];

export default function OwnerDashboardScreen({ navigation }) {
  const appContext = useApp() || {};
  const orders = appContext.orders || [];
  const submissions = appContext.submissions || [];
  const currentUser = appContext.currentUser;

  const [selectedBranch, setSelectedBranch] = useState(null);
  const metrics = computeOwnerMetrics(orders, submissions);

  const approvalQueuePreview = submissions
    .filter(
      (s) =>
        String(s?.status || '').trim().toUpperCase() ===
        SUBMISSION_STATUS.VERIFIED_BY_ADMIN
    )
    .slice(0, 3);

  const navigateToTab = (routeName) => {
    navigation?.navigate?.(routeName);
  };

  const handleLogout = () => {
    Alert.alert('Konfirmasi Keluar', 'Keluar dari panel Owner / Super Admin?', [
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
      <StatusBar backgroundColor={COLORS.brown} barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroHeader}>
          <View style={styles.heroTopRow}>
            <View style={styles.ownerBadge}>
              <Text style={styles.ownerBadgeText}>OWNER / SUPER ADMIN</Text>
            </View>
            <TouchableOpacity
              style={styles.logoutPill}
              onPress={handleLogout}
              activeOpacity={0.8}
            >
              <Text style={styles.logoutPillText}>Keluar</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.heroTitle}>Dashboard Owner</Text>
          <Text style={styles.heroSub}>
            {currentUser?.name ? `${currentUser.name} • ` : ''}
            Jungut Fresh Cendol Kesiman ({metrics.totalOrders} total pesanan)
          </Text>
        </View>

        <View style={styles.section}>
          <BrandCard style={styles.revenueCard}>
            <View style={styles.revenueTopRow}>
              <View>
                <Text style={styles.revenueLabel}>Total Omzet Terverifikasi</Text>
                <Text style={styles.revenueValue}>
                  {formatRupiah(metrics.totalRevenue)}
                </Text>
              </View>
              <StatusBadge label="Live KPI" variant="success" />
            </View>

            <View style={styles.revenueSplitRow}>
              <View style={styles.revenueSubBox}>
                <Text style={styles.revenueSubLabel}>Omzet Selesai (SELESAI)</Text>
                <Text style={styles.revenueSubVal}>
                  {formatRupiah(metrics.completedRevenue)}
                </Text>
              </View>
              <View style={styles.revenueSubBox}>
                <Text style={styles.revenueSubLabel}>Rata-rata Nilai Pesanan</Text>
                <Text style={styles.revenueSubVal}>
                  {formatRupiah(metrics.averageOrderValue)}
                </Text>
              </View>
            </View>
          </BrandCard>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>KPI Operasional Outlet</Text>
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <View style={[styles.kpiIconBox, { backgroundColor: '#D1FAE5' }]}>
                <Text style={styles.kpiEmoji}>✅</Text>
              </View>
              <Text style={[styles.kpiValue, { color: '#059669' }]}>
                {metrics.verifiedCount}
              </Text>
              <Text style={styles.kpiLabel}>
                Transaksi Berhasil ({metrics.completedCount} selesai)
              </Text>
            </View>

            <TouchableOpacity
              style={styles.kpiCard}
              onPress={() => navigateToTab('OwnerApproval')}
              activeOpacity={0.85}
            >
              <View style={[styles.kpiIconBox, { backgroundColor: '#DBEAFE' }]}>
                <Text style={styles.kpiEmoji}>👑</Text>
              </View>
              <Text style={[styles.kpiValue, { color: '#1D4ED8' }]}>
                {metrics.pendingOwnerApproval}
              </Text>
              <Text style={styles.kpiLabel}>Menunggu Approval Owner</Text>
            </TouchableOpacity>

            <View style={styles.kpiCard}>
              <View style={[styles.kpiIconBox, { backgroundColor: '#FEF3C7' }]}>
                <Text style={styles.kpiEmoji}>⏰</Text>
              </View>
              <Text style={[styles.kpiValue, { color: '#D97706' }]}>
                {metrics.pendingOrdersCount}
              </Text>
              <Text style={styles.kpiLabel}>Menunggu Pembayaran</Text>
            </View>

            <View style={styles.kpiCard}>
              <View style={[styles.kpiIconBox, { backgroundColor: COLORS.primaryLight }]}>
                <Text style={styles.kpiEmoji}>📋</Text>
              </View>
              <Text style={[styles.kpiValue, { color: COLORS.primaryDark }]}>
                {metrics.approvedSubmissions}
              </Text>
              <Text style={styles.kpiLabel}>
                Pengajuan Disetujui ({metrics.pendingAdminCheck} di Admin)
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <BrandCard>
            <View style={styles.queueHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardHeading}>Antrean Approval Final Owner</Text>
                <Text style={styles.cardSubheading}>
                  Pengajuan lolos verifikasi Admin (`VERIFIED_BY_ADMIN`)
                </Text>
              </View>
              <StatusBadge
                label={`${metrics.pendingOwnerApproval} Antrean`}
                variant={metrics.pendingOwnerApproval > 0 ? 'info' : 'success'}
              />
            </View>

            {approvalQueuePreview.length > 0 ? (
              approvalQueuePreview.map((sub, idx) => (
                <View key={sub.id || idx} style={styles.previewRow}>
                  <Text style={styles.previewPrimary} numberOfLines={1}>
                    • {sub.topic || sub.type || 'Pengajuan'} —{' '}
                    {sub.name || sub.customerName || 'Pelanggan'}
                  </Text>
                  {sub.amount ? (
                    <Text style={styles.previewAmount}>
                      {formatRupiah(sub.amount)}
                    </Text>
                  ) : null}
                </View>
              ))
            ) : (
              <Text style={styles.emptyHint}>
                Belum ada pengajuan berstatus VERIFIED_BY_ADMIN yang menunggu keputusan final.
              </Text>
            )}

            <AppButton
              title="Buka Approval Final →"
              onPress={() => navigateToTab('OwnerApproval')}
              style={styles.ctaSpacing}
            />
          </BrandCard>
        </View>

        <View style={styles.section}>
          <BrandCard title="Menu Terlaris (Berdasarkan Omzet)">
            {metrics.topMenus.length > 0 ? (
              metrics.topMenus.map((menu) => (
                <View key={menu.name} style={styles.barRow}>
                  <View style={styles.barHeader}>
                    <Text style={styles.barLabel} numberOfLines={1}>
                      {menu.name}
                    </Text>
                    <Text style={styles.barMeta}>
                      {menu.qty} cup • {formatRupiah(menu.revenue)}
                    </Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${Math.max(8, menu.percent)}%` },
                      ]}
                    />
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.emptyHint}>Belum ada transaksi menu terverifikasi.</Text>
            )}
          </BrandCard>
        </View>

        <View style={styles.section}>
          <BrandCard title="Distribusi Zona Pengiriman Bali">
            {metrics.zoneDistribution.length > 0 ? (
              metrics.zoneDistribution.map((z) => (
                <View key={z.zone} style={styles.barRow}>
                  <View style={styles.barHeader}>
                    <Text style={styles.barLabel} numberOfLines={1}>
                      📍 {z.zone}
                    </Text>
                    <Text style={styles.barMeta}>
                      {z.count} pesanan ({z.percent}%) • {formatRupiah(z.revenue)}
                    </Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFillBrown,
                        { width: `${Math.max(8, z.percent)}%` },
                      ]}
                    />
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.emptyHint}>Belum ada data distribusi zona Bali.</Text>
            )}
          </BrandCard>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pintasan Manajemen Owner</Text>
          {OWNER_QUICK_ACTIONS.map((action) => (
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
        {/* Performa Cabang (Multi-Outlet Analytics) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performa Cabang (Outlet)</Text>
          {[
            {
              name: 'Outlet Kesiman (Pusat)',
              zoneKey: 'Denpasar',
              address: 'Jl. Hayam Wuruk No. 45, Kesiman, Denpasar',
              manager: 'Ni Kadek Suniari',
              hours: '09:00 - 21:00 WITA',
              topMenu: 'Cendol Gula Aren Original',
              baseOrders: 142,
              baseRevenue: 5450000,
            },
            {
              name: 'Outlet Kuta / Badung',
              zoneKey: 'Badung',
              address: 'Jl. Sunset Road No. 88, Kuta, Badung',
              manager: 'I Made Arya',
              hours: '10:00 - 22:00 WITA',
              topMenu: 'Cendol Durian Musang King',
              baseOrders: 98,
              baseRevenue: 3920000,
            },
            {
              name: 'Outlet Ubud / Gianyar',
              zoneKey: 'Gianyar',
              address: 'Jl. Raya Ubud No. 19, Gianyar',
              manager: 'Ni Luh Putu Sari',
              hours: '09:30 - 20:30 WITA',
              topMenu: 'Cendol Pandan Kelapa Muda',
              baseOrders: 76,
              baseRevenue: 3180000,
            },
          ].map((branch) => {
            const liveBranchOrders = orders.filter((o) =>
              String(o.zone || '').toLowerCase().includes(branch.zoneKey.toLowerCase())
            );
            const totalBranchOrders = branch.baseOrders + liveBranchOrders.length;
            const totalBranchRevenue =
              branch.baseRevenue +
              liveBranchOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
            const avgOrder = totalBranchOrders > 0 ? Math.round(totalBranchRevenue / totalBranchOrders) : 0;
            return (
              <TouchableOpacity
                key={branch.name}
                activeOpacity={0.85}
                onPress={() =>
                  setSelectedBranch({
                    ...branch,
                    totalBranchOrders,
                    totalBranchRevenue,
                    avgOrder,
                    liveCount: liveBranchOrders.length,
                  })
                }
              >
                <BrandCard style={{ marginBottom: 10, padding: 14 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ fontSize: 14, fontWeight: '800', color: COLORS.text }}>
                      🏪 {branch.name}
                    </Text>
                    <Text style={{ fontSize: 13, fontWeight: '800', color: COLORS.primaryDark }}>
                      {formatRupiah(totalBranchRevenue)}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 4 }}>
                    {totalBranchOrders} transaksi • +{liveBranchOrders.length} pesanan baru • Ketuk untuk detail ›
                  </Text>
                </BrandCard>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <Modal visible={Boolean(selectedBranch)} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: COLORS.text }}>
              🏪 {selectedBranch?.name}
            </Text>
            <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 4, marginBottom: 14 }}>
              {selectedBranch?.address}
            </Text>
            {[
              { label: 'Kepala Cabang', value: selectedBranch?.manager },
              { label: 'Jam Operasional', value: selectedBranch?.hours },
              { label: 'Total Omzet', value: formatRupiah(selectedBranch?.totalBranchRevenue || 0) },
              { label: 'Total Transaksi', value: `${selectedBranch?.totalBranchOrders || 0} transaksi` },
              { label: 'Pesanan Baru (Live)', value: `${selectedBranch?.liveCount || 0} pesanan` },
              { label: 'Rata-rata Order', value: formatRupiah(selectedBranch?.avgOrder || 0) },
              { label: 'Menu Terlaris', value: selectedBranch?.topMenu },
            ].map((row) => (
              <View
                key={row.label}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical: 7,
                  borderBottomWidth: 1,
                  borderBottomColor: COLORS.grayBorder,
                }}
              >
                <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>{row.label}</Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.text, maxWidth: '58%', textAlign: 'right' }}>
                  {row.value}
                </Text>
              </View>
            ))}
            <TouchableOpacity
              style={{
                marginTop: 16,
                backgroundColor: COLORS.primary,
                paddingVertical: 11,
                borderRadius: 12,
                alignItems: 'center',
              }}
              onPress={() => setSelectedBranch(null)}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  scroll: { paddingBottom: 110 },
  heroHeader: {
    backgroundColor: COLORS.brown,
    paddingHorizontal: 20,
    paddingTop: 22,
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
  ownerBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ownerBadgeText: {
    color: COLORS.primaryDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  logoutPill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  logoutPillText: {
    color: COLORS.white,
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
    color: 'rgba(255,255,255,0.82)',
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  revenueCard: {
    marginBottom: 0,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  revenueTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  revenueLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.gray,
    marginBottom: 4,
  },
  revenueValue: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  revenueSplitRow: {
    flexDirection: 'row',
    gap: 10,
  },
  revenueSubBox: {
    flex: 1,
    backgroundColor: COLORS.grayLight,
    borderRadius: 12,
    padding: 10,
  },
  revenueSubLabel: {
    fontSize: 11,
    color: COLORS.gray,
    marginBottom: 3,
  },
  revenueSubVal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  kpiCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  kpiIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  kpiEmoji: { fontSize: 18 },
  kpiValue: { fontSize: 24, fontWeight: '800', marginBottom: 6, lineHeight: 30 },
  kpiLabel: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 18 },
  queueHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  cardHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 2,
  },
  cardSubheading: {
    fontSize: 12,
    color: COLORS.gray,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.grayLight,
    gap: 8,
  },
  previewPrimary: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  previewAmount: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  emptyHint: {
    fontSize: 13,
    color: COLORS.gray,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  ctaSpacing: {
    marginTop: 12,
    paddingVertical: 12,
  },
  barRow: {
    marginBottom: 12,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
    gap: 8,
  },
  barLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  barMeta: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  barTrack: {
    height: 8,
    backgroundColor: COLORS.grayLight,
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 6,
  },
  barFillBrown: {
    height: '100%',
    backgroundColor: COLORS.brown,
    borderRadius: 6,
  },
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
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  quickActionSub: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  chevron: { fontSize: 22, color: COLORS.gray, paddingHorizontal: 4 },
});
