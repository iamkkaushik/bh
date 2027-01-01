import React, { memo, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import { pricing } from '../utils/commerce';
import { getProductImage } from '../utils/imageUtils';

export const colors = {
  green: '#1B7A4E',
  dark: '#0D3D2A',
  pale: '#EBF7EE',
  mint: '#A8EEC8',
  ink: '#0f172a',
  muted: '#64748b',
  border: '#e2ece6',
  bg: '#f4f7f5',
  amber: '#d97706',
  amberBg: '#fef3c7',
  red: '#dc2626',
  redBg: '#fee2e2',
};

const TINTS = ['#EEF7F2', '#F3EFF8', '#F8F3EC', '#EDF4FA', '#FAF0F2', '#F1F7EC'];
export function cardTint(id) {
  let h = 0;
  const s = String(id || '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return TINTS[h % TINTS.length];
}

export const money = value => value == null ? 'Price unavailable' : `₹${Number(value).toFixed(2)}`;
export function report(error) { Alert.alert('Please check', error?.message || 'Something went wrong.'); }

export function Button({ title, onPress, disabled, secondary, icon, compact }) {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      style={[
        ui.button,
        secondary && ui.secondary,
        compact && ui.buttonCompact,
        disabled && { opacity: 0.48 },
      ]}
    >
      {icon && <Ionicons name={icon} size={compact ? 15 : 17} color={secondary ? colors.green : '#fff'} style={{ marginRight: 6 }} />}
      <Text style={[ui.buttonText, secondary && { color: colors.green }, compact && { fontSize: 13 }]}>{title}</Text>
    </TouchableOpacity>
  );
}

export function Page({ children, noPadding }) {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={noPadding ? ui.pageFlush : ui.page}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Card({ children, style }) {
  return <View style={[ui.card, style]}>{children}</View>;
}

export function Heading({ children, style }) {
  return <Text style={[ui.heading, style]}>{children}</Text>;
}

export function Note({ children, style }) {
  return <Text style={[ui.note, style]}>{children}</Text>;
}

export function SectionHeader({ label, title, onPress, actionText = 'View all' }) {
  return (
    <View style={ui.secRow}>
      <View style={{ flex: 1 }}>
        {!!label && <Text style={ui.secLabel}>{label}</Text>}
        <Text style={ui.secTitle}>{title}</Text>
      </View>
      {onPress && (
        <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" onPress={onPress} style={ui.secAction}>
          <Text style={ui.secActionTxt}>{actionText}</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.green} />
        </TouchableOpacity>
      )}
    </View>
  );
}

export function Chip({ label, active, onPress, icon }) {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[ui.chip, active && ui.chipActive]}
    >
      {icon && <Ionicons name={icon} size={13} color={active ? '#fff' : colors.green} style={{ marginRight: 5 }} />}
      <Text style={[ui.chipText, active && ui.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Field({ label, ...props }) {
  return (
    <View style={{ marginBottom: 12 }}>
      {!!label && <Text style={ui.label}>{label}</Text>}
      <TextInput
        accessibilityLabel={label || props.placeholder}
        placeholderTextColor="#94a3b8"
        style={ui.input}
        {...props}
      />
    </View>
  );
}

export function Loading() {
  return (
    <View style={{ padding: 48, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color={colors.green} />
      <Text style={{ color: colors.muted, marginTop: 10, fontSize: 13 }}>Loading…</Text>
    </View>
  );
}

export function Quantity({ item, compact }) {
  const { updateQuantity, updateQuantityDirect, busy } = useCart();
  const [draft, setDraft] = useState(String(item.quantity));
  useEffect(() => setDraft(String(item.quantity)), [item.quantity]);
  async function commit() {
    if (draft === String(item.quantity)) return;
    try { await updateQuantityDirect(item._id, draft, item.variantId || ''); }
    catch { setDraft(String(item.quantity)); }
  }
  return (
    <View>
      <View style={[ui.quantity, compact && ui.quantityCompact]}>
        <TouchableOpacity
          activeOpacity={0.65}
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${item.title}`}
          disabled={busy}
          onPress={() => updateQuantity(item._id, 'minus', item.variantId || '').catch(() => {})}
          style={[ui.step, compact && ui.stepCompact]}
        >
          <Ionicons name="remove" size={compact ? 15 : 17} color={colors.green} />
        </TouchableOpacity>
        <TextInput
          accessibilityLabel={`Quantity for ${item.title}`}
          style={[ui.quantityInput, compact && ui.quantityInputCompact]}
          keyboardType="number-pad"
          value={draft}
          editable={!busy}
          onChangeText={setDraft}
          onBlur={commit}
          onSubmitEditing={commit}
          selectTextOnFocus
        />
        <TouchableOpacity
          activeOpacity={0.65}
          accessibilityRole="button"
          accessibilityLabel={`Increase ${item.title}`}
          disabled={busy}
          onPress={() => updateQuantity(item._id, 'plus', item.variantId || '').catch(() => {})}
          style={[ui.step, compact && ui.stepCompact]}
        >
          <Ionicons name="add" size={compact ? 15 : 17} color={colors.green} />
        </TouchableOpacity>
      </View>
      <Text style={ui.qtyHint}>Tap number to type qty</Text>
    </View>
  );
}

export const ProductCard = memo(function ProductCard({ product, navigation, compact }) {
  const { cartItems, addToCart, favorites, toggleFavorite, busy } = useCart();
  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
  const item = hasVariants ? null : cartItems.find(value => value._id === product._id);
  const { price, label } = pricing(product, item?.quantity || 1);
  const image = getProductImage(product, 360);
  const isOut = !(product.totalStock > 0);
  const isLow = !isOut && product.totalStock < 10;
  const liked = favorites.includes(product._id);

  return (
    <View style={[ui.product, compact && ui.productCompact]}>
      <TouchableOpacity
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={`View ${product.title}`}
        onPress={() => navigation.navigate('ProductDetails', { productId: product._id, product })}
      >
        <View style={[ui.productImgBox, compact && ui.productImgBoxCompact]}>
          {image ? (
            <Image source={{ uri: image }} style={ui.productImage} resizeMode="contain" />
          ) : (
            <Ionicons name="cube-outline" size={compact ? 30 : 38} color="#94a3b8" />
          )}
          {isOut && (
            <View style={[ui.stockBadge, { backgroundColor: colors.redBg }]}>
              <Text style={[ui.stockBadgeTxt, { color: colors.red }]}>Out of stock</Text>
            </View>
          )}
          {isLow && (
            <View style={[ui.stockBadge, { backgroundColor: colors.amberBg }]}>
              <Text style={[ui.stockBadgeTxt, { color: colors.amber }]}>Only {product.totalStock} left</Text>
            </View>
          )}
        </View>

        <View style={[ui.productBody, compact && ui.productBodyCompact]}>
          {!!product.brand && <Text numberOfLines={1} style={ui.productBrand}>{product.brand}</Text>}
          <Text numberOfLines={2} style={[ui.productTitle, compact && ui.productTitleCompact]}>{product.title}</Text>
          <View style={ui.priceRow}>
            <Text style={[ui.price, compact && { fontSize: 13 }]}>{money(price)}</Text>
            <Text style={ui.priceUnit}> / {product.unitLabel || 'unit'}</Text>
          </View>
          {!!label && !compact && <Text numberOfLines={1} style={ui.tierTag}>{label}</Text>}
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`Favorite ${product.title}`}
        disabled={busy}
        style={[ui.favorite, compact && ui.favoriteCompact]}
        onPress={() => toggleFavorite(product._id).catch(() => {})}
      >
        <Ionicons name={liked ? 'heart' : 'heart-outline'} size={compact ? 15 : 18} color={liked ? '#e11d48' : colors.dark} />
      </TouchableOpacity>

      <View style={[ui.productFooter, compact && ui.productFooterCompact]}>
        {item ? (
          <Quantity item={item} compact />
        ) : (
          <TouchableOpacity
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={isOut ? 'Out of stock' : `Add ${product.title} to cart`}
            disabled={busy || isOut || price === null}
            onPress={() => hasVariants
              ? navigation.navigate('ProductDetails', { productId: product._id, product })
              : addToCart(product).catch(() => {})}
            style={[ui.addBtn, compact && ui.addBtnCompact, (busy || isOut || price === null) && { opacity: 0.45 }]}
          >
            <Ionicons name="add" size={compact ? 14 : 16} color="#fff" />
            <Text style={[ui.addBtnTxt, compact && { fontSize: 11 }]}>
              {isOut ? 'Out' : hasVariants ? 'Choose' : compact ? 'ADD' : 'Add to Cart'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
});

const SHADOW = Platform.select({
  ios: { shadowColor: '#0D3D2A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
  android: { elevation: 2 },
  default: {},
});

export const ui = StyleSheet.create({
  page: { padding: 14, paddingBottom: 36, backgroundColor: colors.bg, flexGrow: 1 },
  pageFlush: { paddingBottom: 36, backgroundColor: colors.bg, flexGrow: 1 },
  card: {
    padding: 16, backgroundColor: '#fff', borderRadius: 16, marginBottom: 12,
    borderWidth: 1, borderColor: colors.border, ...SHADOW,
  },
  heading: { fontSize: 18, color: colors.dark, fontWeight: '800', marginBottom: 8 },
  note: { fontSize: 13, color: colors.muted, lineHeight: 20, marginBottom: 6 },
  label: { fontSize: 12, fontWeight: '700', color: colors.dark, marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: '#cbd5e1', paddingHorizontal: 13, paddingVertical: 11,
    borderRadius: 12, backgroundColor: '#fff', color: colors.ink, minHeight: 46, fontSize: 14,
  },
  button: {
    backgroundColor: colors.green, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 5, minHeight: 46,
  },
  buttonCompact: { paddingVertical: 9, paddingHorizontal: 12, minHeight: 38, borderRadius: 10 },
  secondary: { borderWidth: 1.2, borderColor: colors.green, backgroundColor: '#fff' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14, textAlign: 'center' },
  secRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 14, marginBottom: 10 },
  secLabel: { fontSize: 10, fontWeight: '800', color: colors.green, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 2 },
  secTitle: { fontSize: 19, fontWeight: '800', color: colors.dark },
  secAction: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 4 },
  secActionTxt: { fontSize: 13, fontWeight: '700', color: colors.green },
  chip: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, paddingVertical: 8,
    borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1e3d8', marginRight: 8,
  },
  chipActive: { backgroundColor: colors.green, borderColor: colors.green },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.dark },
  chipTextActive: { color: '#fff' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  product: {
    width: '48.4%', borderRadius: 14, backgroundColor: '#fff',
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden', ...SHADOW,
  },
  productCompact: { width: '48.5%', borderRadius: 12 },
  productImgBox: {
    aspectRatio: 1.05, width: '100%', backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center', padding: 8,
    borderBottomWidth: 1, borderBottomColor: '#f1f5f9',
  },
  productImgBoxCompact: { aspectRatio: 1, padding: 6 },
  productImage: { width: '100%', height: '100%' },
  stockBadge: { position: 'absolute', bottom: 6, left: 6, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
  stockBadgeTxt: { fontSize: 9, fontWeight: '800' },
  productBody: { paddingHorizontal: 10, paddingTop: 8, paddingBottom: 4 },
  productBodyCompact: { paddingHorizontal: 7, paddingTop: 6, paddingBottom: 2 },
  productBrand: { fontSize: 9, fontWeight: '700', color: colors.green, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 2 },
  productTitle: { color: colors.ink, fontSize: 13, fontWeight: '700', lineHeight: 17, minHeight: 34 },
  productTitleCompact: { fontSize: 11.5, lineHeight: 15, minHeight: 30 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 5, flexWrap: 'wrap' },
  price: { color: colors.dark, fontSize: 14, fontWeight: '800' },
  priceUnit: { color: colors.muted, fontSize: 10, fontWeight: '500' },
  tierTag: { fontSize: 10, fontWeight: '600', color: colors.green, marginTop: 2 },
  favorite: {
    position: 'absolute', top: 6, right: 6, backgroundColor: 'rgba(255,255,255,0.92)',
    width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', ...SHADOW,
  },
  favoriteCompact: { width: 26, height: 26, borderRadius: 13, top: 5, right: 5 },
  productFooter: { paddingHorizontal: 10, paddingTop: 6, paddingBottom: 10 },
  productFooterCompact: { paddingHorizontal: 7, paddingTop: 5, paddingBottom: 7 },
  addBtn: {
    backgroundColor: colors.green, borderRadius: 9, height: 34,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3,
  },
  addBtnCompact: { height: 30, borderRadius: 8 },
  addBtnTxt: { color: '#fff', fontSize: 12, fontWeight: '800' },
  quantity: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1.2, borderColor: colors.green,
    borderRadius: 10, backgroundColor: '#f6fcf8', height: 42,
  },
  quantityCompact: { height: 36 },
  step: { width: 38, height: '100%', alignItems: 'center', justifyContent: 'center' },
  stepCompact: { width: 32 },
  quantityInput: {
    flex: 1, textAlign: 'center', fontWeight: '800', fontSize: 14, color: colors.dark,
    padding: 0, backgroundColor: '#fff', borderRadius: 6, borderWidth: 1,
    borderColor: '#cfe5d8', height: 28,
  },
  quantityInputCompact: { fontSize: 13, height: 24 },
  qtyHint: { fontSize: 10, color: colors.muted, textAlign: 'center', marginTop: 3 },
});
