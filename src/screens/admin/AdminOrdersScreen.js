import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  StatusBar,
  Alert,
  Image,
} from 'react-native';
import { COLORS } from '../../data/menuData';
import {
  ORDER_STATUS,
  ORDER_TIMELINE_STEPS,
  normalizeOrderStatus,
  getOrderStatusMeta,
} from '../../data/orderData';
import { useApp } from '../../context/AppContext';

export const ADMIN_ORDER_FILTERS = ['Perlu Dicek', 'Diproses/Dikirim', 'Selesai'];

const IN_PROGRESS_STATUSES = new Set([
  ORDER_STATUS.DIBAYAR,
  ORDER_STATUS.SEDANG_DIKIRIM,
  ORDER_STATUS.DIAMBIL,
]);

const NEXT_STAGE_ACTIONS = {
  [ORDER_STATUS.PENDING]: {
    nextStatus: ORDER_STATUS.DIBAYAR,
    buttonLabel: '✓ Verifikasi Pembayaran',
    confirmTitle: 'Konfirmasi Pembayaran',
    confirmDesc: 'Tandai pembayaran valid dan lanjutkan pesanan ke tahap Diproses?',
  },
  [ORDER_STATUS.DIBAYAR]: {
    nextStatus: ORDER_STATUS.SEDANG_DIKIRIM,
    buttonLabel: '🛵 Kirim via Kurir',
    confirmTitle: 'Kirim Pesanan',
    confirmDesc: 'Ubah status pesanan menjadi Sedang Dikirim oleh kurir?',
  },
  [ORDER_STATUS.SEDANG_DIKIRIM]: {
    nextStatus: ORDER_STATUS.DIAMBIL,
    buttonLabel: '📍 Konfirmasi Tiba',
    confirmTitle: 'Konfirmasi Pesanan Tiba',
    confirmDesc: 'Konfirmasi bahwa pesanan telah tiba di lokasi penerima?',
  },
  [ORDER_STATUS.DIAMBIL]: {
    nextStatus: ORDER_STATUS.SELESAI,
    buttonLabel: '✅ Selesaikan Pesanan',
    confirmTitle: 'Selesaikan Pesanan',
    confirmDesc: 'Tandai pesanan ini telah selesai?',
  },
};

/**
 * Returns the primary next-stage action metadata for a given order status,
 * or null once the order reaches `SELESAI`.
 */
export function getAdminNextAction(status) {
  const canonical = normalizeOrderStatus(status);
  return NEXT_STAGE_ACTIONS[canonical] || null;
}

/**
 * Filters orders by Admin operational tab (`Perlu Dicek`, `Diproses/Dikirim`, `Selesai`)
 * and optional invoice/customer search query.
 */
export function filterAdminOrders(orders = [], filterTab = 'Perlu Dicek', query = '') {
  const normalizedQuery = String(query || '').trim().toLowerCase();

  return orders.filter((order) => {
    const canonical = normalizeOrderStatus(order?.status);
    let matchesTab = true;
    if (filterTab === 'Perlu Dicek') {
      matchesTab = canonical === ORDER_STATUS.PENDING;
    } else if (filterTab === 'Diproses/Dikirim') {
      matchesTab = IN_PROGRESS_STATUSES.has(canonical);
    } else if (filterTab === 'Selesai') {
      matchesTab = canonical === ORDER_STATUS.SELESAI;
    }

    if (!matchesTab) return false;
    if (!normalizedQuery) return true;

    const invoiceMatch = String(order?.id || '')
      .toLowerCase()
      .includes(normalizedQuery);
    const customerMatch = String(order?.customerName || '')
      .toLowerCase()
      .includes(normalizedQuery);
    return invoiceMatch || customerMatch;
  });
}

export default function AdminOrdersScreen() {
  const appContext = useApp() || {};
  const orders = appContext.orders || [];
  const updateOrderStatus = appContext.updateOrderStatus;
  const getOrderChats = appContext.getOrderChats || (() => []);
  const sendChatMessage = appContext.sendChatMessage;

  const [activeFilter, setActiveFilter] = useState('Perlu Dicek');
  const [searchQuery, setSearchQuery] = useState('');
  const [chatOrderId, setChatOrderId] = useState(null);
  const [chatInput, setChatInput] = useState('');

  const filteredOrders = filterAdminOrders(orders, activeFilter, searchQuery);

  const tabCounts = {
    'Perlu Dicek': filterAdminOrders(orders, 'Perlu Dicek').length,
    'Diproses/Dikirim': filterAdminOrders(orders, 'Diproses/Dikirim').length,
    Selesai: filterAdminOrders(orders, 'Selesai').length,
  };

  const handleStatusChange = (orderId, targetStatus, title, message) => {
    if (typeof updateOrderStatus !== 'function') return;
    Alert.alert(title, message, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Konfirmasi',
        onPress: () => updateOrderStatus(orderId, targetStatus),
      },
    ]);
  };

  const handleSendChat = () => {
    if (!chatOrderId || typeof sendChatMessage !== 'function') return;
    const res = sendChatMessage(chatOrderId, {
      message: chatInput,
      senderType: 'kurir',
    });
    if (res?.ok) {
      setChatInput('');
    }
  };

  const activeChatMessages = chatOrderId ? getOrderChats(chatOrderId) : [];

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

      <View style={styles.headerBanner}>
        <View style={styles.adminBadge}>
          <Text style={styles.adminBadgeText}>ADMIN OPERASIONAL</Text>
        </View>
        <Text style={styles.headerTitle}>Verifikasi & Pengiriman Pesanan</Text>
        <Text style={styles.headerSub}>
          Konfirmasi pembayaran dan perbarui 5 tahap pengiriman secara langsung
        </Text>
      </View>

      <View style={styles.searchWrapper}>
        <TextInput
          style={styles.searchInput}
          placeholder="Cari nomor invoice atau nama pelanggan..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.tabRow}>
        {ADMIN_ORDER_FILTERS.map((tab) => {
          const isActive = activeFilter === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.tabBtn, isActive && styles.tabBtnActive]}
              onPress={() => setActiveFilter(tab)}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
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
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text style={styles.emptyTitle}>Tidak Ada Pesanan</Text>
            <Text style={styles.emptySub}>
              Belum ada pesanan pada kategori "{activeFilter}".
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => {
            const meta = getOrderStatusMeta(order.status);
            const nextAction = getAdminNextAction(order.status);

            return (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.cardTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.invoiceText}>{order.id}</Text>
                    <Text style={styles.dateText}>{order.date}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: meta.bg }]}>
                    <Text style={[styles.statusBadgeText, { color: meta.text }]}>
                      {meta.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.customerBox}>
                  <Text style={styles.customerName}>
                    👤 {order.customerName || 'Pelanggan'} •{' '}
                    {order.customerPhone || order.phone || '-'}
                  </Text>
                  <Text style={styles.addressText}>
                    📍 {order.address || '-'} ({order.zone || 'Bali'})
                  </Text>
                  <Text style={styles.paymentText}>
                    💳 {order.paymentMethod || 'QRIS'}
                  </Text>
                </View>

                <View style={styles.itemsBox}>
                  {(order.items || []).map((item, idx) => (
                    <Text key={idx} style={styles.itemLine}>
                      • {item.qty}x {item.name} — Rp{' '}
                      {((item.price || 0) * (item.qty || 1)).toLocaleString('id-ID')}
                    </Text>
                  ))}
                  <Text style={styles.totalText}>
                    Total Tagihan: Rp {(order.total || 0).toLocaleString('id-ID')}
                  </Text>
                </View>

                <Text style={styles.stageLabel}>Tahap Pengiriman (5 Step)</Text>
                <View style={styles.stagesRow}>
                  {ORDER_TIMELINE_STEPS.map((st) => {
                    const isDone = st.step <= meta.step;
                    const isCurrent = st.step === meta.step;
                    return (
                      <TouchableOpacity
                        key={st.step}
                        style={[
                          styles.stageChip,
                          isDone && styles.stageChipDone,
                          isCurrent && styles.stageChipCurrent,
                        ]}
                        onPress={() =>
                          handleStatusChange(
                            order.id,
                            st.status,
                            `Ubah ke Tahap ${st.step}`,
                            `Set status ${order.id} menjadi "${st.title}"?`
                          )
                        }
                        activeOpacity={0.8}
                      >
                        <Text style={styles.stageChipEmoji}>{st.emoji}</Text>
                        <Text
                          style={[
                            styles.stageChipNum,
                            isDone && styles.stageChipNumDone,
                          ]}
                        >
                          {st.step}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.actionRow}>
                  {nextAction ? (
                    <TouchableOpacity
                      style={styles.primaryActionBtn}
                      onPress={() =>
                        handleStatusChange(
                          order.id,
                          nextAction.nextStatus,
                          nextAction.confirmTitle,
                          nextAction.confirmDesc
                        )
                      }
                      activeOpacity={0.85}
                    >
                      <Text style={styles.primaryActionText}>
                        {nextAction.buttonLabel}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.completedPill}>
                      <Text style={styles.completedPillText}>
                        ✓ Transaksi Selesai
                      </Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={styles.chatBtn}
                    onPress={() => setChatOrderId(order.id)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.chatBtnText}>💬 Chat</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal
        visible={Boolean(chatOrderId)}
        animationType="slide"
        onRequestClose={() => setChatOrderId(null)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Chat Kurir & Pelanggan</Text>
              <Text style={styles.modalSub}>{chatOrderId}</Text>
            </View>
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setChatOrderId(null)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.chatScroll}
            contentContainerStyle={{ paddingBottom: 16 }}
          >
            {activeChatMessages.length === 0 ? (
              <Text style={styles.emptyChatText}>
                Belum ada riwayat pesan untuk pesanan ini.
              </Text>
            ) : (
              activeChatMessages.map((msg) => {
                const isStaffMsg = msg.senderType === 'kurir';
                const isSystem = msg.senderType === 'system';
                if (isSystem) {
                  return (
                    <View key={msg.id} style={styles.systemBubble}>
                      <Text style={styles.systemBubbleText}>{msg.message}</Text>
                    </View>
                  );
                }
                return (
                  <View
                    key={msg.id}
                    style={[
                      styles.chatBubble,
                      isStaffMsg ? styles.bubbleStaff : styles.bubbleCustomer,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chatSender,
                        isStaffMsg && { color: 'rgba(255,255,255,0.85)' },
                      ]}
                    >
                      {msg.senderName}
                    </Text>
                    {msg.imageUri ? (
                      <Image
                        source={{ uri: msg.imageUri }}
                        style={{ width: 180, height: 130, borderRadius: 10, marginTop: 6, marginBottom: 4 }}
                        resizeMode="cover"
                      />
                    ) : null}
                    <Text
                      style={[
                        styles.chatText,
                        isStaffMsg && { color: COLORS.white },
                      ]}
                    >
                      {msg.message}
                    </Text>
                  </View>
                );
              })
            )}
          </ScrollView>

          <View style={styles.chatInputBar}>
            <TextInput
              style={styles.chatInput}
              placeholder="Balas pesan pelanggan..."
              placeholderTextColor="#9CA3AF"
              value={chatInput}
              onChangeText={setChatInput}
            />
            <TouchableOpacity
              style={styles.sendBtn}
              onPress={handleSendChat}
              activeOpacity={0.85}
            >
              <Text style={styles.sendBtnText}>Kirim</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.white,
  },
  headerSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 3,
  },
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
    gap: 8,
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
  tabBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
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
  orderCard: {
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
  invoiceText: { fontSize: 15, fontWeight: '800', color: COLORS.primaryDark },
  dateText: { fontSize: 11, color: COLORS.gray, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusBadgeText: { fontSize: 11, fontWeight: '700' },
  divider: { height: 1, backgroundColor: COLORS.grayBorder, marginVertical: 10 },
  customerBox: { gap: 3, marginBottom: 10 },
  customerName: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  addressText: { fontSize: 12, color: COLORS.textSecondary },
  paymentText: { fontSize: 12, color: COLORS.brown, fontWeight: '600' },
  itemsBox: {
    backgroundColor: COLORS.grayLight,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  itemLine: { fontSize: 12, color: COLORS.text, marginBottom: 3 },
  totalText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginTop: 4,
  },
  stageLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.gray,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  stagesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 12,
  },
  stageChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
  },
  stageChipDone: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  stageChipCurrent: {
    borderColor: COLORS.accent,
    borderWidth: 2,
  },
  stageChipEmoji: { fontSize: 13 },
  stageChipNum: { fontSize: 11, fontWeight: '700', color: COLORS.gray },
  stageChipNumDone: { color: COLORS.primaryDark },
  actionRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  primaryActionBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryActionText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  completedPill: {
    flex: 1,
    backgroundColor: '#D1FAE5',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
  },
  completedPillText: { color: '#059669', fontSize: 13, fontWeight: '700' },
  chatBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  chatBtnText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  modalContainer: { flex: 1, backgroundColor: '#F3F4F6' },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 45,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayBorder,
  },
  modalTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  modalSub: { fontSize: 12, color: COLORS.primary, fontWeight: '700', marginTop: 2 },
  modalCloseBtn: { padding: 8 },
  modalCloseText: { fontSize: 18, color: COLORS.gray, fontWeight: '700' },
  chatScroll: { flex: 1, padding: 16 },
  emptyChatText: {
    textAlign: 'center',
    color: COLORS.gray,
    fontSize: 13,
    marginTop: 24,
  },
  systemBubble: {
    alignSelf: 'center',
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 10,
  },
  systemBubbleText: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center' },
  chatBubble: { maxWidth: '80%', padding: 12, borderRadius: 14, marginBottom: 10 },
  bubbleCustomer: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white,
    borderBottomLeftRadius: 2,
  },
  bubbleStaff: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 2,
  },
  chatSender: { fontSize: 11, fontWeight: '700', color: COLORS.gray, marginBottom: 2 },
  chatText: { fontSize: 14, color: COLORS.text, lineHeight: 20 },
  chatInputBar: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.grayBorder,
    gap: 10,
  },
  chatInput: {
    flex: 1,
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
    color: COLORS.text,
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  sendBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
});
