import React, { useState, useEffect } from 'react';
import MapView, { Marker } from 'react-native-maps';
import * as ImagePicker from 'expo-image-picker';
import {
  View, Text, ScrollView, StyleSheet, Image,
  TouchableOpacity, TextInput, Modal, StatusBar, Alert,
} from 'react-native';
import { COLORS } from '../../data/menuData';
import {
  ORDER_TIMELINE_STEPS,
  ORDER_STATUS,
  getOrderStepIndex,
  getOrderStatusMeta,
  getSubmissionStatusMeta,
} from '../../data/orderData';
import { AppButton, StatusBadge } from '../../components';
import { useApp } from '../../context/AppContext';

const SAMPLE_PROOF_ASSET = require('../../../assets/images/campur.jpeg');

/**
 * Resolve bundled asset, demo placeholder, or remote/file image URI into an Image source.
 */
function resolveImageSource(uri) {
  if (!uri || uri === 'demo-proof') return SAMPLE_PROOF_ASSET;
  return typeof uri === 'string' ? { uri } : uri;
}

function formatMsgTime(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export default function OrderTrackScreen({ route }) {
  const { order: routeOrder } = route.params;
  const {
    orders,
    getOrderChats,
    sendChatMessage,
    submissions,
    createOrderRefundSubmission,
  } = useApp();

  const liveOrder = orders.find((o) => o.id === routeOrder.id) || routeOrder;
  const currentStep = getOrderStepIndex(liveOrder.status);
  const statusMeta = getOrderStatusMeta(liveOrder.status);
  const messages = getOrderChats(liveOrder.id);
  const refundSubmission = submissions.find(
    (s) => s.type === 'REFUND_CANCEL' && s.invoiceNumber === liveOrder.id
  );

  const [chatVisible, setChatVisible] = useState(false);
  const [inputText, setInputText] = useState('');
  const [selectedImageUri, setSelectedImageUri] = useState(null);
  const [refundVisible, setRefundVisible] = useState(false);
  const [refundReason, setRefundReason] = useState('');
  const [courierProgress, setCourierProgress] = useState(0.25);

  const outletCoords = { latitude: -8.6478, longitude: 115.2528 };
  const destCoords = liveOrder?.coords || { latitude: -8.665, longitude: 115.225 };
  const isDelivering = liveOrder.status === 'SEDANG_DIKIRIM';

  useEffect(() => {
    if (!isDelivering) return;
    const timer = setInterval(() => {
      setCourierProgress((prev) => (prev >= 0.9 ? 0.2 : Number((prev + 0.1).toFixed(2))));
    }, 2000);
    return () => clearInterval(timer);
  }, [isDelivering]);

  const courierCoords = {
    latitude: outletCoords.latitude + (destCoords.latitude - outletCoords.latitude) * courierProgress,
    longitude: outletCoords.longitude + (destCoords.longitude - outletCoords.longitude) * courierProgress,
  };

  const handleRefundSubmit = () => {
    const res = createOrderRefundSubmission({
      invoiceNumber: liveOrder.id,
      reason: refundReason,
    });
    if (!res.ok) {
      Alert.alert('Peringatan', res.error);
      return;
    }
    setRefundReason('');
    setRefundVisible(false);
    Alert.alert('Pengajuan Terkirim', 'Permintaan pembatalan/refund telah dikirim ke antrean Admin.');
  };

  const handlePickGalleryPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Izin Ditolak', 'Izinkan akses galeri untuk mengirim foto di chat.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      setSelectedImageUri(result.assets[0].uri);
    }
  };

  const handleSendMessage = () => {
    const res = sendChatMessage(liveOrder.id, {
      message: inputText,
      imageUri: selectedImageUri || null,
    });
    if (!res.ok) {
      Alert.alert('Pesan Kosong', res.error);
      return;
    }
    setInputText('');
    setSelectedImageUri(null);
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {isDelivering ? (
          <View style={styles.headerCard}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 8 }}>
              Peta Lokasi Kurir (Live GPS Simulasi) 🛵
            </Text>
            <View style={{ height: 200, borderRadius: 14, overflow: 'hidden' }}>
              <MapView
                style={{ flex: 1 }}
                initialRegion={{
                  latitude: (outletCoords.latitude + destCoords.latitude) / 2,
                  longitude: (outletCoords.longitude + destCoords.longitude) / 2,
                  latitudeDelta: Math.max(0.03, Math.abs(outletCoords.latitude - destCoords.latitude) * 1.6),
                  longitudeDelta: Math.max(0.03, Math.abs(outletCoords.longitude - destCoords.longitude) * 1.6),
                }}
              >
                <Marker coordinate={outletCoords} title="Outlet Kesiman" description="Titik Awal Pengiriman" pinColor="green" />
                <Marker coordinate={courierCoords} title="Kurir Jungut Fresh" description="Sedang dalam perjalanan" pinColor="orange" />
                <Marker coordinate={destCoords} title="Lokasi Tujuan" description={liveOrder.address} pinColor="red" />
              </MapView>
            </View>
          </View>
        ) : null}
        <View style={styles.headerCard}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.headerLabel}>Nomor Invoice</Text>
              <Text style={styles.headerInvoice}>{liveOrder.id}</Text>
            </View>
            <View style={[styles.liveBadge, { backgroundColor: statusMeta.bg }]}>
              <View style={[styles.liveDot, { backgroundColor: statusMeta.text }]} />
              <Text style={[styles.liveText, { color: statusMeta.text }]}>
                {statusMeta.label}
              </Text>
            </View>
          </View>
          <Text style={styles.headerDate}>{liveOrder.date}</Text>
        </View>

        <View style={styles.courierCard}>
          <View style={styles.courierAvatar}>
            <Text style={styles.courierEmoji}>👨‍🌾</Text>
          </View>
          <View style={styles.courierInfo}>
            <Text style={styles.courierName}>Gus Ryan (Kurir)</Text>
            <Text style={styles.courierVehicle}>Honda Scoopy • DK 4521 AB</Text>
            <Text style={styles.courierStatus}>🟢 {liveOrder.statusText || statusMeta.label}</Text>
          </View>
          <TouchableOpacity
            style={styles.btnChat}
            onPress={() => setChatVisible(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.btnChatText}>💬 Chat ({messages.length})</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>Status Perjalanan Pesanan</Text>

          {ORDER_TIMELINE_STEPS.map((step, idx) => {
            const isDone = step.step <= currentStep;
            const isCurrent = step.step === currentStep;
            const showProof =
              step.status === ORDER_STATUS.DIAMBIL &&
              isDone &&
              Boolean(liveOrder.proofPhotoUrl);

            return (
              <View key={step.step} style={styles.stepRow}>
                <View style={styles.indicatorCol}>
                  <View
                    style={[
                      styles.circle,
                      isDone && styles.circleDone,
                      isCurrent && styles.circleCurrent,
                    ]}
                  >
                    <Text style={styles.stepEmoji}>{step.emoji}</Text>
                  </View>
                  {idx < ORDER_TIMELINE_STEPS.length - 1 && (
                    <View
                      style={[
                        styles.line,
                        step.step < currentStep && styles.lineDone,
                      ]}
                    />
                  )}
                </View>

                <View style={styles.stepContent}>
                  <Text
                    style={[
                      styles.stepTitle,
                      isDone && styles.stepTitleDone,
                      isCurrent && styles.stepTitleCurrent,
                    ]}
                  >
                    {step.title}
                  </Text>
                  <Text style={styles.stepDesc}>{step.desc}</Text>
                  {showProof && (
                    <View style={styles.proofBox}>
                      <Text style={styles.proofLabel}>📷 Foto Bukti Penerimaan</Text>
                      <Image
                        source={resolveImageSource(liveOrder.proofPhotoUrl)}
                        style={styles.proofImage}
                      />
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.destCard}>
          <Text style={styles.destTitle}>Alamat Pengantaran</Text>
          <Text style={styles.destName}>{liveOrder.customerName || 'Pelanggan Jungut'}</Text>
          <Text style={styles.destAddress}>{liveOrder.address}</Text>
          <Text style={styles.destZone}>Zona: {liveOrder.zone}</Text>
        </View>

        {statusMeta.canonical !== ORDER_STATUS.SELESAI && (
          <View style={styles.refundCard}>
            <Text style={styles.destTitle}>Kendala / Pembatalan Pesanan</Text>
            {refundSubmission ? (
              <View>
                <StatusBadge
                  label={getSubmissionStatusMeta(refundSubmission.status).label}
                  variant={getSubmissionStatusMeta(refundSubmission.status).variant}
                />
                <Text style={styles.refundReasonText}>Alasan: "{refundSubmission.reason}"</Text>
              </View>
            ) : (
              <AppButton
                title="Ajukan Pembatalan / Refund"
                variant="danger"
                onPress={() => setRefundVisible(true)}
              />
            )}
          </View>
        )}
      </ScrollView>

      {/* Modal Pengajuan Pembatalan / Refund */}
      <Modal
        visible={refundVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRefundVisible(false)}
      >
        <View style={styles.refundBackdrop}>
          <View style={styles.refundModal}>
            <Text style={styles.modalTitle}>Ajukan Pembatalan / Refund</Text>
            <Text style={styles.refundSub}>
              Pengajuan untuk {liveOrder.id} akan diperiksa oleh Admin terlebih dahulu sebelum approval Owner.
            </Text>
            <TextInput
              style={styles.refundInput}
              placeholder="Tuliskan alasan pembatalan/kendala (min. 5 karakter)..."
              placeholderTextColor="#9CA3AF"
              value={refundReason}
              onChangeText={setRefundReason}
              multiline
            />
            <View style={styles.refundActions}>
              <AppButton
                title="Batal"
                variant="secondary"
                style={{ flex: 1 }}
                onPress={() => setRefundVisible(false)}
              />
              <AppButton
                title="Kirim Pengajuan"
                variant="danger"
                style={{ flex: 1 }}
                onPress={handleRefundSubmit}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Chat Kurir (Shared Customer <-> Kurir & System Bubbles) */}
      <Modal
        visible={chatVisible}
        animationType="slide"
        onRequestClose={() => setChatVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Chat dengan Kurir</Text>
              <Text style={styles.modalSub}>{liveOrder.id} • Live Room</Text>
            </View>
            <TouchableOpacity onPress={() => setChatVisible(false)} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.chatScroll} contentContainerStyle={styles.chatContent}>
            {messages.length === 0 ? (
              <Text style={styles.chatEmpty}>Belum ada pesan. Mulai sapaan pertama!</Text>
            ) : (
              messages.map((m) => {
                if (m.senderType === 'system') {
                  return (
                    <View key={m.id} style={styles.bubbleSystem}>
                      <Text style={styles.bubbleTextSystem}>🔔 {m.message}</Text>
                      <Text style={styles.bubbleTimeSystem}>{formatMsgTime(m.createdAt)}</Text>
                    </View>
                  );
                }

                const isCustomer = m.senderType === 'customer';
                return (
                  <View
                    key={m.id}
                    style={[
                      styles.bubble,
                      isCustomer ? styles.bubbleUser : styles.bubbleKurir,
                    ]}
                  >
                    <Text style={[styles.senderTag, isCustomer && { color: '#D1FAE5' }]}>
                      {isCustomer ? 'Anda' : m.senderName}
                    </Text>
                    {m.imageUri ? (
                      <Image source={resolveImageSource(m.imageUri)} style={styles.chatImage} />
                    ) : null}
                    {m.message ? (
                      <Text
                        style={[
                          styles.bubbleText,
                          isCustomer ? styles.bubbleTextUser : styles.bubbleTextKurir,
                        ]}
                      >
                        {m.message}
                      </Text>
                    ) : null}
                    <Text style={[styles.bubbleTime, isCustomer && { color: 'rgba(255,255,255,0.75)' }]}>
                      {formatMsgTime(m.createdAt)}
                    </Text>
                  </View>
                );
              })
            )}
          </ScrollView>

          {selectedImageUri && (
            <View style={styles.attachPreview}>
              <Text style={styles.attachText}>📷 Foto dari galeri siap dikirim</Text>
              <TouchableOpacity onPress={() => setSelectedImageUri(null)}>
                <Text style={styles.attachClear}>Hapus</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.inputBar}>
            <TouchableOpacity
              style={[styles.imgBtn, selectedImageUri && styles.imgBtnActive]}
              onPress={handlePickGalleryPhoto}
            >
              <Text style={styles.imgBtnText}>📷</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.inputChat}
              placeholder="Tulis pesan untuk kurir..."
              placeholderTextColor="#9CA3AF"
              value={inputText}
              onChangeText={setInputText}
            />
            <TouchableOpacity style={styles.sendBtn} onPress={handleSendMessage}>
              <Text style={styles.sendText}>Kirim</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { padding: 16, paddingBottom: 30 },
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLabel: { fontSize: 12, color: COLORS.gray, textTransform: 'uppercase' },
  headerInvoice: { fontSize: 16, fontWeight: '800', color: COLORS.primaryDark, marginTop: 2 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 6,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4 },
  liveText: { fontSize: 11, fontWeight: '700' },
  headerDate: { fontSize: 12, color: COLORS.gray, marginTop: 6 },
  courierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
    gap: 12,
  },
  courierAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  courierEmoji: { fontSize: 24 },
  courierInfo: { flex: 1 },
  courierName: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  courierVehicle: { fontSize: 12, color: COLORS.gray, marginTop: 1 },
  courierStatus: { fontSize: 11, color: '#059669', fontWeight: '700', marginTop: 2 },
  btnChat: {
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  btnChatText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  timelineCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },
  timelineTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 16 },
  stepRow: { flexDirection: 'row', marginBottom: 12 },
  indicatorCol: { alignItems: 'center', width: 40, marginRight: 10 },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.grayLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.grayBorder,
  },
  circleDone: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  circleCurrent: { borderColor: COLORS.accent, borderWidth: 2 },
  stepEmoji: { fontSize: 16 },
  line: { width: 2, height: 36, backgroundColor: COLORS.grayBorder, marginVertical: 4 },
  lineDone: { backgroundColor: COLORS.primary },
  stepContent: { flex: 1, justifyContent: 'center' },
  stepTitle: { fontSize: 14, fontWeight: '600', color: COLORS.gray },
  stepTitleDone: { color: COLORS.text, fontWeight: '700' },
  stepTitleCurrent: { color: COLORS.primaryDark, fontWeight: '800' },
  stepDesc: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  proofBox: {
    marginTop: 8,
    backgroundColor: COLORS.grayLight,
    borderRadius: 10,
    padding: 8,
    alignSelf: 'flex-start',
  },
  proofLabel: { fontSize: 11, fontWeight: '700', color: COLORS.primaryDark, marginBottom: 6 },
  proofImage: { width: 140, height: 100, borderRadius: 8 },
  destCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    elevation: 2,
  },
  destTitle: { fontSize: 14, fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  destName: { fontSize: 13, fontWeight: '700', color: COLORS.primaryDark },
  destAddress: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2, lineHeight: 18 },
  destZone: { fontSize: 12, color: COLORS.gray, marginTop: 4 },
  refundCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginTop: 14,
    elevation: 2,
  },
  refundReasonText: { fontSize: 13, color: COLORS.textSecondary, marginTop: 8, fontStyle: 'italic' },
  refundBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  refundModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
  },
  refundSub: { fontSize: 12, color: COLORS.gray, marginTop: 6, marginBottom: 12, lineHeight: 18 },
  refundInput: {
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 10,
    padding: 12,
    minHeight: 80,
    fontSize: 14,
    color: COLORS.text,
    textAlignVertical: 'top',
    marginBottom: 14,
  },
  refundActions: { flexDirection: 'row', gap: 10 },
  modalContainer: { flex: 1, backgroundColor: '#F3F4F6' },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 45,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayBorder,
  },
  modalTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  modalSub: { fontSize: 12, color: COLORS.primary, marginTop: 2 },
  closeBtn: { padding: 8 },
  closeBtnText: { fontSize: 18, color: COLORS.gray, fontWeight: 'bold' },
  chatScroll: { flex: 1, padding: 16 },
  chatContent: { paddingBottom: 16 },
  chatEmpty: { textAlign: 'center', color: COLORS.gray, marginTop: 40, fontSize: 13 },
  bubbleSystem: {
    alignSelf: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginBottom: 12,
    maxWidth: '90%',
    alignItems: 'center',
  },
  bubbleTextSystem: { fontSize: 12, fontWeight: '700', color: COLORS.brown, textAlign: 'center' },
  bubbleTimeSystem: { fontSize: 10, color: COLORS.gray, marginTop: 2 },
  bubble: { maxWidth: '80%', padding: 12, borderRadius: 14, marginBottom: 10 },
  bubbleKurir: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 2,
  },
  bubbleUser: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 2,
  },
  senderTag: { fontSize: 10, fontWeight: '700', color: COLORS.gray, marginBottom: 4 },
  chatImage: { width: 170, height: 120, borderRadius: 8, marginBottom: 6 },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  bubbleTextKurir: { color: COLORS.text },
  bubbleTextUser: { color: '#FFFFFF' },
  bubbleTime: { fontSize: 10, color: COLORS.gray, marginTop: 4, textAlign: 'right' },
  attachPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.primaryLight,
    borderTopWidth: 1,
    borderTopColor: COLORS.grayBorder,
  },
  attachText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  attachClear: { fontSize: 12, fontWeight: '700', color: COLORS.red },
  inputBar: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.grayBorder,
    gap: 8,
    alignItems: 'center',
  },
  imgBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imgBtnActive: { backgroundColor: COLORS.accent },
  imgBtnText: { fontSize: 16 },
  inputChat: {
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
    paddingVertical: 10,
    justifyContent: 'center',
  },
  sendText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
