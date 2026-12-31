import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, Image, TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCart } from '../context/CartContext';

import { getProductImage } from '../utils/imageUtils';

const GREEN = '#1B7A4E';
export const WISHLIST_KEY = 'wishlistItems';

// Utility — call this from ProductDetailsScreen to add/remove
export async function toggleWishlist(product) {
  const raw  = await AsyncStorage.getItem(WISHLIST_KEY);
  const list = raw ? JSON.parse(raw) : [];
  const exists = list.find(p => p._id === product._id);
  const next = exists ? list.filter(p => p._id !== product._id) : [...list, product];
  await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
  return !exists; // true = now wishlisted
}

export async function isWishlisted(productId) {
  const raw = await AsyncStorage.getItem(WISHLIST_KEY);
  const list = raw ? JSON.parse(raw) : [];
  return list.some(p => p._id === productId);
}

export default function WishlistScreen({ navigation }) {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart }         = useCart();

  const load = () =>
    AsyncStorage.getItem(WISHLIST_KEY)
      .then(v => setItems(v ? JSON.parse(v) : []))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    const next = items.filter(p => p._id !== id);
    setItems(next);
    await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
  };

  if (loading) return <View style={s.center}><ActivityIndicator color={GREEN} /></View>;

  if (items.length === 0) return (
    <View style={s.center}>
      <Ionicons name="heart-outline" size={52} color="#d1d5db" />
      <Text style={s.emptyTitle}>No saved products</Text>
      <Text style={s.emptySub}>Tap the heart icon on any product to save it here.</Text>
      <TouchableOpacity style={s.shopBtn} onPress={() => navigation.navigate('Tabs', { screen: 'Home' })}>
        <Ionicons name="storefront-outline" size={16} color="#fff" />
        <Text style={s.shopTxt}>Browse products</Text>
      </TouchableOpacity>
    </View>
  );

  const renderItem = ({ item }) => {
    // const imgUrl  = item.images?.[0] || item.image;
      const imgUrl = item.images?.length ? item.images[0] : item.image;
    const price   = parseFloat(item.salePrice > 0 ? item.salePrice : item.price) || 0;

    return (
      <TouchableOpacity style={s.card} activeOpacity={0.88}
        onPress={() => navigation.navigate('ProductDetails', { product: item })}>
        <View style={s.imgWrap}>
          {imgUrl
            ? <Image source={{ uri: imgUrl }} style={s.img} resizeMode="contain" />
            : <Ionicons name="cube-outline" size={28} color="#d1d5db" />}
        </View>
        <View style={s.info}>
          <Text style={s.title} numberOfLines={2}>{item.title}</Text>
          <Text style={s.price}>₹{price.toFixed(2)}</Text>
        </View>
        <View style={s.actions}>
          <TouchableOpacity style={s.cartBtn} onPress={() => { addToCart(item, 1); remove(item._id); }}>
            <Ionicons name="cart-outline" size={16} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={s.removeBtn} onPress={() => remove(item._id)}>
            <Ionicons name="trash-outline" size={15} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={s.root}>
      <FlatList
        data={items}
        keyExtractor={i => i._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 14, paddingBottom: 30 }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListHeaderComponent={
          <Text style={s.header}>{items.length} saved product{items.length !== 1 ? 's' : ''}</Text>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root:       { flex: 1, backgroundColor: '#f8fafc' },
  center:     { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#1f2937' },
  emptySub:   { fontSize: 13, color: '#9ca3af', textAlign: 'center', lineHeight: 20 },
  shopBtn:    { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: GREEN, paddingHorizontal: 20, paddingVertical: 11, borderRadius: 12, marginTop: 8 },
  shopTxt:    { color: '#fff', fontSize: 13, fontWeight: '700' },
  header:     { fontSize: 12, fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  card:       { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 12, borderWidth: 0.5, borderColor: '#e5e7eb', alignItems: 'center', gap: 12 },
  imgWrap:    { width: 64, height: 64, backgroundColor: '#f7f6f2', borderRadius: 10, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  img:        { width: '100%', height: '100%' },
  info:       { flex: 1 },
  title:      { fontSize: 13, fontWeight: '500', color: '#1f2937', lineHeight: 18, marginBottom: 5 },
  price:      { fontSize: 15, fontWeight: '700', color: GREEN },
  actions:    { gap: 8 },
  cartBtn:    { width: 34, height: 34, borderRadius: 10, backgroundColor: GREEN, justifyContent: 'center', alignItems: 'center' },
  removeBtn:  { width: 34, height: 34, borderRadius: 10, backgroundColor: '#fee2e2', justifyContent: 'center', alignItems: 'center' },
});