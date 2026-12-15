import React, { useState } from 'react';
import {
  View, Text, Image, ScrollView, StyleSheet,
  TouchableOpacity, TextInput, StatusBar, Alert,
} from 'react-native';
import { COLORS, isMenuItemAvailable } from '../../data/menuData';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components';

const TOPPINGS = [
  { name: 'Tanpa Topping', price: 0 },
  { name: 'Ketan Hitam', price: 5000 },
  { name: 'Nangka Segar', price: 5000 },
  { name: 'Extra Gula Jawa', price: 3000 },
];

export default function ProductDetailScreen({ route, navigation }) {
  const routeItem = route.params?.item;
  const { addToCart, menuItems } = useApp();
  const item =
    (Array.isArray(menuItems) && menuItems.find((m) => m.id === routeItem?.id)) || routeItem;
  const available = isMenuItemAvailable(item);

  const [qty, setQty] = useState(1);
  const [selectedTopping, setSelectedTopping] = useState('Tanpa Topping');
  const [note, setNote] = useState('');

  const toppingPrice = TOPPINGS.find((t) => t.name === selectedTopping)?.price || 0;
  const unitPrice = item.price + toppingPrice;
  const totalPrice = unitPrice * qty;

  const handleAddToCart = () => {
    if (!available) {
      Alert.alert('Stok Habis', `${item.name} sedang habis dan tidak dapat dipesan.`);
      return;
    }

    const result = addToCart(
      {
        ...item,
        price: unitPrice,
      },
      qty,
      note,
      selectedTopping
    );

    if (result && result.ok === false) {
      Alert.alert('Stok Habis', result.error || 'Menu sedang habis dan tidak dapat dipesan.');
      return;
    }

    Alert.alert(
      'Berhasil Ditambahkan',
      `${qty}x ${item.name} telah dimasukkan ke keranjang belanja.`,
      [
        { text: 'Lanjut Belanja', onPress: () => navigation.goBack() },
        { text: 'Lihat Keranjang', onPress: () => navigation.navigate('Cart') },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="transparent" translucent barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {item.image ? (
          <View style={styles.imageWrapper}>
            <Image source={{ uri: item.image }} style={styles.image} />
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.backBtnText}>←</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.topBarNoImage}>
            <TouchableOpacity style={styles.backBtnNoImage} onPress={() => navigation.goBack()}>
              <Text style={styles.backBtnTextNoImage}>← Kembali</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.body}>
          <View style={styles.badgeRow}>
            <View style={styles.badgeGroup}>
              <Text style={styles.categoryBadge}>{item.category}</Text>
              {!available && <StatusBadge label="Habis" variant="danger" />}
            </View>
            <Text style={styles.ratingText}>⭐ {item.rating} (120+ ulasan)</Text>
          </View>

          <Text style={styles.title}>{item.name}</Text>
          <Text style={[styles.price, !available && styles.priceUnavailable]}>
            Rp {item.price.toLocaleString('id-ID')}
          </Text>

          <Text style={styles.desc}>{item.desc}</Text>

          {!available && (
            <View style={styles.unavailableBanner}>
              <Text style={styles.unavailableBannerText}>
                Menu ini sedang habis dan sementara tidak dapat dimasukkan ke keranjang.
              </Text>
            </View>
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Pilih Topping Tambahan</Text>
          <View style={styles.toppingGrid}>
            {TOPPINGS.map((top) => (
              <TouchableOpacity
                key={top.name}
                style={[
                  styles.toppingItem,
                  selectedTopping === top.name && styles.toppingItemActive,
                  !available && styles.toppingItemDisabled,
                ]}
                onPress={() => setSelectedTopping(top.name)}
                disabled={!available}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.toppingName,
                    selectedTopping === top.name && styles.toppingTextActive,
                  ]}
                >
                  {top.name}
                </Text>
                <Text
                  style={[
                    styles.toppingPrice,
                    selectedTopping === top.name && styles.toppingTextActive,
                  ]}
                >
                  {top.price === 0 ? 'Gratis' : `+Rp ${top.price.toLocaleString('id-ID')}`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Catatan Khusus</Text>
          <TextInput
            style={[styles.noteInput, !available && styles.noteInputDisabled]}
            placeholder="Contoh: Es sedikit, santan dipisah, dll."
            placeholderTextColor="#9CA3AF"
            value={note}
            onChangeText={setNote}
            editable={available}
          />
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.qtyContainer}>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => setQty((prev) => Math.max(1, prev - 1))}
            disabled={!available}
          >
            <Text style={[styles.qtyBtnText, !available && styles.qtyBtnTextDisabled]}>-</Text>
          </TouchableOpacity>
          <Text style={[styles.qtyValue, !available && styles.qtyBtnTextDisabled]}>{qty}</Text>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => setQty((prev) => prev + 1)}
            disabled={!available}
          >
            <Text style={[styles.qtyBtnText, !available && styles.qtyBtnTextDisabled]}>+</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.addBtn, !available && styles.addBtnDisabled]}
          onPress={handleAddToCart}
          disabled={!available}
          accessibilityState={{ disabled: !available }}
          activeOpacity={0.85}
        >
          <Text style={[styles.addBtnText, !available && styles.addBtnTextDisabled]}>
            {available
              ? `+ Keranjang (Rp ${totalPrice.toLocaleString('id-ID')})`
              : 'Stok Habis'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { paddingBottom: 110 },
  topBarNoImage: {
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  backBtnNoImage: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
  },
  backBtnTextNoImage: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  imageWrapper: { width: '100%', height: 280, position: 'relative' },
  image: { width: '100%', height: '100%', backgroundColor: '#E5E7EB' },
  placeholderImage: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5E7EB',
  },
  placeholderEmoji: { fontSize: 64, opacity: 0.6 },
  backBtn: {
    position: 'absolute',
    top: 45,
    left: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  backBtnText: { fontSize: 20, fontWeight: 'bold', color: COLORS.text },
  body: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
  },
  badgeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  badgeGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  categoryBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    textTransform: 'uppercase',
  },
  ratingText: { fontSize: 13, color: COLORS.gray },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  price: { fontSize: 22, fontWeight: '800', color: COLORS.primary, marginBottom: 12 },
  priceUnavailable: { color: COLORS.gray },
  desc: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 22 },
  unavailableBanner: {
    marginTop: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  unavailableBannerText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#DC2626',
    lineHeight: 18,
  },
  divider: { height: 1, backgroundColor: COLORS.grayBorder, marginVertical: 18 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  toppingGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  toppingItem: {
    width: '48%',
    borderWidth: 1.5,
    borderColor: COLORS.grayBorder,
    borderRadius: 12,
    padding: 12,
    backgroundColor: COLORS.grayLight,
  },
  toppingItemActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  toppingItemDisabled: { opacity: 0.55 },
  toppingName: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  toppingPrice: { fontSize: 12, color: COLORS.gray },
  toppingTextActive: { color: COLORS.primaryDark },
  noteInput: {
    backgroundColor: COLORS.grayLight,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
  },
  noteInputDisabled: { opacity: 0.6 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: COLORS.grayBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    elevation: 8,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.grayBorder,
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  qtyBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary },
  qtyBtnTextDisabled: { color: COLORS.gray },
  qtyValue: { fontSize: 16, fontWeight: '700', paddingHorizontal: 10, color: COLORS.text },
  addBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnDisabled: {
    backgroundColor: COLORS.grayBorder,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  addBtnTextDisabled: { color: COLORS.gray },
});

