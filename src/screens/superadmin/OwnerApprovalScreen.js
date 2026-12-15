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
import { AppButton, StatusBadge } from '../../components';

export const OWNER_APPROVAL_TABS = [
  'Menunggu Approval',
  'Disetujui',
  'Ditolak',
  'Belum Dicek Admin',
];

const TAB_STATUS_MAP = {
  'Menunggu Approval': new Set([SUBMISSION_STATUS.VERIFIED_BY_ADMIN]),
  Disetujui: new Set([SUBMISSION_STATUS.APPROVED]),
  Ditolak: new Set([SUBMISSION_STATUS.REJECTED]),
  'Belum Dicek Admin': new Set([
    SUBMISSION_STATUS.PENDING_ADMIN_CHECK,
    SUBMISSION_STATUS.RETURNED_BY_ADMIN,
  ]),
};

/**
 * Format submission type and applicant metadata consistently across
 * Contact submissions (catering/franchise) and Order refund submissions.
 */
export function getOwnerSubmissionMeta(submission = {}) {
  const isRefund = submission.type === 'REFUND_CANCEL';
  const isFranchise =
    submission.type === 'FRANCHISE' ||
    String(submission.subject || '').toLowerCase().includes('franchise');

  let categoryLabel = 'Pesanan Jumlah Banyak';
  if (isRefund) categoryLabel = 'Refund / Pembatalan Pesanan';
  else if (isFranchise) categoryLabel = 'Franchise / Kemitraan';

  const title = submission.subject || submission.topic || categoryLabel;
  const applicantName =
    submission.applicantName || submission.customerName || 'Pelanggan';
  const contact = [
    submission.applicantPhone || submission.customerPhone,
    submission.applicantEmail || submission.customerEmail,
  ]
    .filter(Boolean)
    .join(' • ');
  const detailText = submission.message || submission.reason || '-';

  const extraFacts = [];
  if (submission.invoiceNumber) {
    extraFacts.push({ label: 'Invoice', value: submission.invoiceNumber });
  }
  if (Number(submission.amount) > 0) {
    extraFacts.push({
      label: 'Estimasi Nilai',
      value: `Rp ${Number(submission.amount).toLocaleString('id-ID')}`,
    });
  }
  if (submission.cupCount) {
    extraFacts.push({ label: 'Jumlah Cup', value: String(submission.cupCount) });
  }
  if (submission.eventDate) {
    extraFacts.push({ label: 'Tanggal Acara', value: String(submission.eventDate) });
  }
  if (submission.targetLocation) {
    extraFacts.push({ label: 'Lokasi', value: String(submission.targetLocation) });
  }

  return {
    categoryLabel,
    title,
    applicantName,
    contact,
    detailText,
    extraFacts,
  };
}

/**
 * Filter submissions by Owner approval tab and optional search query.
 */
export function filterOwnerSubmissions(
  submissions = [],
  activeTab = 'Menunggu Approval',
  searchQuery = ''
) {
  const allowedStatuses =
    TAB_STATUS_MAP[activeTab] || TAB_STATUS_MAP['Menunggu Approval'];
  const q = String(searchQuery || '').trim().toLowerCase();

  return (Array.isArray(submissions) ? submissions : []).filter((sub) => {
    const status = sub?.status || SUBMISSION_STATUS.PENDING_ADMIN_CHECK;
    if (!allowedStatuses.has(status)) return false;
    if (!q) return true;

    const meta = getOwnerSubmissionMeta(sub);
    return (
      String(sub?.id || '').toLowerCase().includes(q) ||
      meta.title.toLowerCase().includes(q) ||
      meta.categoryLabel.toLowerCase().includes(q) ||
      meta.applicantName.toLowerCase().includes(q) ||
      String(sub?.invoiceNumber || '').toLowerCase().includes(q)
    );
  });
}

function formatReadableTimestamp(value) {
  if (!value) return '-';
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return String(value);
  return new Date(parsed).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function OwnerApprovalScreen() {
  const appContext = useApp() || {};
  const submissions = Array.isArray(appContext.submissions)
    ? appContext.submissions
    : [];
  const approveSubmissionByOwner = appContext.approveSubmissionByOwner;

  const [activeTab, setActiveTab] = useState('Menunggu Approval');
  const [searchQuery, setSearchQuery] = useState('');
  const [ownerNotesById, setOwnerNotesById] = useState({});

  const filteredSubmissions = filterOwnerSubmissions(
    submissions,
    activeTab,
    searchQuery
  );

  const tabCounts = OWNER_APPROVAL_TABS.reduce((acc, tab) => {
    acc[tab] = filterOwnerSubmissions(submissions, tab).length;
    return acc;
  }, {});

  const handleDecision = (submission, approved) => {
    if (typeof approveSubmissionByOwner !== 'function') return;
    if (submission.status !== SUBMISSION_STATUS.VERIFIED_BY_ADMIN) {
      Alert.alert(
        'Belum Dapat Diputuskan',
        'Pengajuan harus lolos verifikasi Admin (VERIFIED_BY_ADMIN) terlebih dahulu.'
      );
      return;
    }

    const trimmedNotes = (ownerNotesById[submission.id] || '').trim();
    if (!approved && !trimmedNotes) {
      Alert.alert(
        'Alasan Penolakan Wajib Diisi',
        'Mohon isi catatan / alasan penolakan pada kolom Catatan Owner sebelum menolak pengajuan.'
      );
      return;
    }

    const result = approveSubmissionByOwner(submission.id, {
      approved,
      ownerNotes: trimmedNotes,
    });

    if (result && result.ok === false) {
      Alert.alert('Gagal Memproses', result.error);
      return;
    }

    setOwnerNotesById((prev) => ({ ...prev, [submission.id]: '' }));
    Alert.alert(
      approved ? 'Pengajuan Disetujui' : 'Pengajuan Ditolak',
      approved
        ? `Pengajuan ${submission.id} resmi berstatus APPROVED.`
        : `Pengajuan ${submission.id} ditolak (REJECTED) dengan alasan tercatat.`
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.brown} barStyle="light-content" />

      <View style={styles.headerBanner}>
        <View style={styles.ownerBadge}>
          <Text style={styles.ownerBadgeText}>OWNER / SUPER ADMIN</Text>
        </View>
        <Text style={styles.headerTitle}>Approval Final Pengajuan</Text>
        <Text style={styles.headerSub}>
          Tinjau hasil pengecekan Admin dan berikan keputusan final Owner
        </Text>
      </View>

      <View style={styles.searchWrapper}>
        <TextInput
          style={styles.searchInput}
          placeholder="Cari ID, pemohon, topik, atau invoice..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.tabWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabRow}
        >
          {OWNER_APPROVAL_TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.8}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab} ({tabCounts[tab]})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {filteredSubmissions.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>👑</Text>
            <Text style={styles.emptyTitle}>Tidak Ada Pengajuan</Text>
            <Text style={styles.emptySub}>
              Belum ada data pengajuan pada kategori "{activeTab}".
            </Text>
          </View>
        ) : (
          filteredSubmissions.map((sub) => {
            const display = getOwnerSubmissionMeta(sub);
            const statusMeta = getSubmissionStatusMeta(sub.status);
            const canDecide = sub.status === SUBMISSION_STATUS.VERIFIED_BY_ADMIN;
            const isDecided =
              sub.status === SUBMISSION_STATUS.APPROVED ||
              sub.status === SUBMISSION_STATUS.REJECTED;
            const hasAdminResult =
              canDecide ||
              isDecided ||
              sub.status === SUBMISSION_STATUS.RETURNED_BY_ADMIN ||
              Boolean(sub.adminNotes);

            return (
              <View key={sub.id} style={styles.card}>
                <View style={styles.cardTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.subId}>{sub.id}</Text>
                    <Text style={styles.subCategory}>{display.categoryLabel}</Text>
                    <Text style={styles.subTitle}>{display.title}</Text>
                  </View>
                  <StatusBadge
                    label={statusMeta.label}
                    variant={statusMeta.variant}
                  />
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

                {hasAdminResult ? (
                  <View style={styles.adminReviewCard}>
                    <View style={styles.adminReviewHeader}>
                      <Text style={styles.adminReviewTitle}>
                        🛡️ Hasil Pengecekan Admin
                      </Text>
                      <Text style={styles.adminReviewTime}>
                        {formatReadableTimestamp(sub.checkedAt || sub.updatedAt)}
                      </Text>
                    </View>
                    <Text style={styles.adminChecker}>
                      Pemeriksa: {sub.checkedBy || 'Admin Operasional'}
                    </Text>
                    <Text style={styles.adminNotesText}>
                      {sub.adminNotes
                        ? `"${sub.adminNotes}"`
                        : 'Tidak ada catatan tambahan dari Admin.'}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.readOnlyBanner}>
                    <Text style={styles.readOnlyText}>
                      ⏳ Mode baca saja — menunggu pemeriksaan awal oleh Admin sebelum dapat diputuskan Owner.
                    </Text>
                  </View>
                )}

                {canDecide ? (
                  <View style={styles.decisionBox}>
                    <Text style={styles.notesLabel}>
                      Catatan Keputusan Owner (wajib diisi jika menolak)
                    </Text>
                    <TextInput
                      style={styles.notesInput}
                      placeholder="Tulis catatan approval atau alasan penolakan..."
                      placeholderTextColor="#9CA3AF"
                      value={ownerNotesById[sub.id] || ''}
                      onChangeText={(text) =>
                        setOwnerNotesById((prev) => ({
                          ...prev,
                          [sub.id]: text,
                        }))
                      }
                      multiline
                    />
                    <View style={styles.actionRow}>
                      <AppButton
                        title="✓ Setujui"
                        variant="primary"
                        onPress={() => handleDecision(sub, true)}
                        style={styles.actionBtn}
                      />
                      <AppButton
                        title="✕ Tolak"
                        variant="danger"
                        onPress={() => handleDecision(sub, false)}
                        style={styles.actionBtn}
                      />
                    </View>
                  </View>
                ) : null}

                {isDecided ? (
                  <View
                    style={[
                      styles.ownerResultBox,
                      sub.status === SUBMISSION_STATUS.APPROVED
                        ? styles.ownerResultApproved
                        : styles.ownerResultRejected,
                    ]}
                  >
                    <Text style={styles.ownerResultTitle}>
                      👑 Keputusan Owner ({sub.status})
                    </Text>
                    <Text style={styles.ownerResultMeta}>
                      Oleh: {sub.approvedBy || 'Owner / Super Admin'} •{' '}
                      {formatReadableTimestamp(sub.approvedAt || sub.updatedAt)}
                    </Text>
                    <Text style={styles.ownerResultNotes}>
                      Catatan Owner: {sub.ownerNotes || '-'}
                    </Text>
                  </View>
                ) : null}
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
    backgroundColor: COLORS.brown,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  ownerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 8,
  },
  ownerBadgeText: {
    color: COLORS.primaryDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 4,
  },
  headerSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.82)',
  },
  searchWrapper: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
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
  tabWrapper: {
    marginTop: 12,
    marginBottom: 4,
  },
  tabRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabBtn: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  tabBtnActive: {
    backgroundColor: COLORS.brown,
    borderColor: COLORS.brown,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  scroll: {
    padding: 16,
    paddingBottom: 110,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    elevation: 2,
  },
  emptyEmoji: { fontSize: 40, marginBottom: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  emptySub: { fontSize: 13, color: COLORS.gray, textAlign: 'center' },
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
    gap: 10,
  },
  subId: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.gray,
    marginBottom: 2,
  },
  subCategory: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.brown,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  subTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.grayLight,
    marginVertical: 12,
  },
  applicantName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  applicantContact: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 8,
  },
  factsBox: {
    backgroundColor: COLORS.grayLight,
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    gap: 3,
  },
  factLine: { fontSize: 12, color: COLORS.textSecondary },
  factVal: { fontWeight: '700', color: COLORS.text },
  detailBox: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginBottom: 12,
  },
  adminReviewCard: {
    backgroundColor: '#DBEAFE',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  adminReviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  adminReviewTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1D4ED8',
  },
  adminReviewTime: {
    fontSize: 11,
    color: '#1E40AF',
  },
  adminChecker: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 3,
  },
  adminNotesText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  readOnlyBanner: {
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 10,
  },
  readOnlyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D97706',
    lineHeight: 17,
  },
  decisionBox: {
    marginTop: 4,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  notesInput: {
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.text,
    minHeight: 68,
    textAlignVertical: 'top',
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
  },
  ownerResultBox: {
    borderRadius: 12,
    padding: 12,
  },
  ownerResultApproved: {
    backgroundColor: '#D1FAE5',
  },
  ownerResultRejected: {
    backgroundColor: '#FEE2E2',
  },
  ownerResultTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 2,
  },
  ownerResultMeta: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  ownerResultNotes: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 18,
  },
});
