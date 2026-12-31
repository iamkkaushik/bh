import React, { useState } from 'react';
import {
  View, Text, FlatList, Image, StyleSheet,
  TouchableOpacity, Dimensions, TextInput,
  StatusBar, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';

import { getProductImage } from '../utils/imageUtils';

const { width } = Dimensions.get('window');
const GREEN = '#1B7A4E';
const DARK  = '#0D3D2A';

const toTitleCase = (str) => {
  if (!str) return '';
  return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
};

// ── Stepper with editable input ───────────────────────────────────────────────
function QuantityStepper({ qty, onMinus, onPlus, onChange, compact = false }) {
  const [editing, setEditing]   = useState(false);
  const [inputVal, setInputVal] = useState(String(qty));

  const h = compact ? 30 : 36;
  const w = compact ? 28 : 34;
  const f = compact ? 12 : 14;

  const commitEdit = () => {
    const n = parseInt(inputVal, 10);
    if (!isNaN(n) && n > 0) onChange(n);
    else setInputVal(String(qty));
    setEditing(false);
  };

  return (
    <View style={[ss.wrap, { height: h, borderColor: GREEN }]}>
      <TouchableOpacity onPress={onMinus} style={[ss.btn, { width: w, height: h }]}>
        <Ionicons name="remove" size={compact ? 13 : 15} color={GREEN} />
      </TouchableOpacity>

      {editing ? (
        <TextInput
          style={[ss.input, { fontSize: f, width: compact ? 32 : 40 }]}
          value={inputVal}
          onChangeText={setInputVal}
          onBlur={commitEdit}
          onSubmitEditing={commitEdit}
          keyboardType="number-pad"
          autoFocus
          selectTextOnFocus
        />
      ) : (
        <TouchableOpacity onPress={() => { setInputVal(String(qty)); setEditing(true); }}>
          <Text style={[ss.val, { fontSize: f, width: compact ? 32 : 40 }]}>{qty}</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={onPlus} style={[ss.btn, { width: w, height: h }]}>
        <Ionicons name="add" size={compact ? 13 : 15} color={GREEN} />
      </TouchableOpacity>
    </View>
  );
}
const ss = StyleSheet.create({
  wrap:  { flexDirection: 'row', alignItems: 'center', borderRadius: 10, borderWidth: 1.5, backgroundColor: '#fff', overflow: 'hidden' },
  btn:   { alignItems: 'center', justifyContent: 'center', backgroundColor: '#EBF7EE' },
  val:   { textAlign: 'center', fontWeight: '700', color: DARK },
  input: { textAlign: 'center', fontWeight: '700', color: DARK, padding: 0 },
});

// ── Main ──────────────────────────────────────────────────────────────────────
export default function CartScreen({ navigation }) {
  const { cartItems, removeFromCart, updateQuantity, updateQuantityDirect, getCartTotal } = useCart();

  const total       = getCartTotal();
  const shippingFee = total > 500 ? 0 : 50;
  const finalTotal  = total + shippingFee;

  // ── FIXED: navigate to Tabs → Home, not 'ShopHome' ─────────────────────
  const goShopping = () => navigation.navigate('Tabs', { screen: 'Home' });

  if (cartItems.length === 0) {
    return (
      <View style={s.empty}>
        <StatusBar barStyle="dark-content" />
        <View style={s.emptyIcon}>
          <Ionicons name="cart-outline" size={52} color="#A8EEC8" />
        </View>
        <Text style={s.emptyTitle}>Your cart is empty</Text>
        <Text style={s.emptySub}>Add products to get started</Text>
        <TouchableOpacity style={s.shopBtn} onPress={goShopping}>
          <Ionicons name="storefront-outline" size={18} color="#fff" />
          <Text style={s.shopBtnTxt}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderItem = ({ item }) => {
    // const imgUrl    = item.images?.[0] || item.image;
      const imgUrl = getProductImage(item);
    const price     = parseFloat(item.salePrice > 0 ? item.salePrice : item.price) || 0;
    const lineTotal = (price * item.quantity).toFixed(2);

    return (
      <View style={s.cartItem}>
        <View style={s.imgWrap}>
          {imgUrl
            ? <Image source={{ uri: imgUrl }} style={s.itemImg} resizeMode="contain" />
            : <Ionicons name="cube-outline" size={32} color="#d1d5db" />
          }
        </View>
        <View style={s.itemInfo}>
          <View style={s.itemTop}>
            <View style={{ flex: 1 }}>
              <Text style={s.itemMeta}>{toTitleCase(item.brand || item.category || '')}</Text>
              <Text style={s.itemTitle} numberOfLines={2}>{toTitleCase(item.title)}</Text>
            </View>
            <TouchableOpacity onPress={() => removeFromCart(item._id)} style={s.trashBtn}>
              <Ionicons name="trash-outline" size={17} color="#ef4444" />
            </TouchableOpacity>
          </View>
          <View style={s.itemBottom}>
            <View>
              <Text style={s.itemPrice}>₹{price.toFixed(2)} <Text style={s.itemEach}>each</Text></Text>
              <Text style={s.itemTotal}>₹{lineTotal} total</Text>
            </View>
            <QuantityStepper
              qty={item.quantity}
              onMinus={() => updateQuantity(item._id, 'minus')}
              onPlus={() => updateQuantity(item._id, 'plus')}
              onChange={(n) => updateQuantityDirect(item._id, n)}
              compact
            />
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="dark-content" />
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={s.listHeader}>{cartItems.length} item{cartItems.length > 1 ? 's' : ''} in your cart</Text>
        }
        ListFooterComponent={
          <View style={s.summaryCard}>
            <Text style={s.summaryTitle}>Order Summary</Text>
            {cartItems.map((item) => {
              const price = parseFloat(item.salePrice > 0 ? item.salePrice : item.price) || 0;
              return (
                <View key={item._id} style={s.summaryItem}>
                  <Text style={s.summaryItemName} numberOfLines={1}>{toTitleCase(item.title)} × {item.quantity}</Text>
                  <Text style={s.summaryItemPrice}>₹{(price * item.quantity).toFixed(2)}</Text>
                </View>
              );
            })}
            <View style={s.divider} />
            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Subtotal</Text>
              <Text style={s.summaryValue}>₹{total.toFixed(2)}</Text>
            </View>
            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Shipping Fee</Text>
              <Text style={[s.summaryValue, shippingFee === 0 && { color: GREEN, fontWeight: '700' }]}>
                {shippingFee === 0 ? 'FREE 🎉' : `₹${shippingFee.toFixed(2)}`}
              </Text>
            </View>
            {shippingFee > 0 && (
              <View style={s.freeShip}>
                <Ionicons name="information-circle-outline" size={13} color="#185FA5" />
                <Text style={s.freeShipTxt}>Add ₹{(500 - total).toFixed(2)} more for free shipping</Text>
              </View>
            )}
            <View style={s.divider} />
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>Total to Pay</Text>
              <Text style={s.totalValue}>₹{finalTotal.toFixed(2)}</Text>
            </View>
          </View>
        }
      />
      <View style={s.checkoutBar}>
        <View>
          <Text style={s.estLabel}>Total Estimate</Text>
          <Text style={s.estPrice}>₹{finalTotal.toFixed(2)}</Text>
        </View>
        <TouchableOpacity style={s.checkoutBtn} onPress={() => navigation.navigate('Checkout')}>
          <Text style={s.checkoutBtnTxt}>Checkout</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#f8fafc' },
  empty:           { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#fff' },
  emptyIcon:       { width: 96, height: 96, borderRadius: 28, backgroundColor: '#EBF7EE', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyTitle:      { fontSize: 21, fontWeight: '700', color: '#1f2937', marginBottom: 6 },
  emptySub:        { fontSize: 14, color: '#9ca3af', marginBottom: 28 },
  shopBtn:         { backgroundColor: GREEN, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  shopBtnTxt:      { color: '#fff', fontSize: 15, fontWeight: '700' },
  list:            { padding: 14, paddingBottom: 20 },
  listHeader:      { fontSize: 13, fontWeight: '600', color: '#6b7280', marginBottom: 10 },
  cartItem:        { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16, padding: 12, marginBottom: 10, borderWidth: 0.5, borderColor: '#f1f5f9', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  imgWrap:         { width: 78, height: 78, backgroundColor: '#f7f6f2', borderRadius: 12, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  itemImg:         { width: '100%', height: '100%' },
  itemInfo:        { flex: 1, marginLeft: 12 },
  itemTop:         { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  itemMeta:        { fontSize: 10, color: '#9ca3af', marginBottom: 2 },
  itemTitle:       { fontSize: 13, fontWeight: '500', color: '#1f2937', lineHeight: 18, paddingRight: 8 },
  trashBtn:        { padding: 4 },
  itemBottom:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  itemPrice:       { fontSize: 14, fontWeight: '700', color: GREEN },
  itemEach:        { fontSize: 11, color: '#9ca3af', fontWeight: '400' },
  itemTotal:       { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  summaryCard:     { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginTop: 6, borderWidth: 0.5, borderColor: '#e5e7eb' },
  summaryTitle:    { fontSize: 15, fontWeight: '700', color: '#1f2937', marginBottom: 12 },
  summaryItem:     { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  summaryItemName: { flex: 1, fontSize: 12, color: '#6b7280', paddingRight: 8 },
  summaryItemPrice:{ fontSize: 12, color: '#1f2937', fontWeight: '500' },
  divider:         { height: 0.5, backgroundColor: '#e5e7eb', marginVertical: 12 },
  summaryRow:      { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel:    { fontSize: 13, color: '#6b7280' },
  summaryValue:    { fontSize: 13, color: '#1f2937', fontWeight: '500' },
  freeShip:        { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#EFF6FF', padding: 10, borderRadius: 10, marginBottom: 4 },
  freeShipTxt:     { fontSize: 12, color: '#185FA5', fontWeight: '500' },
  totalRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel:      { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  totalValue:      { fontSize: 22, fontWeight: '700', color: GREEN },
  checkoutBar:     { backgroundColor: '#fff', padding: 16, borderTopWidth: 0.5, borderColor: '#e5e7eb', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.06, shadowRadius: 8 },
  estLabel:        { fontSize: 11, color: '#9ca3af', fontWeight: '500' },
  estPrice:        { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  checkoutBtn:     { backgroundColor: GREEN, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 24, height: 52, borderRadius: 14, elevation: 2 },
  checkoutBtnTxt:  { color: '#fff', fontSize: 15, fontWeight: '700' },
});