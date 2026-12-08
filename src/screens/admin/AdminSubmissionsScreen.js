import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Alert,
} from 'react-native';
import { COLORS } from '../../data/menuData';
import {
  SUBMISSION_STATUS,
  getSubmissionStatusMeta,
} from '../../data/orderData';
import { useApp } from '../../context/AppContext';

export const SUBMISSION_FILTER_TABS = [
  'Menunggu Cek',
  'Diteruskan ke Owner',
  'Dikembalikan/Selesai',
];

const RESOLVED_OR_RETURNED = new Set([
  SUBMISSION_STATUS.RETURNED_BY_ADMIN,
  SUBMISSION_STATUS.APPROVED,
  SUBMISSION_STATUS.REJECTED,
]);

const VARIANT_COLORS = {
  warning: { bg: '#FEF3C7', text: '#D97706' },
  info: { bg: '#DBEAFE', text: '#1D4ED8' },
  success: { bg: '#D1FAE5', text: '#059669' },
  danger: { bg: '#FEE2E2', text: '#DC2626' },
};

/**
 * Unifies display fields across both Contact submissions (catering/franchise)
 * and Order refund/cancellation submissions (`REFUND_CANCEL`).
 */
export function getSubmissionDisplayMeta(submission = {}) {
  const isRefund = submission.type === 'REFUND_CANCEL';
  const title =
    submission.subject ||
    (isRefund ? 'Pengajuan Pembatalan / Refund' : 'Pengajuan Pelanggan');
  const applicantName =
    submission.applicantName || submission.customerName || 'Pelanggan';
  const contact = [
    submission.applicantPhone || submission.customerPhone,
    submission.applicantEmail,
  ]
    .filter(Boolean)
    .join(' • ');
  const detailText = submission.message || submission.reason || '-';

  const extraFacts = [];
  if (submission.invoiceNumber) {
    extraFacts.push({ label: 'Invoice', value: submission.invoiceNumber });
  }
  if (submission.amount > 0) {
    extraFacts.push({
      label: 'Nominal',
      value: `Rp ${Number(submission.amount).toLocaleString('id-ID')}`,
    });
  }
  if (submission.cupCount) {
    extraFacts.push({ label: 'Jumlah Cup', value: submission.cupCount });
  }
  if (submission.eventDate) {
    extraFacts.push({ label: 'Tanggal Acara', value: submission.eventDate });
  }
  if (submission.targetLocation) {
    extraFacts.push({ label: 'Lokasi', value: submission.targetLocation });
  }

  return { title, applicantName, contact, detailText, extraFacts };
}

/**
 * Filters submissions by Admin review tab and optional keyword search.
 */
export function filterAdminSubmissions(
  submissions = [],
  filterTab = 'Menunggu Cek',
  searchQuery = ''
) {
  const q = String(searchQuery || '').trim().toLowerCase();

  return submissions.filter((sub) => {
    const status = sub?.status || SUBMISSION_STATUS.PENDING_ADMIN_CHECK;
    let matchesTab = true;
    if (filterTab === 'Menunggu Cek') {
      matchesTab = status === SUBMISSION_STATUS.PENDING_ADMIN_CHECK;
    } else if (filterTab === 'Diteruskan ke Owner') {
      matchesTab = status === SUBMISSION_STATUS.VERIFIED_BY_ADMIN;
    } else if (filterTab === 'Dikembalikan/Selesai') {
      matchesTab = RESOLVED_OR_RETURNED.has(status);
    }

    if (!matchesTab) return false;
    if (!q) return true;

    const meta = getSubmissionDisplayMeta(sub);
    return (
      String(sub?.id || '').toLowerCase().includes(q) ||
      meta.title.toLowerCase().includes(q) ||
      meta.applicantName.toLowerCase().includes(q) ||
      String(sub?.invoiceNumber || '').toLowerCase().includes(q)
    );
  });
}

export default function AdminSubmissionsScreen() {
  const appContext = useApp() || {};
  const submissions = appContext.submissions || [];
  const verifySubmissionByAdmin = appContext.verifySubmissionByAdmin;

  const [activeTab, setActiveTab] = useState('Menunggu Cek');
  const [searchQuery, setSearchQuery] = useState('');
  const [notesById, setNotesById] = useState({});

  const filteredSubmissions = filterAdminSubmissions(
    submissions,
    activeTab,
    searchQuery
  );

  const tabCounts = {
    'Menunggu Cek': filterAdminSubmissions(submissions, 'Menunggu Cek').length,
    'Diteruskan ke Owner': filterAdminSubmissions(
      submissions,
      'Diteruskan ke Owner'
    ).length,
    'Dikembalikan/Selesai': filterAdminSubmissions(
      submissions,
      'Dikembalikan/Selesai'
    ).length,
  };

  const handleDecision = (submissionId, approved) => {
    if (typeof verifySubmissionByAdmin !== 'function') return;
    const notes = (notesById[submissionId] || '').trim();
    const result = verifySubmissionByAdmin(submissionId, {
      approved,
      adminNotes: notes,
    });
    if (result && result.ok === false) {
      Alert.alert('Catatan Diperlukan', result.error);
      return;
    }
    Alert.alert(
      approved ? 'Diteruskan ke Owner' : 'Pengajuan Dikembalikan',
      approved
        ? `Pengajuan ${submissionId} ditandai VERIFIED_BY_ADMIN dan masuk ke antrean approval Super Admin.`
        : `Pengajuan ${submissionId} ditandai RETURNED_BY_ADMIN untuk revisi.`
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

      <View style={styles.headerBanner}>
        <View style={styles.adminBadge}>
          <Text style={styles.adminBadgeText}>ADMIN OPERASIONAL</Text>
        </View>
        <Text style={styles.headerTitle}>Pengecekan Pengajuan</Text>
        <Text style={styles.headerSub}>
          Verifikasi awal katering, franchise, dan refund sebelum approval Owner
        </Text>
      </View>

      <View style={styles.searchWrapper}>
        <TextInput
          style={styles.searchInput}
          placeholder="Cari ID pengajuan, pemohon, atau topik..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.tabRow}>
        {SUBMISSION_FILTER_TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.tabBtn, isActive && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.8}
            >
              <Text
                style={[styles.tabText, isActive && styles.tabTextActive]}
                numberOfLines={1}
              >
                {tab} ({tabCounts[tab]})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {filteredSubmissions.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🛡️</Text>
            <Text style={styles.emptyTitle}>Antrean Kosong</Text>
            <Text style={styles.emptySub}>
              Belum ada pengajuan pada tab "{activeTab}".
            </Text>
          </View>
        ) : (
          filteredSubmissions.map((sub) => {
            const display = getSubmissionDisplayMeta(sub);
            const statusMeta = getSubmissionStatusMeta(sub.status);
            const badgeStyle =
              VARIANT_COLORS[statusMeta.variant] || VARIANT_COLORS.warning;
            const isPendingCheck =
              sub.status === SUBMISSION_STATUS.PENDING_ADMIN_CHECK;

            return (
              <View key={sub.id} style={styles.card}>
                <View style={styles.cardTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.subId}>{sub.id}</Text>
                    <Text style={styles.subTitle}>{display.title}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: badgeStyle.bg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        { color: badgeStyle.text },
                      ]}
                    >
                      {statusMeta.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <Text style={styles.applicantName}>
                  👤 {display.applicantName}
                </Text>
                {display.contact ? (
                  <Text style={styles.applicantContact}>{display.contact}</Text>
                ) : null}

                {display.extraFacts.length > 0 ? (
                  <View style={styles.factsBox}>
                    {display.extraFacts.map((fact) => (
                      <Text key={fact.label} style={styles.factLine}>
                        • {fact.label}: <Text style={styles.factVal}>{fact.value}</Text>
                      </Text>
                    ))}
                  </View>
                ) : null}

                <Text style={styles.detailBox}>{display.detailText}</Text>

                {isPendingCheck ? (
                  <View style={styles.reviewBox}>
                    <Text style={styles.notesLabel}>
                      Catatan Pemeriksaan Admin
                    </Text>
                    <TextInput
                      style={styles.notesInput}
                      placeholder="Contoh: Kapasitas dapur Kesiman siap, jadwal terkonfirmasi..."
                      placeholderTextColor="#9CA3AF"
                      value={notesById[sub.id] || ''}
                      onChangeText={(text) =>
                        setNotesById((prev) => ({ ...prev, [sub.id]: text }))
                      }
                      multiline
                    />
                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        style={styles.btnReturn}
                        onPress={() => handleDecision(sub.id, false)}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.btnReturnText}>Minta Revisi</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.btnVerify}
                        onPress={() => handleDecision(sub.id, true)}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.btnVerifyText}>
                          ✓ Teruskan ke Owner
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <View style={styles.checkedInfoBox}>
                    <Text style={styles.checkedMeta}>
                      Pemeriksa: {sub.checkedBy || 'Admin Operasional'}
                    </Text>
                    <Text style={styles.checkedNotes}>
                      Catatan Admin: {sub.adminNotes || 'Tidak ada catatan tambahan.'}
                    </Text>
                    {sub.ownerNotes ? (
                      <Text style={styles.ownerNotes}>
                        Catatan Owner: {sub.ownerNotes}
                      </Text>
                    ) : null}
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  headerBanner: {
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 18,
  },
  adminBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    marginBottom: 8,
  },
  adminBadgeText: {
    color: '#A7F3D0',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.78)', marginTop: 3 },
  searchWrapper: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  searchInput: {
    backgroundColor: COLORS.white,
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
    paddingBottom: 10,
    gap: 6,
  },
  tabBtn: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.white },
  scroll: { padding: 16, paddingTop: 4, paddingBottom: 110 },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    elevation: 2,
  },
  emptyEmoji: { fontSize: 44, marginBottom: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  emptySub: { fontSize: 13, color: COLORS.gray, marginTop: 4, textAlign: 'center' },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  subId: { fontSize: 11, fontWeight: '700', color: COLORS.gray },
  subTitle: { fontSize: 15, fontWeight: '800', color: COLORS.primaryDark, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusBadgeText: { fontSize: 10, fontWeight: '700' },
  divider: { height: 1, backgroundColor: COLORS.grayBorder, marginVertical: 10 },
  applicantName: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  applicantContact: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  factsBox: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
    gap: 2,
  },
  factLine: { fontSize: 12, color: COLORS.primaryDark },
  factVal: { fontWeight: '700' },
  detailBox: {
    fontSize: 13,
    color: COLORS.textSecondary,
    backgroundColor: COLORS.grayLight,
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
    lineHeight: 19,
  },
  reviewBox: { marginTop: 12 },
  notesLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  notesInput: {
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.text,
    minHeight: 62,
    textAlignVertical: 'top',
    marginBottom: 10,
  },
  actionRow: { flexDirection: 'row', gap: 10 },
  btnReturn: {
    flex: 1,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
  },
  btnReturnText: { color: '#DC2626', fontSize: 13, fontWeight: '700' },
  btnVerify: {
    flex: 1.4,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
  },
  btnVerifyText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  checkedInfoBox: {
    marginTop: 10,
    backgroundColor: COLORS.grayLight,
    borderRadius: 10,
    padding: 10,
    gap: 3,
  },
  checkedMeta: { fontSize: 11, fontWeight: '700', color: COLORS.primaryDark },
  checkedNotes: { fontSize: 12, color: COLORS.textSecondary },
  ownerNotes: { fontSize: 12, fontWeight: '600', color: COLORS.brown },
});
