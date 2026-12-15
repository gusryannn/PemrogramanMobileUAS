import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Image,
  Alert,
  StatusBar,
} from 'react-native';
import { COLORS, isMenuItemAvailable, resolveMenuImageSource } from '../../data/menuData';
import { useApp } from '../../context/AppContext';
import { BrandCard, StatusBadge } from '../../components';

export default function AdminMenuManageScreen() {
  const appContext = useApp() || {};
  const menuItems = appContext.menuItems || [];
  const toggleMenuAvailability = appContext.toggleMenuAvailability;
  const updateMenuItem = appContext.updateMenuItem;

  const [editingItem, setEditingItem] = useState(null);
  const [priceInput, setPriceInput] = useState('');

  const availableCount = menuItems.filter((item) => isMenuItemAvailable(item)).length;
  const soldOutCount = menuItems.length - availableCount;

  const openEditModal = (item) => {
    setEditingItem(item);
    setPriceInput(String(item.price || ''));
  };

  const handleSavePrice = () => {
    if (!editingItem) return;
    const numericPrice = Number(String(priceInput).replace(/[^0-9]/g, ''));
    if (!numericPrice || numericPrice < 1000) {
      Alert.alert('Harga Tidak Valid', 'Masukkan harga minimal Rp 1.000.');
      return;
    }
    if (typeof updateMenuItem === 'function') {
      updateMenuItem(editingItem.id, { price: numericPrice });
    }
    setEditingItem(null);
    Alert.alert('Berhasil', `Harga ${editingItem.name} diperbarui menjadi Rp ${numericPrice.toLocaleString('id-ID')}.`);
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryRow}>
          <BrandCard style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{availableCount}</Text>
            <Text style={styles.summaryLabel}>Menu Tersedia</Text>
          </BrandCard>
          <BrandCard style={styles.summaryCard}>
            <Text style={[styles.summaryValue, { color: '#DC2626' }]}>{soldOutCount}</Text>
            <Text style={styles.summaryLabel}>Stok Habis</Text>
          </BrandCard>
        </View>

        {menuItems.map((item) => {
          const available = isMenuItemAvailable(item);
          return (
            <BrandCard key={item.id} style={styles.menuCard}>
              <View style={styles.row}>
                <Image source={resolveMenuImageSource(item.image)} style={styles.thumb} />
                <View style={styles.info}>
                  <View style={styles.titleRow}>
                    <Text style={styles.name} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <StatusBadge
                      label={available ? 'Tersedia' : 'Habis'}
                      tone={available ? 'success' : 'danger'}
                    />
                  </View>
                  <Text style={styles.category}>{item.category}</Text>
                  <Text style={styles.price}>Rp {Number(item.price || 0).toLocaleString('id-ID')}</Text>
                </View>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={[styles.actionBtn, available ? styles.btnDisable : styles.btnEnable]}
                  onPress={() => toggleMenuAvailability?.(item.id)}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.actionBtnText, available ? styles.btnDisableText : styles.btnEnableText]}>
                    {available ? 'Tandai Habis' : 'Aktifkan Stok'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnEdit}
                  onPress={() => openEditModal(item)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.btnEditText}>Edit Harga</Text>
                </TouchableOpacity>
              </View>
            </BrandCard>
          );
        })}
      </ScrollView>

      <Modal visible={Boolean(editingItem)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Harga Menu</Text>
            <Text style={styles.modalSub}>{editingItem?.name}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={priceInput}
              onChangeText={setPriceInput}
              placeholder="Contoh: 15000"
              placeholderTextColor={COLORS.gray}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancel]}
                onPress={() => setEditingItem(null)}
              >
                <Text style={styles.modalCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalSave]}
                onPress={handleSavePrice}
              >
                <Text style={styles.modalSaveText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  scroll: { padding: 16, paddingBottom: 32 },
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  summaryCard: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  summaryValue: { fontSize: 22, fontWeight: '800', color: COLORS.primaryDark },
  summaryLabel: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600', marginTop: 2 },
  menuCard: { marginBottom: 12, padding: 14 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumb: { width: 64, height: 64, borderRadius: 12, backgroundColor: COLORS.grayLight },
  info: { flex: 1 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { fontSize: 15, fontWeight: '800', color: COLORS.text, flex: 1 },
  category: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  price: { fontSize: 14, fontWeight: '800', color: COLORS.primaryDark, marginTop: 4 },
  actionsRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  btnDisable: { backgroundColor: '#FEE2E2', borderWidth: 1, borderColor: '#FCA5A5' },
  btnEnable: { backgroundColor: '#DCFCE7', borderWidth: 1, borderColor: '#86EFAC' },
  actionBtnText: { fontSize: 12, fontWeight: '800' },
  btnDisableText: { color: '#DC2626' },
  btnEnableText: { color: '#15803D' },
  btnEdit: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  btnEditText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  modalSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 16,
  },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalBtn: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  modalCancel: { backgroundColor: COLORS.grayLight },
  modalCancelText: { color: COLORS.text, fontWeight: '700' },
  modalSave: { backgroundColor: COLORS.primary },
  modalSaveText: { color: '#FFFFFF', fontWeight: '800' },
});
