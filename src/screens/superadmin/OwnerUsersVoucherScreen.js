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
import { ROLES, ROLE_LABELS } from '../../data/authData';
import { useApp, isVoucherUsable } from '../../context/AppContext';
import { AppButton, BrandCard, StatusBadge } from '../../components';

export const OWNER_MANAGEMENT_TABS = ['Kelola Pengguna', 'Voucher Promo'];
export const USER_ROLE_FILTERS = ['Semua', 'Customer', 'Admin', 'Owner'];

/**
 * Filter registered users by role chip and optional name/email search query.
 */
export function filterOwnerUsers(
  users = [],
  roleFilter = 'Semua',
  searchQuery = ''
) {
  const q = String(searchQuery || '').trim().toLowerCase();

  return (Array.isArray(users) ? users : []).filter((u) => {
    if (!u) return false;
    let matchesRole = true;
    if (roleFilter === 'Customer') matchesRole = u.role === ROLES.CUSTOMER;
    else if (roleFilter === 'Admin') matchesRole = u.role === ROLES.ADMIN;
    else if (roleFilter === 'Owner') matchesRole = u.role === ROLES.SUPER_ADMIN;

    if (!matchesRole) return false;
    if (!q) return true;

    return (
      String(u.name || '').toLowerCase().includes(q) ||
      String(u.email || '').toLowerCase().includes(q)
    );
  });
}

/**
 * Derive StatusBadge label & variant for a promo voucher record.
 */
export function getVoucherStatusMeta(voucher) {
  if (!voucher) return { label: 'Tidak Valid', variant: 'neutral' };
  const statusUpper = String(voucher.status || '').trim().toUpperCase();
  if (statusUpper === 'REJECTED') {
    return { label: 'Ditolak Owner', variant: 'danger' };
  }
  if (voucher.approved === false || statusUpper === 'PENDING_APPROVAL') {
    return { label: 'Menunggu Approval', variant: 'warning' };
  }
  if (isVoucherUsable(voucher)) {
    return { label: 'Aktif & Disetujui', variant: 'success' };
  }
  return { label: 'Nonaktif', variant: 'neutral' };
}

function getRoleBadgeVariant(userRole) {
  if (userRole === ROLES.SUPER_ADMIN) return 'warning';
  if (userRole === ROLES.ADMIN) return 'info';
  return 'success';
}

export default function OwnerUsersVoucherScreen() {
  const appContext = useApp() || {};
  const users = Array.isArray(appContext.users) ? appContext.users : [];
  const vouchers = Array.isArray(appContext.vouchers) ? appContext.vouchers : [];
  const currentUser = appContext.currentUser;
  const updateUserRole = appContext.updateUserRole;
  const toggleUserActive = appContext.toggleUserActive;
  const createVoucher = appContext.createVoucher;
  const approveVoucher = appContext.approveVoucher;
  const toggleVoucherActive = appContext.toggleVoucherActive;

  const [activeSection, setActiveSection] = useState('Kelola Pengguna');
  const [roleFilter, setRoleFilter] = useState('Semua');
  const [userSearch, setUserSearch] = useState('');

  const [voucherCode, setVoucherCode] = useState('');
  const [voucherPercent, setVoucherPercent] = useState('');
  const [voucherDesc, setVoucherDesc] = useState('');

  const filteredUsers = filterOwnerUsers(users, roleFilter, userSearch);

  const handleSwitchUserRole = (user) => {
    if (typeof updateUserRole !== 'function') return;
    const nextRole =
      user.role === ROLES.ADMIN ? ROLES.CUSTOMER : ROLES.ADMIN;
    const result = updateUserRole(user.id, nextRole);
    if (result && result.ok === false) {
      Alert.alert('Gagal Mengubah Role', result.error);
      return;
    }
    Alert.alert(
      'Role Diperbarui',
      `${user.name} kini berperan sebagai ${ROLE_LABELS[nextRole]}.`
    );
  };

  const handleToggleUserActive = (user) => {
    if (typeof toggleUserActive !== 'function') return;
    const result = toggleUserActive(user.id);
    if (result && result.ok === false) {
      Alert.alert('Tidak Diizinkan', result.error);
      return;
    }
    Alert.alert(
      'Status Akun Diperbarui',
      `${user.name} sekarang ${result.isActive ? 'Aktif' : 'Dinonaktifkan'}.`
    );
  };

  const handleCreateVoucher = (autoApprove) => {
    if (typeof createVoucher !== 'function') return;
    const result = createVoucher({
      code: voucherCode,
      discountPercent: voucherPercent,
      description: voucherDesc,
      autoApprove,
    });
    if (!result.ok) {
      Alert.alert('Validasi Voucher', result.error);
      return;
    }
    setVoucherCode('');
    setVoucherPercent('');
    setVoucherDesc('');
    Alert.alert(
      autoApprove ? 'Voucher Ditambahkan & Disetujui' : 'Voucher Diajukan',
      autoApprove
        ? `Kode ${result.voucher.code} (${result.voucher.discountPercent}%) langsung aktif dan siap dipakai di Keranjang.`
        : `Kode ${result.voucher.code} (${result.voucher.discountPercent}%) masuk daftar menunggu approval Owner.`
    );
  };

  const handleApproveVoucher = (voucher, approved) => {
    if (typeof approveVoucher !== 'function') return;
    const result = approveVoucher(voucher.id || voucher.code, approved);
    if (result && result.ok === false) {
      Alert.alert('Gagal', result.error);
      return;
    }
    Alert.alert(
      approved ? 'Voucher Disetujui' : 'Voucher Ditolak',
      approved
        ? `Voucher ${voucher.code} telah disetujui dan langsung aktif di Keranjang.`
        : `Voucher ${voucher.code} ditolak.`
    );
  };

  const handleToggleVoucherActive = (voucher) => {
    if (typeof toggleVoucherActive !== 'function') return;
    const result = toggleVoucherActive(voucher.id || voucher.code);
    if (result && result.ok === false) {
      Alert.alert('Tidak Dapat Diaktifkan', result.error);
      return;
    }
    Alert.alert(
      'Status Voucher Diperbarui',
      `Voucher ${voucher.code} sekarang ${result.active ? 'Aktif' : 'Nonaktif'}.`
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.brown} barStyle="light-content" />

      <View style={styles.headerBanner}>
        <View style={styles.ownerBadge}>
          <Text style={styles.ownerBadgeText}>OWNER / SUPER ADMIN</Text>
        </View>
        <Text style={styles.headerTitle}>Manajemen Role & Voucher</Text>
        <Text style={styles.headerSub}>
          Kelola peran pengguna (Customer ↔ Admin) & approval voucher promo
        </Text>
      </View>

      <View style={styles.segmentRow}>
        {OWNER_MANAGEMENT_TABS.map((tab) => {
          const active = activeSection === tab;
          const count = tab === 'Kelola Pengguna' ? users.length : vouchers.length;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.segmentBtn, active && styles.segmentBtnActive]}
              onPress={() => setActiveSection(tab)}
              activeOpacity={0.85}
            >
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                {tab} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {activeSection === 'Kelola Pengguna' ? (
          <View>
            <TextInput
              style={styles.searchInput}
              placeholder="Cari nama atau email pengguna..."
              placeholderTextColor="#9CA3AF"
              value={userSearch}
              onChangeText={setUserSearch}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {USER_ROLE_FILTERS.map((filter) => {
                const isSelected = roleFilter === filter;
                return (
                  <TouchableOpacity
                    key={filter}
                    style={[
                      styles.filterChip,
                      isSelected && styles.filterChipActive,
                    ]}
                    onPress={() => setRoleFilter(filter)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        isSelected && styles.filterChipTextActive,
                      ]}
                    >
                      {filter}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {filteredUsers.length === 0 ? (
              <BrandCard>
                <Text style={styles.emptyText}>
                  Tidak ada pengguna yang sesuai dengan filter.
                </Text>
              </BrandCard>
            ) : (
              filteredUsers.map((user) => {
                const isOwner = user.role === ROLES.SUPER_ADMIN;
                const isActive = user.isActive !== false;
                const isSelf = currentUser?.id === user.id;
                const roleLabel = ROLE_LABELS[user.role] || user.role;
                const switchLabel =
                  user.role === ROLES.ADMIN
                    ? 'Jadikan Customer'
                    : 'Jadikan Admin';

                return (
                  <BrandCard key={user.id} style={styles.itemCard}>
                    <View style={styles.itemTopRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.userName}>{user.name}</Text>
                        <Text style={styles.userEmail}>{user.email}</Text>
                        {user.phone ? (
                          <Text style={styles.userPhone}>📞 {user.phone}</Text>
                        ) : null}
                      </View>
                      <View style={styles.badgeStack}>
                        <StatusBadge
                          label={roleLabel}
                          variant={getRoleBadgeVariant(user.role)}
                        />
                        <StatusBadge
                          label={isActive ? 'Aktif' : 'Nonaktif'}
                          variant={isActive ? 'success' : 'danger'}
                        />
                      </View>
                    </View>

                    {isOwner ? (
                      <View style={styles.protectedNote}>
                        <Text style={styles.protectedNoteText}>
                          👑 Akun Owner / Super Admin terlindungi dari perubahan role.
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.actionRow}>
                        <AppButton
                          title={switchLabel}
                          variant="secondary"
                          onPress={() => handleSwitchUserRole(user)}
                          style={styles.smallBtn}
                          textStyle={styles.smallBtnText}
                        />
                        <AppButton
                          title={isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          variant={isActive ? 'danger' : 'primary'}
                          disabled={isSelf}
                          onPress={() => handleToggleUserActive(user)}
                          style={styles.smallBtn}
                          textStyle={styles.smallBtnText}
                        />
                      </View>
                    )}
                  </BrandCard>
                );
              })
            )}
          </View>
        ) : (
          <View>
            <BrandCard title="Tambah Kode Voucher Promo Baru">
              <Text style={styles.inputLabel}>Kode Promo</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Contoh: HEMAT15"
                placeholderTextColor="#9CA3AF"
                value={voucherCode}
                onChangeText={setVoucherCode}
                autoCapitalize="characters"
              />

              <Text style={styles.inputLabel}>Persentase Diskon (%)</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Contoh: 15 (1 - 100)"
                placeholderTextColor="#9CA3AF"
                value={voucherPercent}
                onChangeText={setVoucherPercent}
                keyboardType="numeric"
              />

              <Text style={styles.inputLabel}>Deskripsi Singkat</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Contoh: Diskon spesial akhir pekan"
                placeholderTextColor="#9CA3AF"
                value={voucherDesc}
                onChangeText={setVoucherDesc}
              />

              <View style={styles.actionRow}>
                <AppButton
                  title="Simpan (Menunggu Approval)"
                  variant="secondary"
                  onPress={() => handleCreateVoucher(false)}
                  style={styles.smallBtn}
                  textStyle={styles.smallBtnText}
                />
                <AppButton
                  title="Tambah & Setujui"
                  variant="primary"
                  onPress={() => handleCreateVoucher(true)}
                  style={styles.smallBtn}
                  textStyle={styles.smallBtnText}
                />
              </View>
            </BrandCard>

            <Text style={styles.listHeading}>
              Daftar Voucher Promo ({vouchers.length})
            </Text>

            {vouchers.map((v) => {
              const statusMeta = getVoucherStatusMeta(v);
              const isPending =
                v.approved === false ||
                String(v.status || '').toUpperCase() === 'PENDING_APPROVAL';
              const isRejected =
                String(v.status || '').toUpperCase() === 'REJECTED';

              return (
                <BrandCard key={v.id || v.code} style={styles.itemCard}>
                  <View style={styles.itemTopRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.voucherCode}>{v.code}</Text>
                      <Text style={styles.voucherPercent}>
                        Diskon {v.discountPercent}%
                      </Text>
                    </View>
                    <StatusBadge
                      label={statusMeta.label}
                      variant={statusMeta.variant}
                    />
                  </View>

                  {v.description ? (
                    <Text style={styles.voucherDesc}>{v.description}</Text>
                  ) : null}

                  {v.approvedBy ? (
                    <Text style={styles.voucherMeta}>
                      Diproses oleh: {v.approvedBy}
                    </Text>
                  ) : null}

                  {isPending ? (
                    <View style={styles.actionRow}>
                      <AppButton
                        title="✓ Approve"
                        variant="primary"
                        onPress={() => handleApproveVoucher(v, true)}
                        style={styles.smallBtn}
                        textStyle={styles.smallBtnText}
                      />
                      <AppButton
                        title="✕ Tolak"
                        variant="danger"
                        onPress={() => handleApproveVoucher(v, false)}
                        style={styles.smallBtn}
                        textStyle={styles.smallBtnText}
                      />
                    </View>
                  ) : isRejected ? (
                    <View style={styles.actionRow}>
                      <AppButton
                        title="✓ Setujui Ulang"
                        variant="primary"
                        onPress={() => handleApproveVoucher(v, true)}
                        style={styles.smallBtn}
                        textStyle={styles.smallBtnText}
                      />
                    </View>
                  ) : (
                    <View style={styles.actionRow}>
                      <AppButton
                        title={
                          v.active !== false
                            ? 'Nonaktifkan Voucher'
                            : 'Aktifkan Voucher'
                        }
                        variant={v.active !== false ? 'danger' : 'primary'}
                        onPress={() => handleToggleVoucherActive(v)}
                        style={styles.smallBtn}
                        textStyle={styles.smallBtnText}
                      />
                    </View>
                  )}
                </BrandCard>
              );
            })}
          </View>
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
  segmentRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 10,
  },
  segmentBtn: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.grayBorder,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: COLORS.brown,
    borderColor: COLORS.brown,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.white,
  },
  scroll: {
    padding: 16,
    paddingBottom: 110,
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
    marginBottom: 10,
  },
  filterRow: {
    gap: 8,
    marginBottom: 14,
  },
  filterChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.white,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.gray,
    textAlign: 'center',
    paddingVertical: 10,
  },
  itemCard: {
    marginBottom: 12,
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  userName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  userPhone: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 2,
  },
  badgeStack: {
    alignItems: 'flex-end',
    gap: 5,
  },
  protectedNote: {
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 10,
  },
  protectedNoteText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D97706',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  smallBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  smallBtnText: {
    fontSize: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  formInput: {
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
  },
  listHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 10,
  },
  voucherCode: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.brown,
    letterSpacing: 0.8,
  },
  voucherPercent: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  voucherDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  voucherMeta: {
    fontSize: 11,
    color: COLORS.gray,
    marginBottom: 10,
  },
});
