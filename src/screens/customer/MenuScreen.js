import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Image, StatusBar,
} from 'react-native';
import { COLORS, MENU_DATA, isMenuItemAvailable, resolveMenuImageSource } from '../../data/menuData';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components';

const CATEGORIES = ['Semua', 'Cendol', 'Minuman', 'Topping'];

export default function MenuScreen({ navigation }) {
  const { menuItems } = useApp();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');

  const catalog = Array.isArray(menuItems) && menuItems.length > 0 ? menuItems : MENU_DATA;

  const filtered = catalog.filter((item) => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchCat =
      activeCategory === 'Semua' ||
      item.category === activeCategory.toLowerCase();
    return matchSearch && matchCat;
  });

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Cari menu cendol..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ fontSize: 16, color: COLORS.gray }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter */}
      <View style={styles.categoryWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.catBtn, activeCategory === cat && styles.catBtnActive]}
              onPress={() => setActiveCategory(cat)}
              activeOpacity={0.8}
            >
              <Text style={[styles.catText, activeCategory === cat && styles.catTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Product Grid */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.grid}>
        <Text style={styles.resultCount}>{filtered.length} menu ditemukan</Text>
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyText}>Menu tidak ditemukan.</Text>
          </View>
        ) : (
          <View style={styles.cardGrid}>
            {filtered.map((item) => {
              const imageSource = resolveMenuImageSource(item.image, item.id);
              const available = isMenuItemAvailable(item);
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.card, !available && styles.cardUnavailable]}
                  onPress={() => navigation.navigate('ProductDetail', { item })}
                  activeOpacity={0.9}
                >
                  {imageSource ? (
                    <Image
                      source={imageSource}
                      style={[styles.cardImage, !available && styles.cardImageUnavailable]}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={[styles.cardImage, styles.placeholderImage]}>
                      <Text style={styles.placeholderEmoji}>🍵</Text>
                    </View>
                  )}
                  <View style={styles.cardBody}>
                    {(item.popular || !available) && (
                      <View style={styles.cardBadges}>
                        {!available && (
                          <StatusBadge label="Habis" variant="danger" style={styles.outOfStockBadge} />
                        )}
                        {item.popular && (
                          <View style={styles.popularBadgeInline}>
                            <Text style={styles.popularText}>★ Populer</Text>
                          </View>
                        )}
                      </View>
                    )}
                    <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.cardDesc} numberOfLines={2}>{item.desc}</Text>
                    <View style={styles.cardFooter}>
                      <Text style={[styles.cardPrice, !available && styles.cardPriceUnavailable]}>
                        Rp {item.price.toLocaleString('id-ID')}
                      </Text>
                      <TouchableOpacity
                        style={[styles.addBtn, !available && styles.addBtnDisabled]}
                        onPress={() => navigation.navigate('ProductDetail', { item })}
                        disabled={!available}
                        accessibilityState={{ disabled: !available }}
                      >
                        <Text style={[styles.addBtnText, !available && styles.addBtnTextDisabled]}>
                          {available ? '+ Pesan' : 'Habis'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f3ee' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#fff', margin: 16, borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 10,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 6,
  },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },
  categoryWrapper: {
    height: 48,
    marginBottom: 6,
  },
  categoryRow: {
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 8,
  },
  catBtn: {
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: COLORS.grayBorder,
  },
  catBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catText: { fontSize: 13, fontWeight: '700', color: COLORS.gray },
  catTextActive: { color: '#fff' },
  grid: { padding: 16, paddingTop: 10, paddingBottom: 110 },
  resultCount: { fontSize: 13, color: COLORS.gray, marginBottom: 12 },
  emptyState: { alignItems: 'center', paddingVertical: 50 },
  emptyEmoji: { fontSize: 44, marginBottom: 8 },
  emptyText: { fontSize: 15, color: COLORS.gray },
  cardGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  card: {
    width: '47.5%', backgroundColor: '#fff', borderRadius: 16,
    overflow: 'hidden', elevation: 2,
    shadowColor: '#000', shadowOpacity: 0.07, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6,
  },
  cardUnavailable: {
    opacity: 0.78,
  },
  cardImage: { width: '100%', height: 120, backgroundColor: '#e5e7eb' },
  cardImageUnavailable: {
    opacity: 0.55,
  },
  placeholderImage: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e5e7eb',
  },
  placeholderEmoji: { fontSize: 36, opacity: 0.6 },
  cardBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  outOfStockBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  popularBadgeInline: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accent,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  popularBadge: {
    position: 'absolute', top: 8, left: 8,
    backgroundColor: COLORS.accent, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
  },
  popularText: { fontSize: 10, fontWeight: '800', color: '#1a1a1a' },
  cardBody: { padding: 10 },
  cardName: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  cardDesc: { fontSize: 11, color: COLORS.gray, lineHeight: 16, marginBottom: 8 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardPrice: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  cardPriceUnavailable: { color: COLORS.gray },
  addBtn: {
    backgroundColor: COLORS.primary, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  addBtnDisabled: {
    backgroundColor: COLORS.grayBorder,
  },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  addBtnTextDisabled: { color: COLORS.gray },
});

