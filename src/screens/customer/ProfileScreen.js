import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, StatusBar, Alert,
  Modal, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { COLORS, REVIEWS } from '../../data/menuData';
import { ROLES, ROLE_LABELS } from '../../data/authData';
import {
  ORDER_STATUS,
  SUBMISSION_STATUS,
  getSubmissionStatusMeta,
  normalizeOrderStatus,
} from '../../data/orderData';
import { StatusBadge } from '../../components';
import { useApp } from '../../context/AppContext';

const BALI_ZONES = [
  'Kota Denpasar (Pusat)',
  'Kab. Badung (Kuta, Canggu, Seminyak)',
  'Kab. Gianyar (Ubud, Sukawati)',
  'Kab. Tabanan',
  'Ambil di Outlet Kesiman',
];

function getRoleVisual(role) {
  switch (role) {
    case ROLES.SUPER_ADMIN:
      return { avatar: '👑', bg: COLORS.accent, text: COLORS.brown };
    case ROLES.ADMIN:
      return { avatar: '🛡️', bg: COLORS.primaryDark, text: '#FFFFFF' };
    case ROLES.GUEST:
      return { avatar: '👋', bg: '#FEF3C7', text: '#D97706' };
    default:
      return { avatar: '👤', bg: COLORS.primary, text: '#FFFFFF' };
  }
}

function getSubmissionStep(status) {
  switch (status) {
    case SUBMISSION_STATUS.VERIFIED_BY_ADMIN:
    case SUBMISSION_STATUS.RETURNED_BY_ADMIN:
      return 2;
    case SUBMISSION_STATUS.APPROVED:
    case SUBMISSION_STATUS.REJECTED:
      return 3;
    default:
      return 1;
  }
}

function formatSubmissionDate(isoOrLabel) {
  if (!isoOrLabel) return '-';
  const parsed = Date.parse(isoOrLabel);
  if (Number.isNaN(parsed)) return isoOrLabel;
  return (
    new Date(parsed).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }) + ' WITA'
  );
}

function getSubmissionTitle(sub) {
  if (sub.subject) return sub.subject;
  if (sub.type === 'REFUND_CANCEL') {
    return sub.invoiceNumber
      ? `Pembatalan / Refund (${sub.invoiceNumber})`
      : 'Pembatalan / Refund Pesanan';
  }
  return sub.type === 'FRANCHISE' ? 'Kerjasama / Franchise' : 'Pesanan dalam Jumlah Banyak';
}

export default function ProfileScreen({ navigation }) {
  const {
    currentUser,
    role,
    isGuest,
    logout,
    updateProfile,
    addresses = [],
    addAddress,
    removeAddress,
    setDefaultAddress,
    orders = [],
    vouchers = [],
    submissions = [],
    userPoints = 0,
    membershipTier = 'Bronze',
  } = useApp();

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');

  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrRecipient, setAddrRecipient] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrZone, setAddrZone] = useState(BALI_ZONES[0]);
  const [addrDetail, setAddrDetail] = useState('');

  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const roleLabel = ROLE_LABELS[role] || role;
  const roleVisual = getRoleVisual(role);
  const completedOrdersCount = orders.filter(
    (o) => normalizeOrderStatus(o.status) === ORDER_STATUS.SELESAI
  ).length;
  const activeVouchersCount = vouchers.filter((v) => v.active !== false).length;
  const reviewsCount = REVIEWS.length;

  const mySubmissions = isGuest
    ? []
    : submissions.filter((s) => {
        const subUserId = s.customerId || s.userId;
        const subEmail = (s.customerEmail || s.applicantEmail || '').toLowerCase();
        return (
          subUserId === currentUser?.id ||
          (currentUser?.email && subEmail === currentUser.email.toLowerCase())
        );
      });

  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];

  const promptGuestLogin = (actionLabel) => {
    Alert.alert(
      'Masuk Diperlukan 🔒',
      `Silakan masuk atau daftar terlebih dahulu untuk ${actionLabel}.`,
      [
        { text: 'Nanti', style: 'cancel' },
        {
          text: 'Masuk / Daftar',
          onPress: () => navigation.navigate('Login', { redirectTo: 'MainApp' }),
        },
      ]
    );
  };

  const openEditModal = () => {
    if (isGuest) {
      promptGuestLogin('mengedit profil Anda');
      return;
    }
    setEditName(currentUser?.name || '');
    setEditEmail(currentUser?.email || '');
    setEditPhone(currentUser?.phone || '');
    setEditModalVisible(true);
  };

  const handleSaveProfile = () => {
    const result = updateProfile({
      name: editName,
      email: editEmail,
      phone: editPhone,
    });
    if (!result.ok) {
      Alert.alert('Validasi Profil', result.error);
      return;
    }
    setEditModalVisible(false);
    Alert.alert('Profil Diperbarui', 'Data profil Anda berhasil disimpan.');
  };

  const openAddressModal = () => {
    if (isGuest) {
      promptGuestLogin('mengelola daftar alamat pengantaran');
      return;
    }
    setAddrRecipient(currentUser?.name || '');
    setAddrPhone(currentUser?.phone || '');
    setShowAddAddressForm(false);
    setAddressModalVisible(true);
  };

  const handleSaveAddress = () => {
    const result = addAddress({
      label: addrLabel,
      recipient: addrRecipient,
      phone: addrPhone,
      zone: addrZone,
      address: addrDetail,
      isDefault: addresses.length === 0,
    });
    if (!result.ok) {
      Alert.alert('Alamat Belum Lengkap', result.error);
      return;
    }
    setAddrLabel('');
    setAddrDetail('');
    setShowAddAddressForm(false);
    Alert.alert('Berhasil', 'Alamat pengantaran baru telah ditambahkan.');
  };

  const handleLogout = () => {
    Alert.alert(
      'Konfirmasi Keluar',
      'Apakah Anda yakin ingin keluar dari akun?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => {
            if (typeof logout === 'function') {
              logout();
            }
            navigation.replace('Login');
          },
        },
      ]
    );
  };

  const showMemberBadge =
    Boolean(currentUser?.badge) && currentUser.badge !== roleLabel;

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {isGuest && (
          <View style={styles.guestBanner}>
            <Text style={styles.guestBannerText}>
              Mode Tamu — Masuk untuk edit profil & pantau pengajuan
            </Text>
            <TouchableOpacity
              style={styles.guestLoginBtn}
              onPress={() => navigation.navigate('Login', { redirectTo: 'MainApp' })}
            >
              <Text style={styles.guestLoginBtnText}>Masuk</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.profileHeader}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarEmoji}>{roleVisual.avatar}</Text>
          </View>
          <Text style={styles.userName}>{currentUser?.name || 'Tamu Jungut'}</Text>
          <Text style={styles.userEmail}>
            {currentUser?.email || 'Belum masuk akun terdaftar'}
          </Text>
          {currentUser?.phone ? (
            <Text style={styles.userPhone}>📞 {currentUser.phone}</Text>
          ) : null}

          <View style={styles.badgeRow}>
            <View style={[styles.roleBadge, { backgroundColor: roleVisual.bg }]}>
              <Text style={[styles.roleBadgeText, { color: roleVisual.text }]}>
                {roleLabel}
              </Text>
            </View>
            {showMemberBadge && (
              <View style={styles.memberBadge}>
                <Text style={styles.memberText}>⭐ {currentUser.badge}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{completedOrdersCount}</Text>
            <Text style={styles.statLabel}>Pesanan Selesai</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{activeVouchersCount}</Text>
            <Text style={styles.statLabel}>Kupon Promo</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{reviewsCount}</Text>
            <Text style={styles.statLabel}>Ulasan Aktif</Text>
          </View>
        </View>

        <View style={styles.menuCard}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.menuSectionTitle}>Poin & Membership ({membershipTier})</Text>
              <Text style={styles.sectionSubText}>
                Dapat poin otomatis setiap pesanan selesai
              </Text>
            </View>
            <View style={{ backgroundColor: '#FEF3C7', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
              <Text style={{ fontWeight: '800', color: '#92400E', fontSize: 13 }}>
                🪙 {userPoints} Poin
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.menuCard}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.menuSectionTitle}>Status Pengajuan Saya</Text>
              <Text style={styles.sectionSubText}>
                Progres cek Admin & persetujuan Owner
              </Text>
            </View>
            <TouchableOpacity
              style={styles.btnMiniAdd}
              onPress={() => navigation.navigate('Contact')}
            >
              <Text style={styles.btnMiniAddText}>+ Ajukan</Text>
            </TouchableOpacity>
          </View>

          {isGuest ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyBoxText}>
                Masuk sebagai Pelanggan untuk melihat riwayat pengajuan katering, franchise, atau refund Anda.
              </Text>
            </View>
          ) : mySubmissions.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyBoxText}>
                Belum ada pengajuan katering, kerjasama, atau refund. Kirim melalui Pusat Bantuan & Kontak.
              </Text>
            </View>
          ) : (
            mySubmissions.map((sub) => {
              const meta = getSubmissionStatusMeta(sub.status);
              const stepNum = getSubmissionStep(sub.status);
              const isRejectedOrReturned =
                sub.status === SUBMISSION_STATUS.REJECTED ||
                sub.status === SUBMISSION_STATUS.RETURNED_BY_ADMIN;
              const previewText = sub.message || sub.reason || '-';

              return (
                <TouchableOpacity
                  key={sub.id}
                  style={styles.subCard}
                  activeOpacity={0.85}
                  onPress={() => setSelectedSubmission(sub)}
                >
                  <View style={styles.subTopRow}>
                    <Text style={styles.subSubject} numberOfLines={1}>
                      {getSubmissionTitle(sub)}
                    </Text>
                    <StatusBadge label={meta.label} variant={meta.variant} />
                  </View>

                  <Text style={styles.subMeta}>
                    {sub.id} • {formatSubmissionDate(sub.createdAt)}
                  </Text>
                  <Text style={styles.subMsg} numberOfLines={2}>
                    {previewText}
                  </Text>

                  <View style={styles.stepTrack}>
                    {['Diajukan', 'Cek Admin', 'Owner'].map((label, idx) => {
                      const targetStep = idx + 1;
                      const reached = stepNum >= targetStep;
                      const isErrorStep = isRejectedOrReturned && stepNum === targetStep;
                      return (
                        <View key={label} style={styles.stepItem}>
                          <View
                            style={[
                              styles.stepDot,
                              reached && styles.stepDotDone,
                              isErrorStep && styles.stepDotError,
                            ]}
                          />
                          <Text
                            style={[
                              styles.stepText,
                              reached && styles.stepTextDone,
                              isErrorStep && styles.stepTextError,
                            ]}
                          >
                            {label}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  {sub.ownerNotes || sub.adminNotes ? (
                    <View style={styles.notePreview}>
                      <Text style={styles.notePreviewText} numberOfLines={2}>
                        {sub.ownerNotes
                          ? `Owner: ${sub.ownerNotes}`
                          : `Admin (${sub.checkedBy || 'Tim'}): ${sub.adminNotes}`}
                      </Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.menuCard}>
          <Text style={styles.menuSectionTitle}>Akun & Preferensi</Text>

          <TouchableOpacity style={styles.menuItem} onPress={openEditModal}>
            <Text style={styles.itemIcon}>✏️</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemText}>Edit Profil Saya</Text>
              <Text style={styles.itemSub}>Ubah nama, email, dan nomor WhatsApp</Text>
            </View>
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={openAddressModal}>
            <Text style={styles.itemIcon}>📍</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemText}>Daftar Alamat Pengantaran</Text>
              <Text style={styles.itemSub} numberOfLines={1}>
                {defaultAddress
                  ? `${defaultAddress.label}: ${defaultAddress.address}`
                  : 'Belum ada alamat tersimpan'}
              </Text>
            </View>
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, { borderBottomWidth: 0 }]}
            onPress={() => navigation.navigate('Orders')}
          >
            <Text style={styles.itemIcon}>📦</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemText}>Riwayat & Lacak Pesanan</Text>
              <Text style={styles.itemSub}>{orders.length} pesanan tercatat</Text>
            </View>
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.menuCard}>
          <Text style={styles.menuSectionTitle}>Bantuan & Informasi</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('Contact')}
          >
            <Text style={styles.itemIcon}>💬</Text>
            <Text style={styles.itemText}>Pusat Bantuan & Kontak</Text>
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('About')}
          >
            <Text style={styles.itemIcon}>ℹ️</Text>
            <Text style={styles.itemText}>Tentang Jungut Fresh Cendol</Text>
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, { borderBottomWidth: 0 }]}
            onPress={() =>
              Alert.alert(
                'Syarat & Privasi',
                'Kebijakan privasi & syarat penggunaan layanan Jungut Fresh Cendol.'
              )
            }
          >
            <Text style={styles.itemIcon}>🛡️</Text>
            <Text style={styles.itemText}>Kebijakan Privasi</Text>
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.btnLogout}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Text style={styles.btnLogoutText}>
            {isGuest ? 'Masuk / Ganti Akun' : 'Keluar dari Akun'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Aplikasi Versi 1.0.0</Text>
      </ScrollView>

      {/* Modal Edit Profil */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setEditModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profil Saya</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.roleInfoBox}>
                <Text style={styles.roleInfoLabel}>Role Akun</Text>
                <Text style={styles.roleInfoVal}>{roleLabel}</Text>
              </View>

              <Text style={styles.inputLabel}>Nama Lengkap</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan nama lengkap"
                placeholderTextColor="#9CA3AF"
                value={editName}
                onChangeText={setEditName}
              />

              <Text style={styles.inputLabel}>Alamat Email</Text>
              <TextInput
                style={styles.input}
                placeholder="email@domain.com"
                placeholderTextColor="#9CA3AF"
                value={editEmail}
                onChangeText={setEditEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>Nomor HP / WhatsApp</Text>
              <TextInput
                style={styles.input}
                placeholder="08xxxxxxxxxx"
                placeholderTextColor="#9CA3AF"
                value={editPhone}
                onChangeText={setEditPhone}
                keyboardType="phone-pad"
              />

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.btnOutline}
                  onPress={() => setEditModalVisible(false)}
                >
                  <Text style={styles.btnOutlineText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnPrimary} onPress={handleSaveProfile}>
                  <Text style={styles.btnPrimaryText}>Simpan Profil</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal Daftar Alamat Pengantaran */}
      <Modal
        visible={addressModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setAddressModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.modalSheet, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Daftar Alamat Pengantaran</Text>
              <TouchableOpacity onPress={() => setAddressModalVisible(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {addresses.map((item) => (
                <View
                  key={item.id}
                  style={[styles.addrCard, item.isDefault && styles.addrCardActive]}
                >
                  <View style={styles.addrTopRow}>
                    <Text style={styles.addrLabel}>{item.label}</Text>
                    {item.isDefault && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultBadgeText}>Utama</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.addrRecipient}>
                    {item.recipient} • {item.phone}
                  </Text>
                  <Text style={styles.addrDetail}>{item.address}</Text>
                  <Text style={styles.addrZone}>Zona: {item.zone}</Text>

                  <View style={styles.addrActions}>
                    {!item.isDefault && (
                      <TouchableOpacity
                        style={styles.addrActionBtn}
                        onPress={() => setDefaultAddress(item.id)}
                      >
                        <Text style={styles.addrActionText}>Jadikan Utama</Text>
                      </TouchableOpacity>
                    )}
                    {addresses.length > 1 && (
                      <TouchableOpacity
                        style={styles.addrDeleteBtn}
                        onPress={() => removeAddress(item.id)}
                      >
                        <Text style={styles.addrDeleteText}>Hapus</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}

              {showAddAddressForm ? (
                <View style={styles.newAddrBox}>
                  <Text style={styles.newAddrTitle}>Tambah Alamat Baru</Text>

                  <Text style={styles.inputLabel}>Label Alamat</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Contoh: Rumah, Kantor, Kos"
                    placeholderTextColor="#9CA3AF"
                    value={addrLabel}
                    onChangeText={setAddrLabel}
                  />

                  <Text style={styles.inputLabel}>Nama Penerima</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Nama penerima"
                    placeholderTextColor="#9CA3AF"
                    value={addrRecipient}
                    onChangeText={setAddrRecipient}
                  />

                  <Text style={styles.inputLabel}>No. WhatsApp / HP</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="08xxxxxxxxxx"
                    placeholderTextColor="#9CA3AF"
                    value={addrPhone}
                    onChangeText={setAddrPhone}
                    keyboardType="phone-pad"
                  />

                  <Text style={styles.inputLabel}>Zona Pengiriman Bali</Text>
                  <View style={styles.zoneChipWrap}>
                    {BALI_ZONES.map((z) => (
                      <TouchableOpacity
                        key={z}
                        style={[
                          styles.zoneChip,
                          addrZone === z && styles.zoneChipActive,
                        ]}
                        onPress={() => setAddrZone(z)}
                      >
                        <Text
                          style={[
                            styles.zoneChipText,
                            addrZone === z && styles.zoneChipTextActive,
                          ]}
                        >
                          {z}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.inputLabel}>Alamat Lengkap</Text>
                  <TextInput
                    style={[styles.input, { height: 70 }]}
                    placeholder="Jalan, nomor rumah, dan patokan"
                    placeholderTextColor="#9CA3AF"
                    value={addrDetail}
                    onChangeText={setAddrDetail}
                    multiline
                  />

                  <View style={styles.modalBtnRow}>
                    <TouchableOpacity
                      style={styles.btnOutline}
                      onPress={() => setShowAddAddressForm(false)}
                    >
                      <Text style={styles.btnOutlineText}>Batal</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.btnPrimary} onPress={handleSaveAddress}>
                      <Text style={styles.btnPrimaryText}>Simpan Alamat</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.btnAddAddrToggle}
                  onPress={() => setShowAddAddressForm(true)}
                >
                  <Text style={styles.btnAddAddrToggleText}>+ Tambah Alamat Baru</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal Detail Status Pengajuan */}
      <Modal
        visible={Boolean(selectedSubmission)}
        animationType="fade"
        transparent
        onRequestClose={() => setSelectedSubmission(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detail Pengajuan</Text>
              <TouchableOpacity onPress={() => setSelectedSubmission(null)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedSubmission && (() => {
              const meta = getSubmissionStatusMeta(selectedSubmission.status);
              return (
                <ScrollView showsVerticalScrollIndicator={false}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailId}>{selectedSubmission.id}</Text>
                    <StatusBadge label={meta.label} variant={meta.variant} />
                  </View>
                  <Text style={styles.detailSubject}>
                    {getSubmissionTitle(selectedSubmission)}
                  </Text>
                  <Text style={styles.detailDate}>
                    Diajukan: {formatSubmissionDate(selectedSubmission.createdAt)}
                  </Text>

                  <View style={styles.detailBox}>
                    <Text style={styles.detailBoxLabel}>Isi Pengajuan</Text>
                    <Text style={styles.detailBoxText}>
                      {selectedSubmission.message || selectedSubmission.reason || '-'}
                    </Text>
                  </View>

                  <View style={styles.detailBox}>
                    <Text style={styles.detailBoxLabel}>Pengecekan Admin</Text>
                    <Text style={styles.detailBoxText}>
                      {selectedSubmission.adminNotes
                        ? `${selectedSubmission.adminNotes} (${selectedSubmission.checkedBy || 'Admin'}${selectedSubmission.checkedAt ? ` • ${selectedSubmission.checkedAt}` : ''})`
                        : 'Sedang menunggu pemeriksaan oleh Admin Operasional.'}
                    </Text>
                  </View>

                  <View style={styles.detailBox}>
                    <Text style={styles.detailBoxLabel}>Approval Owner / Super Admin</Text>
                    <Text style={styles.detailBoxText}>
                      {selectedSubmission.ownerNotes
                        ? `${selectedSubmission.ownerNotes}${selectedSubmission.approvedAt ? ` (${selectedSubmission.approvedAt})` : ''}`
                        : 'Menunggu keputusan final dari Owner.'}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.btnCloseFull}
                    onPress={() => setSelectedSubmission(null)}
                  >
                    <Text style={styles.btnPrimaryText}>Tutup</Text>
                  </TouchableOpacity>
                </ScrollView>
              );
            })()}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { padding: 16, paddingBottom: 110 },
  guestBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
    gap: 10,
  },
  guestBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#D97706',
  },
  guestLoginBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  guestLoginBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  profileHeader: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  avatarEmoji: { fontSize: 34 },
  userName: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  userEmail: { fontSize: 13, color: COLORS.gray, marginTop: 2 },
  userPhone: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  roleBadgeText: { fontSize: 11, fontWeight: '800' },
  memberBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  memberText: { fontSize: 11, fontWeight: '700', color: COLORS.primaryDark },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    marginBottom: 14,
    elevation: 2,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: 11, color: COLORS.gray, marginTop: 2 },
  statDivider: {
    width: 1,
    height: '70%',
    backgroundColor: COLORS.grayBorder,
    alignSelf: 'center',
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  menuSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.gray,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  sectionSubText: { fontSize: 11, color: COLORS.gray },
  btnMiniAdd: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  btnMiniAddText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  emptyBox: {
    backgroundColor: COLORS.grayLight,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  emptyBoxText: {
    fontSize: 12,
    color: COLORS.gray,
    textAlign: 'center',
    lineHeight: 18,
  },
  subCard: {
    backgroundColor: COLORS.grayLight,
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
  },
  subTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  subSubject: { flex: 1, fontSize: 13, fontWeight: '800', color: COLORS.text },
  subMeta: { fontSize: 11, color: COLORS.gray, marginTop: 3 },
  subMsg: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 6,
    lineHeight: 17,
  },
  stepTrack: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.grayBorder,
  },
  stepItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.grayBorder,
  },
  stepDotDone: { backgroundColor: COLORS.primary },
  stepDotError: { backgroundColor: COLORS.red },
  stepText: { fontSize: 11, color: COLORS.gray, fontWeight: '600' },
  stepTextDone: { color: COLORS.primaryDark, fontWeight: '700' },
  stepTextError: { color: '#DC2626', fontWeight: '700' },
  notePreview: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
  },
  notePreviewText: { fontSize: 11, color: COLORS.textSecondary, fontStyle: 'italic' },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
    gap: 12,
  },
  itemIcon: { fontSize: 18 },
  itemText: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.text },
  itemSub: { fontSize: 11, color: COLORS.gray, marginTop: 2 },
  arrowText: { fontSize: 20, color: COLORS.gray },
  btnLogout: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  btnLogoutText: { color: '#DC2626', fontWeight: '700', fontSize: 14 },
  versionText: { fontSize: 11, color: COLORS.gray, textAlign: 'center' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  modalClose: { fontSize: 18, fontWeight: '800', color: COLORS.gray, padding: 4 },
  roleInfoBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 6,
  },
  roleInfoLabel: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  roleInfoVal: { fontSize: 12, fontWeight: '800', color: COLORS.primaryDark },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.text,
  },
  modalBtnRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
  btnOutline: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnOutlineText: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  btnPrimary: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnCloseFull: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 12,
  },
  btnPrimaryText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  addrCard: {
    backgroundColor: COLORS.grayLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
  },
  addrCardActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  addrTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  addrLabel: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  defaultBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  defaultBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  addrRecipient: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  addrDetail: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  addrZone: { fontSize: 11, color: COLORS.gray, marginTop: 3 },
  addrActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  addrActionBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  addrActionText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  addrDeleteBtn: {
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  addrDeleteText: { fontSize: 11, fontWeight: '700', color: '#DC2626' },
  btnAddAddrToggle: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  btnAddAddrToggleText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  newAddrBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    marginTop: 6,
  },
  newAddrTitle: { fontSize: 14, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  zoneChipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  zoneChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
  },
  zoneChipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  zoneChipText: { fontSize: 11, color: COLORS.gray, fontWeight: '600' },
  zoneChipTextActive: { color: COLORS.primaryDark, fontWeight: '700' },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailId: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  detailSubject: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  detailDate: { fontSize: 12, color: COLORS.gray, marginTop: 2, marginBottom: 12 },
  detailBox: {
    backgroundColor: COLORS.grayLight,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  detailBoxLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.gray,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  detailBoxText: { fontSize: 13, color: COLORS.text, lineHeight: 19 },
});
