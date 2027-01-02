import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Animated, Easing, FlatList, Image, Linking, Platform, RefreshControl, ScrollView, StatusBar,
  StyleSheet, Text, TextInput, TouchableOpacity, useWindowDimensions, View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import { api, STOREFRONT } from '../utils/api';
import { fetchCatalogProducts, getCachedProducts } from '../utils/catalogCache';
import { BRAND_LOGO, findCategoryImage, MATERIAL_CATALOG } from '../utils/categoryAssets';
import {
  cartTotal, filterProducts, itemPrice, paymentLabel, pricing, statusLabels, validDeliveryQuote,
} from '../utils/commerce';
import { getProductImage } from '../utils/imageUtils';
import { startNativePaytmPayment } from '../utils/paytm';
import * as Location from 'expo-location';
import NativeLocationMap from '../components/NativeLocationMap';
import {
  Button, Card, Chip, cardTint, colors, Field, Heading, Loading, money, Note, Page, ProductCard,
  Quantity, report, SectionHeader, ui,
} from '../components/CommerceUI';
import GoogleSignInButton from '../components/GoogleSignInButton';

const PAYTM_MODE = 'production';
const DEFAULT_FEATURED_COUNT = 6;
const STORE_ADDRESS = '15-5-666/1, Ashok Bazar, Afzal Gunj, Hyderabad, Telangana 500012';

async function openDirections(address) {
  const latitude = Number(address?.latitude);
  const longitude = Number(address?.longitude);
  const destination = Number.isFinite(latitude) && Number.isFinite(longitude)
    ? `${latitude},${longitude}`
    : [address?.address, address?.city, address?.pincode].filter(Boolean).join(', ');
  await Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`);
}

async function openStoreDirections() {
  try {
    const result = await api('/shop/delivery/store-location', { method: 'GET' });
    await openDirections({
      address: STORE_ADDRESS,
      latitude: result?.data?.latitude,
      longitude: result?.data?.longitude,
    });
  } catch {
    await openDirections({ address: STORE_ADDRESS });
  }
}

function StorePickupMap() {
  const resource = useRemote('/shop/delivery/store-location', true);
  return (
    <NativeLocationMap
      latitude={resource.data?.latitude}
      longitude={resource.data?.longitude}
      fixedLabel
      compact
    />
  );
}

const TRUST_BADGES = [
  { icon: 'bicycle-outline', title: 'Fast Delivery', sub: 'Hyderabad Porter' },
  { icon: 'leaf-outline', title: 'Eco Range', sub: 'Bio & Palm leaf' },
  { icon: 'shield-checkmark-outline', title: 'Quality', sub: 'Verified brands' },
  { icon: 'pricetags-outline', title: 'Bulk Tiers', sub: 'Retail & Wholesale' },
];

const PROMO_BANNERS = [
  {
    id: 1,
    bg: '#0D3D2A',
    tag: '🌿 Eco Week Sale',
    title: 'Eco-Friendly & Bio\nDisposables Range',
    btn: 'Shop Now',
    color: '#A8EEC8',
    icon: 'leaf-outline',
    params: { filterMaterial: 'biodegradable', filterLabel: 'Bio-Degradable' },
  },
  {
    id: 2,
    bg: '#1e3a5f',
    tag: '📦 Bulk Orders',
    title: 'No minimum order value\nBuy even one listed pack',
    btn: 'Order Now',
    color: '#B5D4F4',
    icon: 'leaf-outline',
    params: { filterLabel: 'All Products' },
  },
  {
    id: 3,
    bg: '#3d1a00',
    tag: '🎉 New Arrivals',
    title: 'Fresh stock of\nPalm Leaf products',
    btn: 'Explore',
    color: '#FAC775',
    icon: 'sparkles-outline',
    params: { filterMaterial: 'palmleaf', filterLabel: 'Palm Leaf' },
  },
];

const ABOUT_STATS = [
  { number: 'Retail', label: '& wholesale' },
  { number: 'Bulk', label: 'pricing where listed' },
  { number: 'No min.', label: 'order value' },
  { number: 'Local', label: 'delivery' },
];

const ABOUT_HIGHLIGHTS = [
  { icon: 'leaf-outline', color: '#15803d', bg: '#f0fdf4', label: 'Eco Range', sub: 'Biodegradable options' },
  { icon: 'shield-checkmark-outline', color: '#0369a1', bg: '#eff6ff', label: 'Product Range', sub: 'Retail and wholesale' },
  { icon: 'people-outline', color: '#7c3aed', bg: '#f5f3ff', label: 'For Everyone', sub: 'Homes and businesses' },
  { icon: 'car-outline', color: '#b45309', bg: '#fef3c7', label: 'Local Delivery', sub: 'Subject to availability' },
];

const ABOUT_CUSTOMERS = [
  { icon: 'restaurant-outline', label: 'Restaurants', sub: 'Fine dining to QSRs', color: '#be185d', bg: '#fdf2f8', accent: '#fce7f3', tag: 'Dine-in & Takeaway' },
  { icon: 'storefront-outline', label: 'Caterers', sub: 'Bulk supply, fast delivery', color: '#7c3aed', bg: '#f5f3ff', accent: '#ede9fe', tag: 'Events & Functions' },
  { icon: 'business-outline', label: 'Hotels', sub: 'Premium eco-range', color: '#0369a1', bg: '#eff6ff', accent: '#dbeafe', tag: 'Banquets & Buffets' },
  { icon: 'calendar-outline', label: 'Event Planners', sub: 'Wedding, corporate events', color: '#b45309', bg: '#fef3c7', accent: '#fde68a', tag: 'All Event Types' },
  { icon: 'home-outline', label: 'Home Customers', sub: 'Parties & get-togethers', color: '#15803d', bg: '#f0fdf4', accent: '#dcfce7', tag: 'No minimum value' },
  { icon: 'medkit-outline', label: 'Hospitals', sub: 'Disposable supplies', color: '#dc2626', bg: '#fff1f2', accent: '#fee2e2', tag: 'Everyday supplies' },
  { icon: 'airplane-outline', label: 'Cloud Kitchens', sub: 'Delivery-ready packaging', color: '#0891b2', bg: '#ecfeff', accent: '#cffafe', tag: 'Zomato · Swiggy' },
  { icon: 'people-circle-outline', label: 'Distributors', sub: 'District-level wholesale', color: '#374151', bg: '#f9fafb', accent: '#f3f4f6', tag: 'Reseller Welcome' },
];

function titleCase(str) {
  if (!str) return '';
  return String(str).replace(/\b\w/g, ch => ch.toUpperCase());
}

function statusPillStyle(status) {
  if (status === 'delivered' || status === 'confirmed') return { bg: '#dcfce7', text: '#166534' };
  if (status === 'cancelled' || status === 'rejected') return { bg: '#fee2e2', text: '#991b1b' };
  if (status === 'inShipping' || status === 'inProcess') return { bg: '#e0f2fe', text: '#075985' };
  return { bg: '#fef3c7', text: '#92400e' };
}

// Fast shared catalog hook: uses in-memory cache so tab switches & product details are instant.
function useCatalog() {
  const initial = getCachedProducts();
  const [data, setData] = useState(initial);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!Array.isArray(initial));
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (force = false) => {
    if (force) setRefreshing(true);
    else if (!getCachedProducts()) setLoading(true);
    setError('');
    try {
      const list = await fetchCatalogProducts({ force });
      setData(list);
    } catch (failure) {
      if (!getCachedProducts()) setError(failure.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(false); }, [load]);
  return { data, error, loading, refreshing, load };
}

let cachedCatalogOptions = null;

function useCatalogOptions() {
  const [options, setOptions] = useState(cachedCatalogOptions);

  useEffect(() => {
    let active = true;
    api('/shop/catalog-options')
      .then((response) => {
        if (active && response?.data) {
          cachedCatalogOptions = response.data;
          setOptions(response.data);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return options;
}

function useRemote(path, focus = false) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!!path);
  const generation = useRef(0);
  const hasLoaded = useRef(false);
  const load = useCallback(async (silent = false) => {
    if (!path) {
      setLoading(false);
      setError('');
      return;
    }
    const current = ++generation.current;
    if (!silent) setLoading(true);
    setError('');
    try {
      const response = await api(path);
      if (generation.current === current) {
        hasLoaded.current = true;
        setData(response.data);
      }
    } catch (failure) {
      if (generation.current === current) setError(failure.message);
    } finally {
      if (generation.current === current) setLoading(false);
    }
  }, [path]);
  useEffect(() => {
    hasLoaded.current = false;
    if (!focus) load(false);
    return () => { generation.current++; };
  }, [load, focus]);
  useFocusEffect(useCallback(() => {
    if (focus) load(hasLoaded.current);
    return () => { generation.current++; };
  }, [load, focus]));
  return { data, error, loading, load: () => load(false) };
}

function RemoteStatus({ resource }) {
  return resource.loading ? <Loading /> : resource.error ? (
    <Card>
      <Note>{resource.error}</Note>
      <Button title="Try again" icon="refresh-outline" onPress={() => resource.load(true)} />
    </Card>
  ) : null;
}

function useDeliveryCheck(pin, city) {
  const [result, setResult] = useState({ pin: '', city: '', status: 'idle' });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!pin) {
      setResult({ pin: '', city: '', status: 'idle' });
      return;
    }
    let cancelled = false;
    setResult({ pin, city, status: 'loading' });
    api(`/shop/delivery/${encodeURIComponent(pin)}?city=${encodeURIComponent(city)}`).then(response => {
      if (typeof response.data?.enabled !== 'boolean' ||
          (response.data.enabled && typeof response.data.serviceable !== 'boolean')) {
        throw new Error('Invalid delivery response.');
      }
      if (!cancelled) setResult({
        pin, city,
        status: !response.data.enabled ? 'disabled' : response.data.serviceable ? 'available' : 'unavailable',
      });
    }).catch(() => {
      if (!cancelled) setResult({ pin, city, status: 'error' });
    });
    return () => { cancelled = true; };
  }, [pin, city, retry]);
  return {
    status: result.pin === pin && result.city === city ? result.status : 'loading',
    ready: !!pin && result.pin === pin && result.city === city && ['available', 'disabled'].includes(result.status),
    retry: () => setRetry(value => value + 1),
  };
}

function DeliveryStatus({ pin, delivery }) {
  if (!pin) return null;
  return (
    <Card>
      <Note>
        {delivery.status === 'loading' ? 'Checking delivery…'
          : delivery.status === 'available' ? 'Pincode eligible, subject to final address and Porter availability. Porter charges are separate.'
            : delivery.status === 'disabled' ? 'Delivery is subject to final address and Porter availability. Porter charges are separate.'
              : delivery.status === 'unavailable' ? 'This address is outside our serviceable area. Contact us for further assistance.'
                : 'Unable to check delivery. Please try again.'}
      </Note>
      {delivery.status === 'unavailable' && (
        <Button secondary compact title="Contact us" onPress={() => Linking.openURL(`${STOREFRONT}/shop/contactus`).catch(report)} />
      )}
      {delivery.status === 'error' && <Button secondary compact title="Try again" onPress={delivery.retry} />}
    </Card>
  );
}

function computeCartSavings(items) {
  let saved = 0;
  for (const item of items || []) {
    const unit = itemPrice(item);
    if (unit == null) continue;
    const listPrice = Number(item.price) || 0;
    const firstTier = Number(item.quantityPricing?.[0]?.unitPrice) || 0;
    const base = Math.max(listPrice, firstTier);
    if (base > unit) {
      saved += (base - unit) * (item.quantity || 0);
    }
  }
  return Number(saved.toFixed(2));
}

function FloatingCartBar({ navigation }) {
  const store = useCart();
  const count = (store.cartItems || []).reduce((sum, i) => sum + (i.quantity || 0), 0);
  if (!count) return null;
  let total = null;
  try { total = cartTotal(store.cartItems); } catch { total = null; }
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel="View cart"
      style={s.floatingCart}
      onPress={() => navigation.navigate('Tabs', { screen: 'Cart' })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={s.floatingCartIcon}>
          <Ionicons name="cart" size={18} color={colors.dark} />
        </View>
        <View>
          <Text style={s.floatingCartCount}>{count} {count === 1 ? 'item' : 'items'} in cart</Text>
          {total != null && <Text style={s.floatingCartTotal}>{money(total)}</Text>}
        </View>
      </View>
      <View style={s.floatingCartAction}>
        <Text style={s.floatingCartActionTxt}>View Cart</Text>
        <Ionicons name="arrow-forward" size={16} color="#fff" />
      </View>
    </TouchableOpacity>
  );
}

function QuickShopMarquee({ items, navigation }) {
  const translateX = useRef(new Animated.Value(0)).current;
  const currentOffset = useRef(0);
  const animRef = useRef(null);
  const itemWidth = 96;
  const trackWidth = items.length * itemWidth;

  const startFrom = useCallback((offset) => {
    if (!trackWidth) return;
    const normalized = ((offset % trackWidth) + trackWidth) % trackWidth;
    const remaining = trackWidth - normalized;
    const totalDuration = Math.max(11000, items.length * 2200);
    const firstDuration = Math.max(300, Math.round((remaining / trackWidth) * totalDuration));
    translateX.setValue(-normalized);
    animRef.current = Animated.sequence([
      Animated.timing(translateX, {
        toValue: -trackWidth,
        duration: firstDuration,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.timing(translateX, {
          toValue: -trackWidth,
          duration: totalDuration,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ),
    ]);
    animRef.current.start();
  }, [items.length, trackWidth, translateX]);

  useEffect(() => {
    if (!items.length) return undefined;
    const listenerId = translateX.addListener(({ value }) => {
      currentOffset.current = Math.abs(value);
    });
    startFrom(0);
    return () => {
      translateX.removeListener(listenerId);
      animRef.current?.stop();
    };
  }, [items.length, startFrom, translateX]);

  const pause = () => { animRef.current?.stop(); };
  const resume = () => { startFrom(currentOffset.current); };

  if (!items.length) return null;
  const doubled = [...items, ...items];

  return (
    <View style={s.quickWrap} onTouchStart={pause} onTouchEnd={resume} onTouchCancel={resume}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <Text style={[s.quickShopLabel, { marginBottom: 0 }]}>QUICK SHOP</Text>
        <Text style={{ fontSize: 10, color: colors.muted }}>Hold to pause</Text>
      </View>
      <View style={{ overflow: 'hidden' }}>
        <Animated.View style={[s.quickTrack, { transform: [{ translateX }] }]}>
          {doubled.map((item, idx) => {
            const img = getProductImage(item, 160);
            const p = pricing(item, 1).price;
            return (
              <TouchableOpacity
                key={`${item._id}-${idx}`}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`Quick view ${item.title}`}
                style={s.quickItem}
                onPressIn={pause}
                onPressOut={resume}
                onPress={() => navigation.navigate('ProductDetails', { productId: item._id, product: item })}
              >
                <View style={s.quickCircle}>
                  {img ? (
                    <Image source={{ uri: img }} style={s.quickImg} resizeMode="contain" />
                  ) : (
                    <Ionicons name="cube-outline" size={24} color={colors.green} />
                  )}
                </View>
                <Text style={s.quickTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={s.quickPrice}>{money(p)}</Text>
              </TouchableOpacity>
            );
          })}
        </Animated.View>
      </View>
    </View>
  );
}

// ── DARK GREEN FOOTER (matching original Bhadra Cottage Footer.js) ────────────
function AppFooter({ navigation }) {
  return (
    <View style={s.footer}>
      <View style={s.footerHeader}>
        <View style={s.footerLogoBox}>
          <Ionicons name="leaf" size={18} color={colors.dark} />
        </View>
        <View>
          <Text style={s.footerBrand}>Apna Disposables</Text>
          <Text style={s.footerSub}>A brand of Bhadra Cottage Industries · Hyderabad</Text>
        </View>
      </View>

      <Text style={s.footerDesc}>
        Retail &amp; wholesale supplier of eco-friendly and conventional disposables. Delivery within 1 business day, subject to order approval, stock, route and Porter availability.
      </Text>

      <View style={s.footerCols}>
        <View style={{ flex: 1 }}>
          <Text style={s.footerColTitle}>Quick Links</Text>
          {navigation && (
            <>
              <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.navigate('ProductList', { filterLabel: 'All Products' })}>
                <Text style={s.footerLink}>All Products</Text>
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.navigate('MyOrders')}>
                <Text style={s.footerLink}>Your Orders</Text>
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.navigate('About')}>
                <Text style={s.footerLink}>About Us</Text>
              </TouchableOpacity>
            </>
          )}
          <TouchableOpacity activeOpacity={0.7} onPress={() => Linking.openURL(`${STOREFRONT}/shop/policies/terms`).catch(report)}>
            <Text style={s.footerLink}>Terms &amp; Conditions</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} onPress={() => Linking.openURL(`${STOREFRONT}/shop/policies/refund`).catch(report)}>
            <Text style={s.footerLink}>Refund Policy</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={s.footerColTitle}>Contact Us</Text>
          <TouchableOpacity activeOpacity={0.7} style={s.footerContact}
            onPress={() => Linking.openURL('tel:+917601063154').catch(report)}>
            <Ionicons name="call-outline" size={14} color={colors.mint} />
            <Text style={s.footerLink}>7601063154</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} style={s.footerContact}
            onPress={() => Linking.openURL('https://wa.me/917601063154').catch(report)}>
            <Ionicons name="logo-whatsapp" size={14} color={colors.mint} />
            <Text style={s.footerLink}>WhatsApp Support</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} style={s.footerContact}
            onPress={() => Linking.openURL('mailto:info@bhadracottage.com').catch(report)}>
            <Ionicons name="mail-outline" size={14} color={colors.mint} />
            <Text style={s.footerLink}>info@bhadracottage.com</Text>
          </TouchableOpacity>
          <View style={s.footerContact}>
            <Ionicons name="location-outline" size={14} color={colors.mint} />
            <Text style={s.footerLink}>Hyderabad, Telangana</Text>
          </View>
        </View>
      </View>

      <View style={s.footerBottom}>
        <Text style={s.footerCopy}>© 2026 Apna Disposables · Bhadra Cottage Industries</Text>
      </View>
    </View>
  );
}

// ── HOME SCREEN ───────────────────────────────────────────────────────────────
export function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width: winWidth } = useWindowDimensions();
  const catalog = useCatalog();
  const catalogOptions = useCatalogOptions();
  const coverResource = useRemote('/common/feature/get', false);
  const store = useCart();
  const [search, setSearch] = useState('');
  const [featuredLimit, setFeaturedLimit] = useState(DEFAULT_FEATURED_COUNT);
  const [bannerIdx, setBannerIdx] = useState(0);
  const bannerWidth = Math.max(260, winWidth - 28);
  const coverImages = Array.isArray(coverResource.data)
    ? coverResource.data.map(item => item.image).filter(Boolean)
    : [];
  const promotionItems = coverImages.length
    ? coverImages.map((image, index) => ({ id: `cover-${index}`, image }))
    : PROMO_BANNERS;

  const list = Array.isArray(catalog.data) ? catalog.data : [];
  const quickShop = useMemo(() => list.slice(0, 10), [list]);

  const homeCategories = useMemo(() => {
    const seen = new Set();
    const optionLabels = new Map(
      (catalogOptions?.category || []).map(option => [
        String(option.id || '').trim().toLowerCase(),
        option,
      ])
    );
    return list.flatMap(product => {
      const raw = String(product.category || '').trim();
      const key = raw.toLowerCase();
      if (!key || seen.has(key)) return [];
      seen.add(key);
      const option = optionLabels.get(key);
      const match = findCategoryImage(raw);
      return [{
        id: option?.id || raw,
        label: option?.label || titleCase(raw),
        sub: match?.sub || 'View products',
        image: match?.image || (option?.thumbnail ? { uri: option.thumbnail } : null),
        bg: match?.bg || '#EBF7EE',
      }];
    });
  }, [list, catalogOptions?.category]);

  const homeMaterials = useMemo(() => {
    const curated = new Map(MATERIAL_CATALOG.map(item => [item.id.toLowerCase(), item]));
    const optionLabels = new Map(
      (catalogOptions?.material || []).map(option => [
        String(option.id || '').trim().toLowerCase(),
        option,
      ])
    );
    const seen = new Set();
    return list.flatMap(product => {
      const raw = String(product.material || '').trim();
      const key = raw.toLowerCase();
      if (!key || seen.has(key)) return [];
      seen.add(key);
      const option = optionLabels.get(key);
      const match = curated.get(key);
      return [{
        id: option?.id || raw,
        label: option?.label || titleCase(raw),
        sub: match?.sub || 'Product material',
        icon: match?.icon || 'layers-outline',
        bg: match?.bg || '#ECFDF5',
        text: match?.text || '#15803D',
        border: match?.border || '#BBF7D0',
      }];
    });
  }, [list, catalogOptions?.material]);

  const brands = useMemo(() => {
    const seen = new Set();
    const out = [];
    for (const p of list) {
      const raw = String(p.brand || '').trim();
      const k = raw.toLowerCase();
      if (raw && !seen.has(k)) {
        seen.add(k);
        out.push({ id: raw, label: titleCase(raw) });
      }
    }
    for (const opt of catalogOptions?.brand || []) {
      if (!opt.isCustom) continue;
      const k = String(opt.id || '').toLowerCase();
      if (k && !seen.has(k)) {
        seen.add(k);
        out.push({ id: opt.id, label: opt.label });
      }
    }
    return out;
  }, [list, catalogOptions?.brand]);

  const cartCount = store.getCartCount
    ? store.getCartCount()
    : (store.cartItems || []).reduce((sum, i) => sum + (i.quantity || 0), 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: cartCount > 0 ? 78 : 0 }}
      refreshControl={
        <RefreshControl refreshing={catalog.refreshing} onRefresh={() => catalog.load(true)} colors={[colors.green]} />
      }
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.dark} />

      {/* Dark forest green header */}
      <View style={[s.navbar, { paddingTop: Math.max(insets.top + 8, TOP_INSET) }]}>
        <View style={s.navRow}>
          <View style={s.brandRow}>
            <View style={s.brandLogoWrap}>
              {BRAND_LOGO ? (
                <Image source={BRAND_LOGO} style={s.brandLogoImg} resizeMode="contain" />
              ) : (
                <Ionicons name="leaf-outline" size={18} color={colors.mint} />
              )}
            </View>
            <View>
              <Text style={s.brandTitle}>Apna Disposables</Text>
              <Text style={s.brandSub}>BY BHADRA COTTAGE INDUSTRIES</Text>
            </View>
          </View>
          <View style={s.navActions}>
            <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Open cart"
              style={s.navIconBtn} onPress={() => navigation.navigate('Cart')}>
              <Ionicons name="cart-outline" size={21} color="#d1fae5" />
              {cartCount > 0 && (
                <View style={s.navBadge}><Text style={s.navBadgeTxt}>{cartCount > 99 ? '99+' : cartCount}</Text></View>
              )}
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Open profile"
              style={s.navIconBtn} onPress={() => navigation.navigate('Profile')}>
              <Ionicons name="person-outline" size={20} color="#d1fae5" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.searchBox}>
          <Ionicons name="search-outline" size={17} color="#64748b" />
          <TextInput
            accessibilityLabel="Search products"
            style={s.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search plates, cups, containers, brands…"
            placeholderTextColor="#94a3b8"
            returnKeyType="search"
            onSubmitEditing={() => navigation.navigate('ProductList', { search })}
          />
          {!!search && (
            <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Clear search"
              onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={17} color="#94a3b8" />
            </TouchableOpacity>
          )}
          <TouchableOpacity activeOpacity={0.75} accessibilityRole="button" accessibilityLabel="Search"
            style={s.searchGo} onPress={() => navigation.navigate('ProductList', { search })}>
            <Ionicons name="arrow-forward" size={15} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.bodyPad}>
        {/* Hero card */}
        <View style={s.hero}>
          <View style={s.heroPill}>
            <Ionicons name="leaf" size={11} color={colors.green} />
            <Text style={s.heroPillTxt}>ECO-FRIENDLY &amp; WHOLESALE DISPOSABLES</Text>
          </View>
          <Text style={s.heroTitle}>
            Premium Disposables,{'\n'}
            <Text style={{ color: colors.green }}>Delivered to Your Door</Text>
          </Text>
          <Text style={s.heroSub}>
            Shop for your home, events or business. Retail &amp; bulk quantity tier pricing on every product.
          </Text>
          <View style={s.heroBtns}>
            <TouchableOpacity activeOpacity={0.8} accessibilityRole="button" style={s.heroPrimary}
              onPress={() => navigation.navigate('ProductList', { search, filterLabel: 'All Products' })}>
              <Ionicons name="storefront-outline" size={16} color="#fff" />
              <Text style={s.heroPrimaryTxt}>Shop Now</Text>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.8} accessibilityRole="button" style={s.heroSecondary}
              onPress={() => navigation.navigate('ProductList', { filterLabel: 'All Products' })}>
              <Text style={s.heroSecondaryTxt}>Browse Catalogue</Text>
            </TouchableOpacity>
          </View>
          <View style={s.deliveryStrip}>
            <Ionicons name="time-outline" size={13} color={colors.green} />
            <Text style={s.deliveryStripTxt}>Aiming for 1-day delivery across Hyderabad via Porter</Text>
          </View>
        </View>

        {/* Trust strip */}
        <View style={s.trustRow}>
          {TRUST_BADGES.map(item => (
            <View key={item.title} style={s.trustCard}>
              <View style={s.trustIcon}><Ionicons name={item.icon} size={17} color={colors.green} /></View>
              <Text style={s.trustTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={s.trustSub} numberOfLines={1}>{item.sub}</Text>
            </View>
          ))}
        </View>

        {/* Offers & Deals — Today's Promotions banner */}
        <SectionHeader label="Offers & Deals" title="Today's Promotions" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={bannerWidth + 10}
          snapToAlignment="start"
          contentContainerStyle={{ gap: 10, paddingRight: 4 }}
          onMomentumScrollEnd={e => {
            const idx = Math.round((e.nativeEvent?.contentOffset?.x || 0) / (bannerWidth + 10));
            setBannerIdx(Math.max(0, Math.min(promotionItems.length - 1, idx)));
          }}
        >
          {promotionItems.map(item => item.image ? (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.9}
              onPress={() => navigation.navigate('ProductList', { filterLabel: 'All Products' })}
              style={{ width: bannerWidth }}
            >
              <Image
                source={{ uri: item.image }}
                style={{ width: bannerWidth, height: bannerWidth / 2.84, borderRadius: 16 }}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ) : (
            <View key={item.id} style={[s.promoBanner, { backgroundColor: item.bg, width: bannerWidth }]}>
              <View style={{ flex: 1 }}>
                <View style={s.promoPill}><Text style={s.promoPillTxt}>{item.tag}</Text></View>
                <Text style={[s.promoTitle, { color: item.color }]}>{item.title}</Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={item.btn}
                  style={[s.promoBtn, { borderColor: item.color }]}
                  onPress={() => navigation.navigate('ProductList', item.params)}
                >
                  <Text style={[s.promoBtnTxt, { color: item.color }]}>{item.btn}</Text>
                  <Ionicons name="arrow-forward" size={12} color={item.color} />
                </TouchableOpacity>
              </View>
              <View style={[s.promoCircle, { backgroundColor: item.color + '22' }]}>
                <Ionicons name={item.icon} size={34} color={item.color} />
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={s.promoDots}>
          {promotionItems.map((item, i) => (
            <View key={item.id} style={[s.promoDot, i === bannerIdx && s.promoDotActive]} />
          ))}
        </View>

        <RemoteStatus resource={catalog} />

        {/* Quick Shop auto-scrolling marquee bubbles (matching website!) */}
        <QuickShopMarquee items={quickShop} navigation={navigation} />

        {/* Shop by Category — exact website categories only, zero duplicates */}
        <SectionHeader
          label="Our Catalogue"
          title="Shop by Category"
          onPress={() => navigation.navigate('ProductList', { filterLabel: 'All Products' })}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.catScroll}>
          {homeCategories.map(cat => (
            <TouchableOpacity
              key={`${cat.id}-${cat.label}`}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Shop ${cat.id}`}
              style={s.catCard}
              onPress={() => navigation.navigate('ProductList', { filterCategory: cat.id, filterLabel: cat.label })}
            >
              <View style={[s.catImgBox, { backgroundColor: cat.bg }]}>
                {cat.image ? (
                  <Image source={cat.image} style={s.catRealImg} resizeMode="contain" />
                ) : (
                  <Ionicons name="grid-outline" size={26} color={colors.green} />
                )}
              </View>
              <Text style={s.catLabel} numberOfLines={1}>{cat.label}</Text>
              <Text style={s.catSub} numberOfLines={1}>{cat.sub}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Featured Products — 6 by default + Show More expand button */}
        {Array.isArray(catalog.data) && (
          <>
            <SectionHeader
              label="Hand-picked for you"
              title="Featured Products"
              onPress={() => navigation.navigate('ProductList', { filterLabel: 'All Products' })}
            />
            <View style={ui.grid}>
              {list.slice(0, featuredLimit).map(product => (
                <ProductCard key={product._id} product={product} navigation={navigation} />
              ))}
            </View>
            {list.length > featuredLimit && (
              <TouchableOpacity
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Show more products"
                style={s.showMoreBtn}
                onPress={() => setFeaturedLimit(cur => cur + 6)}
              >
                <Text style={s.showMoreTxt}>Show More Products</Text>
                <Ionicons name="chevron-down" size={16} color={colors.green} />
              </TouchableOpacity>
            )}
            {!list.length && <Card><Note>No products are available right now.</Note></Card>}
          </>
        )}

        {/* Shop by Material — ALL material types always shown cleanly in a 2-col grid */}
        <SectionHeader label="Filter by Material" title="Shop by Material" />
        <View style={s.materialGrid}>
          {homeMaterials.map(mat => (
            <TouchableOpacity
              key={mat.id}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Shop ${mat.label}`}
              style={[s.materialCard, { backgroundColor: mat.bg, borderColor: mat.border }]}
              onPress={() => navigation.navigate('ProductList', { filterMaterial: mat.id, filterLabel: mat.label })}
            >
              <View style={[s.materialIconBox, { backgroundColor: '#fff' }]}>
                <Ionicons name={mat.icon} size={20} color={mat.text} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.materialTitle, { color: mat.text }]} numberOfLines={1}>{mat.label}</Text>
                <Text style={s.materialSub} numberOfLines={1}>{mat.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={15} color={mat.text} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Shop by Brand */}
        {brands.length > 0 && (
          <>
            <SectionHeader label="Trusted Names" title="Shop by Brand" />
            <View style={s.brandGrid}>
              {brands.slice(0, 12).map(brand => (
                <TouchableOpacity
                  key={brand.id}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  style={s.brandCard}
                  onPress={() => navigation.navigate('ProductList', { filterBrand: brand.id, filterLabel: brand.label })}
                >
                  <View style={[s.brandAvatar, { backgroundColor: cardTint(brand.id) }]}>
                    <Text style={s.brandInitial}>
                      {String(brand.label).split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <Text style={s.brandName} numberOfLines={1}>{brand.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </View>

      <AppFooter navigation={navigation} />
    </ScrollView>
    <FloatingCartBar navigation={navigation} />
    </View>
  );
}

// ── PRODUCT LIST SCREEN (Zepto-style left category rail + 2-col product grid) ─
export function ProductListScreen({ navigation, route }) {
  const { width } = useWindowDimensions();
  const railWidth = width < 380 ? 68 : 78;
  const catalog = useCatalog();
  const catalogOptions = useCatalogOptions();
  const [filters, setFilters] = useState({
    search: route.params?.search || '',
    category: route.params?.filterCategory || '',
    brand: route.params?.filterBrand || '',
    material: route.params?.filterMaterial || '',
    sort: 'price-lowtohigh',
  });
  const [showFilters, setShowFilters] = useState(false);
  const all = Array.isArray(catalog.data) ? catalog.data : [];
  const products = useMemo(() => filterProducts(all, filters), [all, filters]);
  const set = (key, value) => setFilters(current => ({ ...current, [key]: value }));

  // All categories for All Products rail & Sort/Filter (curated + server catalog options + any extra product categories)
  const allCategories = useMemo(() => {
    const productThumbs = {};
    for (const p of all) {
      const k = String(p.category || '').trim().toLowerCase();
      if (!k || productThumbs[k]) continue;
      const img = getProductImage(p, 200);
      if (img) productThumbs[k] = img;
    }
    const seen = new Set();
    const result = [];
    for (const opt of catalogOptions?.category || []) {
      const k = String(opt.id || '').trim().toLowerCase();
      if (k && !seen.has(k)) {
        seen.add(k);
        const match = findCategoryImage(opt.id);
        const thumbUri = opt.thumbnail || productThumbs[k];
        result.push({
          id: opt.id,
          label: opt.label || titleCase(opt.id),
          image: match ? match.image : thumbUri ? { uri: thumbUri } : null,
          bg: match ? match.bg : '#f7f6f2',
        });
      }
    }
    for (const p of all) {
      const raw = String(p.category || '').trim();
      const k = raw.toLowerCase();
      if (raw && !seen.has(k)) {
        seen.add(k);
        const match = findCategoryImage(raw);
        const thumbUri = productThumbs[k];
        result.push({
          id: raw,
          label: titleCase(raw),
          image: match ? match.image : thumbUri ? { uri: thumbUri } : null,
          bg: match ? match.bg : '#f7f6f2',
        });
      }
    }
    return result;
  }, [all, catalogOptions?.category]);

  // All standard materials + server catalog options + any extra product materials, deduplicated
  const allMaterials = useMemo(() => {
    const seen = new Set();
    const result = [];
    for (const opt of catalogOptions?.material || []) {
      const k = String(opt.id || '').trim().toLowerCase();
      if (k && !seen.has(k)) {
        seen.add(k);
        result.push({ id: opt.id, label: opt.label || titleCase(opt.id) });
      }
    }
    for (const p of all) {
      const raw = String(p.material || '').trim();
      const k = raw.toLowerCase();
      if (raw && !seen.has(k)) {
        seen.add(k);
        result.push({ id: raw, label: titleCase(raw) });
      }
    }
    return result;
  }, [all, catalogOptions?.material]);

  const allBrands = useMemo(() => {
    const seen = new Set();
    const result = [];
    for (const opt of catalogOptions?.brand || []) {
      const k = String(opt.id || '').trim().toLowerCase();
      if (k && !seen.has(k)) {
        seen.add(k);
        result.push({ id: opt.id, label: opt.label || titleCase(opt.id) });
      }
    }
    for (const p of all) {
      const raw = String(p.brand || '').trim();
      const k = raw.toLowerCase();
      if (raw && !seen.has(k)) {
        seen.add(k);
        result.push({ id: raw, label: titleCase(raw) });
      }
    }
    return result;
  }, [all, catalogOptions?.brand]);
  const extraFilterCount = [filters.category, filters.brand, filters.material].filter(Boolean).length;

  const renderItem = useCallback(
    ({ item }) => <ProductCard product={item} navigation={navigation} compact />,
    [navigation]
  );

  const listHeader = (
    <View style={{ paddingBottom: 6 }}>
      <View style={s.zeptoSearch}>
        <Ionicons name="search-outline" size={16} color="#64748b" />
        <TextInput
          accessibilityLabel="Search products"
          style={s.searchInput}
          value={filters.search}
          onChangeText={value => set('search', value)}
          placeholder="Search items…"
          placeholderTextColor="#94a3b8"
        />
        {!!filters.search && (
          <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" onPress={() => set('search', '')}>
            <Ionicons name="close-circle" size={16} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>

      <View style={s.toolbar}>
        <TouchableOpacity activeOpacity={0.75} accessibilityRole="button"
          style={[s.toolBtn, showFilters && s.toolBtnActive]}
          onPress={() => setShowFilters(!showFilters)}>
          <Ionicons name="options-outline" size={14} color={showFilters ? '#fff' : colors.dark} />
          <Text style={[s.toolBtnTxt, showFilters && { color: '#fff' }]}>
            Sort &amp; Filter{extraFilterCount > 0 ? ` (${extraFilterCount})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {extraFilterCount > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
          {filters.category ? <Chip label={`${titleCase(filters.category)} ×`} active onPress={() => set('category', '')} /> : null}
          {filters.material ? <Chip label={`${titleCase(filters.material)} ×`} active onPress={() => set('material', '')} /> : null}
          {filters.brand ? <Chip label={`${titleCase(filters.brand)} ×`} active onPress={() => set('brand', '')} /> : null}
        </ScrollView>
      )}

      {showFilters && (
        <Card style={{ padding: 12 }}>
          <Text style={s.filterTitle}>SORT BY</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
            {[
              ['price-lowtohigh', 'Price: Low → High'],
              ['price-hightolow', 'Price: High → Low'],
              ['title-atoz', 'Name: A → Z'],
              ['title-ztoa', 'Name: Z → A'],
            ].map(([key, title]) => (
              <Chip key={key} label={title} active={filters.sort === key} onPress={() => set('sort', key)} />
            ))}
          </ScrollView>

          <View style={{ marginBottom: 10 }}>
            <Text style={s.filterTitle}>CATEGORY</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Chip label="All" active={!filters.category} onPress={() => set('category', '')} />
              {allCategories.map(cat => (
                <Chip
                  key={cat.id}
                  label={cat.label}
                  active={filters.category.toLowerCase() === cat.id.toLowerCase()}
                  onPress={() => set('category', cat.id)}
                />
              ))}
            </ScrollView>
          </View>

          <View style={{ marginBottom: 10 }}>
            <Text style={s.filterTitle}>MATERIAL</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Chip label="All" active={!filters.material} onPress={() => set('material', '')} />
              {allMaterials.map(mat => (
                <Chip
                  key={mat.id}
                  label={mat.label}
                  active={filters.material.toLowerCase() === mat.id.toLowerCase()}
                  onPress={() => set('material', mat.id)}
                />
              ))}
            </ScrollView>
          </View>

          {allBrands.length > 0 && (
            <View style={{ marginBottom: 10 }}>
              <Text style={s.filterTitle}>BRAND</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <Chip label="All" active={!filters.brand} onPress={() => set('brand', '')} />
                {allBrands.map(brand => (
                  <Chip
                    key={brand.id}
                    label={brand.label}
                    active={filters.brand.toLowerCase() === brand.id.toLowerCase()}
                    onPress={() => set('brand', brand.id)}
                  />
                ))}
              </ScrollView>
            </View>
          )}

          <Button
            secondary
            compact
            title="Clear filters"
            onPress={() => setFilters({ search: '', category: '', brand: '', material: '', sort: 'price-lowtohigh' })}
          />
        </Card>
      )}

      <RemoteStatus resource={catalog} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={s.zeptoSplit}>
        {/* Left Zepto-style vertical category sidebar (All + every category) */}
        <ScrollView style={[s.zeptoRail, { width: railWidth }]} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 90 }}>
          <TouchableOpacity
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Category All"
            onPress={() => set('category', '')}
            style={[s.railItem, !filters.category && s.railItemActive]}
          >
            {!filters.category && <View style={s.railIndicator} />}
            <View style={[s.railImgBox, !filters.category && s.railImgBoxActive]}>
              <Ionicons name="apps" size={22} color={!filters.category ? colors.green : '#64748b'} />
            </View>
            <Text style={[s.railLabel, !filters.category && s.railLabelActive]} numberOfLines={2}>All</Text>
          </TouchableOpacity>

          {allCategories.map(cat => {
            const active = filters.category.toLowerCase() === cat.id.toLowerCase();
            return (
              <TouchableOpacity
                key={`${cat.id}-${cat.label}`}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={`Category ${cat.label}`}
                onPress={() => set('category', cat.id)}
                style={[s.railItem, active && s.railItemActive]}
              >
                {active && <View style={s.railIndicator} />}
                <View style={[s.railImgBox, { backgroundColor: cat.bg }, active && s.railImgBoxActive]}>
                  {cat.image ? (
                    <Image source={cat.image} style={s.railImg} resizeMode="contain" />
                  ) : (
                    <Ionicons name="grid-outline" size={20} color={colors.green} />
                  )}
                </View>
                <Text style={[s.railLabel, active && s.railLabelActive]} numberOfLines={2}>{cat.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Right 2-column product grid */}
        <View style={{ flex: 1 }}>
          <FlatList
            data={catalog.loading || catalog.error ? [] : products}
            keyExtractor={item => item._id}
            numColumns={2}
            renderItem={renderItem}
            columnWrapperStyle={s.zeptoRow}
            contentContainerStyle={s.zeptoContent}
            ListHeaderComponent={listHeader}
            ListEmptyComponent={
              !catalog.loading && !catalog.error ? (
                <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
                  <Ionicons name="search-outline" size={32} color="#cbd5e1" />
                  <Heading style={{ marginTop: 8, fontSize: 15 }}>No products found</Heading>
                  <Note style={{ textAlign: 'center' }}>Try another category or clear filters.</Note>
                  <Button secondary compact title="Show All"
                    onPress={() => setFilters({ search: '', category: '', brand: '', material: '', sort: 'price-lowtohigh' })} />
                </Card>
              ) : null
            }
            initialNumToRender={8}
            maxToRenderPerBatch={8}
            windowSize={5}
            removeClippedSubviews={Platform.OS === 'android'}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={catalog.refreshing} onRefresh={() => catalog.load(true)} colors={[colors.green]} />
            }
          />
        </View>
      </View>
      <FloatingCartBar navigation={navigation} />
    </View>
  );
}

// ── PRODUCT DETAILS SCREEN (Instant open from passed product or cache!) ───────
export function ProductDetailsScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const catalog = useCatalog();
  const store = useCart();
  const id = route.params?.productId || route.params?.product?._id;
  const product = route.params?.product || catalog.data?.find(value => value._id === id);
  const liked = store.favorites?.includes(id);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  useEffect(() => {
    setSelectedVariantId(product?.variants?.[0]?.id || '');
  }, [id]);

  const topBar = (
    <View style={[s.detailTopBar, { marginTop: Math.max(insets.top + 6, 18) }]}>
      <TouchableOpacity activeOpacity={0.75} accessibilityRole="button" accessibilityLabel="Go back"
        onPress={() => navigation.goBack()} style={s.circleBtn}>
        <Ionicons name="arrow-back" size={20} color={colors.dark} />
      </TouchableOpacity>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {product && (
          <TouchableOpacity activeOpacity={0.75} accessibilityRole="button"
            accessibilityLabel={liked ? 'Remove from favorites' : 'Save to favorites'}
            disabled={store.busy} onPress={() => store.toggleFavorite(id).catch(() => {})} style={s.circleBtn}>
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={20} color={liked ? '#e11d48' : colors.dark} />
          </TouchableOpacity>
        )}
        <TouchableOpacity activeOpacity={0.75} accessibilityRole="button" accessibilityLabel="Go to cart"
          onPress={() => navigation.navigate('Tabs', { screen: 'Cart' })} style={s.circleBtn}>
          <Ionicons name="cart-outline" size={20} color={colors.dark} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (!product && (catalog.loading || catalog.error)) {
    return <Page>{topBar}<RemoteStatus resource={catalog} /></Page>;
  }
  if (!product) {
    return (
      <Page>
        {topBar}
        <Card>
          <Heading>Product unavailable</Heading>
          <Button title="Browse products" onPress={() => navigation.navigate('ProductList')} />
        </Card>
      </Page>
    );
  }

  const selectedVariant = product.variants?.find(variant => variant.id === selectedVariantId) || product.variants?.[0];
  const selectedProduct = selectedVariant ? {
    ...product,
    selectedVariant,
    price: selectedVariant.price ?? product.price,
    salePrice: selectedVariant.salePrice ?? product.salePrice,
    totalStock: selectedVariant.stock,
  } : product;
  const item = store.cartItems.find(value =>
    value._id === id && (value.variantId || '') === (selectedVariant?.id || '')
  );
  const qty = item?.quantity || 1;
  const currentPricing = pricing(selectedProduct, qty);
  const isOut = !(selectedProduct.totalStock > 0);

  return (
    <Page noPadding>
      <View style={{ paddingHorizontal: 14 }}>
        {topBar}
        <View style={s.detailHero}>
          {selectedVariant?.image || getProductImage(product, 800) ? (
            <Image source={{ uri: selectedVariant?.image || getProductImage(product, 800) }} style={s.detailImg} resizeMode="contain" />
          ) : (
            <Ionicons name="cube-outline" size={56} color="#94a3b8" />
          )}
        </View>

        <Card>
          <View style={s.tagRow}>
            {!!product.brand && <View style={s.pill}><Text style={s.pillTxt}>{titleCase(product.brand)}</Text></View>}
            {!!product.category && <View style={s.pill}><Text style={s.pillTxt}>{titleCase(product.category)}</Text></View>}
            {!!product.material && <View style={s.pill}><Text style={s.pillTxt}>{titleCase(product.material)}</Text></View>}
          </View>
          <Text style={s.detailTitle}>{product.title}</Text>
          {!!product.variants?.length && (
            <View style={{ marginBottom: 14 }}>
              <Text style={{ marginBottom: 8, color: colors.muted, fontSize: 12, fontWeight: '700' }}>
                Option: {selectedVariant?.label}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {product.variants.map(variant => {
                  const selected = variant.id === selectedVariant?.id;
                  return (
                    <TouchableOpacity
                      key={variant.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => setSelectedVariantId(variant.id)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 7,
                        borderRadius: 18,
                        borderWidth: 1,
                        borderColor: selected ? colors.green : '#e2e8f0',
                        backgroundColor: selected ? '#ecfdf5' : '#fff',
                        paddingHorizontal: 12,
                        paddingVertical: 9,
                      }}
                    >
                      {variant.color ? (
                        <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: variant.color, borderWidth: 1, borderColor: '#cbd5e1' }} />
                      ) : null}
                      <Text style={{ color: selected ? colors.green : colors.dark, fontWeight: '700', fontSize: 12 }}>
                        {variant.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
          <View style={s.detailPriceRow}>
            <Text style={s.detailPrice}>{money(currentPricing.price)}</Text>
            <Text style={s.detailUnit}> / {product.unitLabel || 'unit'}</Text>
            {!!currentPricing.label && (
              <View style={s.tierBadge}><Text style={s.tierBadgeTxt}>{currentPricing.label}</Text></View>
            )}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 }}>
            <Ionicons name={isOut ? 'close-circle' : 'checkmark-circle'} size={15} color={isOut ? colors.red : colors.green} />
            <Text style={{ fontSize: 13, fontWeight: '600', color: isOut ? colors.red : colors.green }}>
              {isOut ? 'Currently out of stock' : `${selectedProduct.totalStock} in stock`}
            </Text>
          </View>

          {item ? (
            <Quantity item={item} />
          ) : (
            <Button
              title={isOut ? 'Out of stock' : 'Add to Cart'}
              icon="cart-outline"
              disabled={store.busy || isOut || currentPricing.price === null}
              onPress={() => store.addToCart(selectedProduct).catch(() => {})}
            />
          )}
        </Card>

        {!!product.quantityPricing?.length && (
          <Card>
            <Heading>Bulk &amp; Quantity Pricing</Heading>
            {product.quantityPricing.map((tier, index) => {
              const active = qty >= tier.minQuantity && (tier.maxQuantity == null || qty <= tier.maxQuantity);
              return (
                <View key={index} style={[s.tierRow, active && s.tierRowActive]}>
                  <View>
                    <Text style={[s.tierName, active && { color: colors.green }]}>{tier.label}</Text>
                    <Text style={s.tierRange}>{tier.minQuantity}–{tier.maxQuantity ?? 'and above'} {product.unitLabel || 'units'}</Text>
                  </View>
                  <Text style={[s.tierPrice, active && { color: colors.green }]}>{money(tier.unitPrice)} / {product.unitLabel || 'unit'}</Text>
                </View>
              );
            })}
          </Card>
        )}

        {!!product.description && (
          <Card>
            <Heading>About this product</Heading>
            <Note>{product.description}</Note>
          </Card>
        )}
      </View>

      <AppFooter navigation={navigation} />
    </Page>
  );
}

// ── CART SCREEN (Zepto-style unified Cart → Delivery Address → Payment) ──────
export function CartScreen({ navigation, route }) {
  const store = useCart();
  const addresses = useRemote(store.user?.id ? `/shop/address/get/${store.user.id}` : null, true);
  const [addressId, setAddressId] = useState('');
  const [fulfillmentMethod, setFulfillmentMethod] = useState('delivery');
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [payState, setPayState] = useState(null);
  const submitted = useRef(false);
  const selectedAddress = (addresses.data || []).find(address => address._id === addressId);
  const selectedPin = selectedAddress?.pincode || '';
  const delivery = useDeliveryCheck(selectedPin, selectedAddress?.city || '');

  useEffect(() => {
    if (route?.params?.selectedAddressId) {
      setAddressId(route.params.selectedAddressId);
      navigation.setParams?.({ selectedAddressId: undefined });
    }
  }, [route?.params?.selectedAddressId, navigation]);

  useEffect(() => {
    if (!addressId && Array.isArray(addresses.data) && addresses.data.length > 0) {
      setAddressId(addresses.data[0]._id);
    }
  }, [addresses.data, addressId]);

  async function verifyPaytmStatus(orderId) {
    setPayState(cur => cur ? { ...cur, status: 'checking', message: 'Verifying payment with Paytm…' } : cur);
    try {
      const result = await api(`/shop/order/paytm/${orderId}/status`, { method: 'POST', body: {} });
      const status = result.status || 'pending';
      const msg = status === 'paid'
        ? fulfillmentMethod === 'pickup'
          ? 'Payment received! Your pickup details are available below.'
          : 'Payment received! Porter delivery charges are separate.'
        : status === 'failed'
          ? 'Paytm reported that the payment failed. You can retry on this same order.'
          : status === 'review'
            ? 'Payment needs review. Contact support before paying again.'
            : 'Payment is still pending with Paytm. Check status again before retrying.';
      setPayState(cur => cur ? { ...cur, status, message: msg } : cur);
    } catch (failure) {
      setPayState(cur => cur ? { ...cur, status: 'unavailable', message: failure.message } : cur);
    }
  }

  async function launchPaytm(orderId, subtotal, retry = false) {
    setPayState({ orderId, subtotal, status: 'opening', message: 'Opening Paytm…' });
    try {
      const session = await api(`/shop/order/paytm/${orderId}/start`, {
        method: 'POST',
        body: { mode: PAYTM_MODE, retry },
      });
      if (session.mode !== PAYTM_MODE || session.paymentFlow !== 'product_first' ||
          session.amount !== Number(subtotal).toFixed(2)) {
        throw new Error('Payment configuration or amount changed. Check Your Orders or contact support.');
      }
      try {
        await startNativePaytmPayment(session);
      } catch {
        // Always verify authoritative payment status with our backend after SDK returns.
      }
      await verifyPaytmStatus(orderId);
    } catch (failure) {
      setPayState({
        orderId,
        subtotal,
        status: 'unavailable',
        message: failure.message || 'Could not open Paytm. Check Your Orders before retrying.',
      });
    }
  }

  async function placeOrder() {
    if (submitted.current) return;
    if (fulfillmentMethod === 'delivery' && !delivery.ready) {
      Alert.alert('Delivery unavailable', 'Check the selected address or contact us for further assistance.');
      return;
    }
    submitted.current = true;
    setBusy(true);
    let created = false;
    try {
      if (store.error) throw new Error('Resolve your cart sync error before checkout.');
      const subtotal = cartTotal(store.cartItems);
      const result = await api('/shop/order/paytm/request', {
        method: 'POST',
        body: {
          ...(fulfillmentMethod === 'delivery' ? { addressId } : {}),
          termsAccepted: terms,
          mode: PAYTM_MODE,
          paymentFlow: 'product_first',
          fulfillmentMethod,
        },
      });
      created = true;
      if (!result.orderId) throw new Error('Order confirmation was incomplete. Check Your Orders.');
      store.refresh().catch(() => {});
      await launchPaytm(result.orderId, result.subtotal ?? subtotal, false);
    } catch (failure) {
      Alert.alert(
        'Check Your Orders before retrying',
        `${failure.message}\n${created ? 'The order was accepted; do not submit it again.' : 'If the connection was interrupted, an order may already exist.'}`
      );
    } finally {
      setBusy(false);
      submitted.current = false;
    }
  }

  let total;
  let priceError;
  try { total = cartTotal(store.cartItems); } catch (failure) { priceError = failure.message; }
  const savedAmount = computeCartSavings(store.cartItems);
  if (!store.ready) return <Loading />;

  if (payState) {
    const isPaid = payState.status === 'paid';
    const isFailed = payState.status === 'failed';
    const isBusyPay = payState.status === 'opening' || payState.status === 'checking';
    return (
      <Page>
        <Card style={{ alignItems: 'center', paddingVertical: 26 }}>
          <View style={[s.emptyIcon, { backgroundColor: isPaid ? '#dcfce7' : isFailed ? '#fee2e2' : '#fef3c7' }]}>
            <Ionicons
              name={isPaid ? 'checkmark-circle' : isFailed ? 'close-circle' : 'time-outline'}
              size={40}
              color={isPaid ? colors.green : isFailed ? colors.red : colors.amber}
            />
          </View>
          <Heading style={{ marginTop: 12 }}>
            {isPaid ? 'Thank you for your order' : isFailed ? 'Payment Failed' : isBusyPay ? 'Processing Payment…' : 'Payment Pending'}
          </Heading>
          <Note style={{ textAlign: 'center' }}>{payState.message}</Note>
          <Text style={{ fontSize: 16, fontWeight: '800', color: colors.dark, marginVertical: 8 }}>
            Order #{String(payState.orderId).slice(-8).toUpperCase()} · {money(payState.subtotal)}
          </Text>
          {isFailed && (
            <Button title="Retry Paytm payment" icon="refresh-outline" disabled={isBusyPay}
              onPress={() => launchPaytm(payState.orderId, payState.subtotal, true)} />
          )}
          {!isPaid && !isFailed && (
            <Button secondary title="Check payment status" icon="sync-outline" disabled={isBusyPay}
              onPress={() => verifyPaytmStatus(payState.orderId)} />
          )}
          <Button
            title={isPaid ? 'Go to Your Orders now' : 'View Order Details'}
            onPress={() => {
              const target = isPaid ? 'MyOrders' : 'OrderDetails';
              const oid = payState.orderId;
              setPayState(null);
              navigation.navigate(target, { orderId: oid });
            }}
          />
        </Card>
      </Page>
    );
  }

  const canSubmit = !busy && !store.busy && terms && !!store.cartItems.length && total != null &&
    !priceError && !store.error && (fulfillmentMethod === 'pickup' || (!!addressId && delivery.ready));

  return (
    <Page>
      <View style={s.bannerHeader}>
        <View style={{ flex: 1 }}>
          <Text style={s.bannerKicker}>CART · ADDRESS · PAYMENT</Text>
          <Text style={s.bannerTitle}>Your Cart</Text>
          <Text style={s.bannerSub}>
            {store.cartItems.length ? `${store.cartItems.length} product(s) · Review, choose address & pay` : 'Add disposables to get started'}
          </Text>
        </View>
        <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Refresh cart"
          disabled={store.busy} onPress={() => store.refresh().catch(() => {})} style={s.refreshCircle}>
          <Ionicons name="refresh-outline" size={19} color={colors.dark} />
        </TouchableOpacity>
      </View>

      {savedAmount > 0 && (
        <View style={s.savingsBanner}>
          <Ionicons name="sparkles" size={18} color="#15803d" />
          <Text style={s.savingsTxt}>Yay! You saved {money(savedAmount)} in this order</Text>
        </View>
      )}

      {!!store.error && (
        <Card style={{ borderColor: '#fca5a5', backgroundColor: '#fef2f2' }}>
          <Text style={{ color: colors.red, fontWeight: '700', marginBottom: 4 }}>Cart sync notice</Text>
          <Note style={{ color: '#991b1b' }}>{store.error}</Note>
          {store.mergeRecovery && (
            <Button
              secondary
              compact
              title="Remove unavailable guest cart items"
              disabled={store.busy}
              onPress={() => Alert.alert(
                'Remove guest cart?',
                'This removes the device-local guest cart. Your account cart remains unchanged.',
                [
                  { text: 'Keep', style: 'cancel' },
                  { text: 'Remove guest cart', style: 'destructive', onPress: () => store.discardUnavailableGuestCart().catch(() => {}) },
                ]
              )}
            />
          )}
        </Card>
      )}

      {!store.cartItems.length && (
        <Card style={{ alignItems: 'center', paddingVertical: 32 }}>
          <View style={s.emptyIcon}><Ionicons name="cart-outline" size={34} color={colors.green} /></View>
          <Heading style={{ marginTop: 12 }}>Your cart is empty</Heading>
          <Note style={{ textAlign: 'center', marginBottom: 14 }}>Browse our eco-friendly and wholesale disposables to start your order.</Note>
          <Button title="Browse products" icon="storefront-outline" onPress={() => navigation.navigate('ProductList')} />
        </Card>
      )}

      {store.cartItems.map(item => {
        const unit = itemPrice(item);
        const tier = item.pricingTier || pricing(item, item.quantity).label;
        return (
          <Card key={`${item._id}-${item.variantId || 'default'}`} style={{ padding: 12 }}>
            <View style={s.cartRow}>
              <View style={s.cartImgBox}>
                {getProductImage(item, 200) ? (
                  <Image source={{ uri: getProductImage(item, 200) }} style={s.cartImg} resizeMode="contain" />
                ) : (
                  <Ionicons name="cube-outline" size={24} color={colors.green} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <Text style={s.cartTitle} numberOfLines={2}>{item.title}</Text>
                  {item.variantLabel ? <Text style={{ marginTop: 2, color: colors.green, fontSize: 11, fontWeight: '700' }}>Option: {item.variantLabel}</Text> : null}
                  <TouchableOpacity activeOpacity={0.65} accessibilityRole="button" accessibilityLabel={`Remove ${item.title}`}
                    disabled={store.busy} onPress={() => store.removeFromCart(item._id, item.variantId || '').catch(() => {})} style={{ padding: 4 }}>
                    <Ionicons name="trash-outline" size={18} color="#94a3b8" />
                  </TouchableOpacity>
                </View>
                <Text style={s.cartUnitPrice}>
                  {money(unit)} / {item.unitLabel || 'unit'}{tier ? ` · ${tier}` : ''}
                </Text>
                <View style={s.cartBottomRow}>
                  <View style={{ width: 118 }}><Quantity item={item} compact /></View>
                  <Text style={s.cartLineTotal}>{unit != null ? money(unit * item.quantity) : '—'}</Text>
                </View>
              </View>
            </View>
          </Card>
        );
      })}

      {/* Integrated Zepto-style Address + Payment right inside Cart! */}
      {!!store.cartItems.length && (
        store.user ? (
          <>
            <SectionHeader label="Step 1" title="Fulfillment Method" />
            <View style={s.fulfillmentGrid}>
              <TouchableOpacity
                activeOpacity={0.75}
                accessibilityRole="radio"
                accessibilityLabel="Home delivery"
                accessibilityState={{ selected: fulfillmentMethod === 'delivery' }}
                onPress={() => setFulfillmentMethod('delivery')}
                style={[s.fulfillmentCard, fulfillmentMethod === 'delivery' && s.fulfillmentCardActive]}
              >
                <Ionicons name="bicycle-outline" size={22} color={colors.green} />
                <Text style={s.fulfillmentTitle}>Home delivery</Text>
                <Text style={s.fulfillmentSub}>Porter charges separately</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.75}
                accessibilityRole="radio"
                accessibilityLabel="Store pickup"
                accessibilityState={{ selected: fulfillmentMethod === 'pickup' }}
                onPress={() => setFulfillmentMethod('pickup')}
                style={[s.fulfillmentCard, fulfillmentMethod === 'pickup' && s.fulfillmentCardActive]}
              >
                <Ionicons name="storefront-outline" size={22} color={colors.green} />
                <Text style={s.fulfillmentTitle}>Store pickup</Text>
                <Text style={s.fulfillmentSub}>Free pickup from Afzal Gunj</Text>
              </TouchableOpacity>
            </View>

            {fulfillmentMethod === 'delivery' ? (
              <>
                <SectionHeader
                  label="Delivery"
                  title="Delivery Address"
                  actionText="+ Add Address"
                  onPress={() => navigation.navigate('SavedAddresses', { returnTo: 'Cart' })}
                />
                <RemoteStatus resource={addresses} />
                {(addresses.data || []).map(address => {
                  const selected = addressId === address._id;
                  return (
                    <TouchableOpacity
                      key={address._id}
                      activeOpacity={0.75}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => setAddressId(address._id)}
                      style={[s.radioCard, selected && s.radioCardActive]}
                    >
                      <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={20} color={selected ? colors.green : '#94a3b8'} />
                      <View style={{ flex: 1 }}>
                        <Text style={s.addrLine}>{address.address}</Text>
                        <Text style={s.radioSub}>{address.city} — {address.pincode} · {address.phone}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
                {selectedAddress &&
                  Number.isFinite(Number(selectedAddress.latitude)) &&
                  Number.isFinite(Number(selectedAddress.longitude)) && (
                    <Card>
                      <NativeLocationMap
                        latitude={selectedAddress.latitude}
                        longitude={selectedAddress.longitude}
                        compact
                      />
                      <Button
                        secondary
                        compact
                        title="Open delivery directions"
                        icon="map-outline"
                        onPress={() => openDirections(selectedAddress).catch(report)}
                      />
                    </Card>
                  )}
                <DeliveryStatus pin={selectedPin} delivery={delivery} />
                {!addresses.loading && !(addresses.data || []).length && (
                  <Card>
                    <Note>Add a delivery address to place your order.</Note>
                    <Button secondary compact title="Add Address" icon="add-circle-outline"
                      onPress={() => navigation.navigate('SavedAddresses', { returnTo: 'Cart' })} />
                  </Card>
                )}
              </>
            ) : (
              <Card>
                <Text style={s.filterTitle}>PICKUP LOCATION</Text>
                <Text style={s.addrLine}>Apna Disposables</Text>
                <Note>Bhadra Cottage Industries</Note>
                <Note>{STORE_ADDRESS}</Note>
                <StorePickupMap />
                <Button
                  secondary
                  compact
                  title="Open in Maps"
                  icon="map-outline"
                  onPress={() => openStoreDirections().catch(report)}
                />
              </Card>
            )}

            <SectionHeader label="Step 2" title="Payment Method" />
            <View style={[s.radioCard, s.radioCardActive]}>
              <Ionicons name="radio-button-on" size={20} color={colors.green} />
              <View style={{ flex: 1 }}>
                <Text style={s.addrLine}>Pay online with Paytm</Text>
                <Text style={s.radioSub}>UPI, cards and NetBanking are accepted. Cash on delivery is unavailable.</Text>
                <Text style={[s.radioSub, { color: colors.green, fontWeight: '700' }]}>UPI ID and app payments are supported. If no collect notification arrives, choose your UPI app instead.</Text>
              </View>
            </View>

            <Card style={{ marginTop: 6 }}>
              <Text style={s.filterTitle}>BILL SUMMARY</Text>
              <View style={s.summaryRow}>
                <Text style={s.summaryLbl}>Product subtotal</Text>
                <Text style={s.summaryTotal}>{money(total)}</Text>
              </View>
              {savedAmount > 0 && (
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#15803d', marginTop: 4 }}>
                  Total savings: {money(savedAmount)}
                </Text>
              )}
              <Note style={{ marginTop: 6 }}>
                {priceError || (fulfillmentMethod === 'pickup'
                  ? 'No minimum order value. Collect the paid order from our Afzal Gunj store.'
                  : 'No minimum order value. Listed pack sizes apply; Porter delivery charges are separate.')}
              </Note>

              <TouchableOpacity activeOpacity={0.7} accessibilityRole="checkbox" accessibilityState={{ checked: terms }}
                onPress={() => setTerms(!terms)} style={[s.termsRow, { marginTop: 6 }]}>
                <Ionicons name={terms ? 'checkbox' : 'square-outline'} size={21} color={terms ? colors.green : '#64748b'} />
                <Text style={s.termsTxt}>I accept the Terms &amp; Conditions and Refund Policy.</Text>
              </TouchableOpacity>
              <View style={[s.policyRow, { justifyContent: 'flex-start', marginBottom: 12 }]}>
                <TouchableOpacity activeOpacity={0.7} onPress={() => Linking.openURL(`${STOREFRONT}/shop/policies/terms`).catch(report)}>
                  <Text style={s.policyLink}>Read Terms</Text>
                </TouchableOpacity>
                <Text style={{ color: '#cbd5e1' }}>·</Text>
                <TouchableOpacity activeOpacity={0.7} onPress={() => Linking.openURL(`${STOREFRONT}/shop/policies/refund`).catch(report)}>
                  <Text style={s.policyLink}>Read Refund Policy</Text>
                </TouchableOpacity>
              </View>

              <Button
                title={busy ? 'Submitting…' : `Pay ${money(total)} with Paytm`}
                icon="card-outline"
                disabled={!canSubmit}
                onPress={placeOrder}
              />
            </Card>
          </>
        ) : (
          <Card>
            <Text style={s.filterTitle}>ORDER SUMMARY</Text>
            <View style={s.summaryRow}>
              <Text style={s.summaryLbl}>Product subtotal</Text>
              <Text style={s.summaryTotal}>{money(total)}</Text>
            </View>
            <Note style={{ marginTop: 6 }}>{priceError || 'Sign in to choose delivery or store pickup and pay online.'}</Note>
            <Button
              title="Sign in to checkout"
              icon="log-in-outline"
              disabled={store.busy || !!store.error || !!priceError}
              onPress={() => navigation.navigate('Tabs', { screen: 'Profile', params: { returnTo: 'Cart' } })}
            />
          </Card>
        )
      )}
    </Page>
  );
}

// ── PROFILE SCREEN ────────────────────────────────────────────────────────────
export function ProfileScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const store = useCart();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);
  const returnTo = route?.params?.returnTo;

  useEffect(() => {
    if (store.user && returnTo) {
      navigation.setParams?.({ returnTo: undefined });
      if (returnTo === 'Cart') {
        navigation.navigate('Tabs', { screen: 'Cart' });
      } else {
        navigation.navigate(returnTo);
      }
    }
  }, [store.user, returnTo, navigation]);

  if (!store.ready) return <Loading />;

  const initials = store.user?.userName
    ? store.user.userName.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '';

  return (
    <Page noPadding>
      <View style={[s.profileHero, { paddingTop: Math.max(insets.top + 12, TOP_INSET + 6) }]}>
        <View style={s.profileAvatar}>
          {store.user ? (
            <Text style={s.profileAvatarTxt}>{initials || 'U'}</Text>
          ) : (
            <Ionicons name="person-outline" size={28} color={colors.dark} />
          )}
        </View>
        <Text style={s.profileName}>{store.user ? store.user.userName : 'Welcome to Apna Disposables'}</Text>
        <Text style={s.profileEmail}>
          {store.user ? store.user.email : 'Sign in to sync your cart, addresses & orders with the website'}
        </Text>
        {store.user && (
          <TouchableOpacity activeOpacity={0.75} style={s.editProfilePill}
            onPress={() => setEditingProfile(cur => !cur)}>
            <Ionicons name="create-outline" size={13} color={colors.mint} />
            <Text style={s.editProfilePillTxt}>{editingProfile ? 'Close Profile Info' : 'Edit Profile'}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ paddingHorizontal: 14, marginTop: -14 }}>
        {store.user ? (
          <>
            {editingProfile && (
              <Card>
                <Heading>Account Profile</Heading>
                <Field label="Name" value={store.user.userName || ''} editable={false} />
                <Field label="Email" value={store.user.email || ''} editable={false} />
                <Note>
                  Your account name and email are synced with your website account. To update your delivery phone or address, use Saved Addresses.
                </Note>
                <Button secondary compact title="Add Address" icon="location-outline"
                  onPress={() => navigation.navigate('SavedAddresses')} />
              </Card>
            )}

            <Card style={{ paddingVertical: 6 }}>
              <Text style={[s.filterTitle, { marginTop: 8 }]}>ACCOUNT &amp; ORDERS</Text>
              {[
                { icon: 'bag-handle-outline', title: 'Your Orders', sub: 'Track orders, pay or cancel', screen: 'MyOrders' },
                { icon: 'notifications-outline', title: 'Notifications', sub: 'Order updates & store messages', screen: 'Notifications' },
                { icon: 'location-outline', title: 'Saved Addresses', sub: 'Manage Hyderabad delivery addresses', screen: 'SavedAddresses' },
                { icon: 'heart-outline', title: 'Favorites', sub: 'Your saved products', screen: 'Wishlist' },
              ].map((row, idx, arr) => (
                <TouchableOpacity
                  key={row.screen}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  onPress={() => navigation.navigate(row.screen)}
                  style={[s.menuRow, idx < arr.length - 1 && s.menuRowBorder]}
                >
                  <View style={s.menuIcon}><Ionicons name={row.icon} size={19} color={colors.green} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.menuTitle}>{row.title}</Text>
                    <Text style={s.menuSub}>{row.sub}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
                </TouchableOpacity>
              ))}
            </Card>

            <Card style={{ paddingVertical: 6 }}>
              <Text style={[s.filterTitle, { marginTop: 8 }]}>GENERAL INFO</Text>
              {[
                { icon: 'information-circle-outline', title: 'About Apna Disposables', sub: 'Who we are & store details', action: () => navigation.navigate('About') },
                { icon: 'call-outline', title: 'Call Support', sub: '+91 76010 63154', action: () => Linking.openURL('tel:+917601063154').catch(report) },
                { icon: 'logo-whatsapp', title: 'WhatsApp Support', sub: 'Chat with our team', action: () => Linking.openURL('https://wa.me/917601063154').catch(report) },
                { icon: 'document-text-outline', title: 'Terms & Conditions', sub: 'Read store terms', action: () => Linking.openURL(`${STOREFRONT}/shop/policies/terms`).catch(report) },
                { icon: 'shield-outline', title: 'Refund Policy', sub: 'Read cancellation & refund policy', action: () => Linking.openURL(`${STOREFRONT}/shop/policies/refund`).catch(report) },
              ].map((row, idx, arr) => (
                <TouchableOpacity
                  key={row.title}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  onPress={row.action}
                  style={[s.menuRow, idx < arr.length - 1 && s.menuRowBorder]}
                >
                  <View style={s.menuIcon}><Ionicons name={row.icon} size={19} color={colors.green} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.menuTitle}>{row.title}</Text>
                    <Text style={s.menuSub}>{row.sub}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
                </TouchableOpacity>
              ))}
              <View style={{ paddingTop: 10 }}>
                <Button secondary compact title="Sign out" icon="log-out-outline" disabled={store.busy}
                  onPress={() => store.logout().catch(() => {})} />
              </View>
            </Card>
          </>
        ) : (
          <Card>
            <Heading>Sign in to your account</Heading>
            <GoogleSignInButton onAuthenticated={store.authenticate} />
            <View style={s.dividerRow}>
              <View style={s.dividerLine} /><Text style={s.dividerTxt}>OR WITH EMAIL</Text><View style={s.dividerLine} />
            </View>
            <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address"
              autoCapitalize="none" autoCorrect={false} placeholder="you@example.com" />
            <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Enter password" />
            <Button title="Sign In" disabled={store.busy || !email.trim() || !password}
              onPress={() => store.login(email.trim(), password).catch(() => {})} />
            <Button secondary title="Create new account"
              onPress={() => navigation.navigate('Register', returnTo ? { returnTo } : undefined)} />
          </Card>
        )}

        {!!store.error && (
          <Card style={{ borderColor: '#fca5a5', backgroundColor: '#fef2f2' }}>
            <Note style={{ color: '#991b1b' }}>{store.error}</Note>
            <Button secondary compact title="Retry account sync" disabled={store.busy}
              onPress={() => store.refresh().catch(() => {})} />
          </Card>
        )}
      </View>

      <AppFooter navigation={navigation} />
    </Page>
  );
}

// ── REGISTER SCREEN ───────────────────────────────────────────────────────────
export function RegisterScreen({ navigation, route }) {
  const [form, setForm] = useState({ userName: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const returnTo = route?.params?.returnTo;
  async function register() {
    setBusy(true);
    try {
      await api('/auth/register', { method: 'POST', body: form });
      Alert.alert('Account created', 'Sign in with your email and password.');
      navigation.navigate('Tabs', { screen: 'Profile', params: returnTo ? { returnTo } : undefined });
    } catch (failure) { report(failure); } finally { setBusy(false); }
  }
  return (
    <Page>
      <Card>
        <Heading>Create your account</Heading>
        <Note>Use the same account on both the website and this mobile app.</Note>
        {['userName', 'email', 'password'].map(key => (
          <Field
            key={key}
            label={key === 'userName' ? 'Full Name' : key === 'email' ? 'Email' : 'Password'}
            value={form[key]}
            onChangeText={value => setForm(current => ({ ...current, [key]: value }))}
            secureTextEntry={key === 'password'}
            autoCapitalize={key === 'userName' ? 'words' : 'none'}
            keyboardType={key === 'email' ? 'email-address' : 'default'}
          />
        ))}
        <Button title={busy ? 'Creating…' : 'Create account'}
          disabled={busy || Object.values(form).some(value => !value.trim())} onPress={register} />
      </Card>
    </Page>
  );
}

// ── SAVED ADDRESSES SCREEN ────────────────────────────────────────────────────
const addressFields = ['address', 'city', 'pincode', 'phone', 'notes'];
const emptyAddress = {
  address: '',
  city: 'Hyderabad',
  pincode: '',
  phone: '',
  notes: '',
  latitude: null,
  longitude: null,
};
export function SavedAddressesScreen({ navigation, route }) {
  const { user } = useCart();
  const resource = useRemote(user?.id ? `/shop/address/get/${user.id}` : null, true);
  const [form, setForm] = useState(emptyAddress);
  const [editId, setEditId] = useState(null);
  const [busy, setBusy] = useState(false);
  const returnTo = route?.params?.returnTo;

  async function useCurrentLocation() {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Location permission needed', 'Allow location access to save your exact delivery pin, or save the text address only.');
      return;
    }
    setBusy(true);
    try {
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.BestForNavigation });
      setForm(current => ({
        ...current,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      }));
    } catch (failure) {
      Alert.alert('Could not find location', failure.message || 'Try again near an open window or outside.');
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!/^\d{6}$/.test(form.pincode) || !/^[6-9]\d{9}$/.test(form.phone) || !form.address.trim() || !form.city.trim()) {
      Alert.alert('Check address', 'Enter an address, city, six-digit pincode and valid ten-digit mobile number.');
      return;
    }
    const isAdding = !editId;
    setBusy(true);
    try {
      const response = await api(editId ? `/shop/address/update/${user.id}/${editId}` : '/shop/address/add', {
        method: editId ? 'PUT' : 'POST', body: form,
      });
      setForm(emptyAddress);
      setEditId(null);
      if (isAdding && returnTo && navigation) {
        const selectedAddressId = response?.data?._id;
        if (returnTo === 'Cart') {
          navigation.navigate('Tabs', { screen: 'Cart', params: selectedAddressId ? { selectedAddressId } : undefined });
        } else {
          navigation.navigate(returnTo, selectedAddressId ? { selectedAddressId } : undefined);
        }
        return;
      }
      await resource.load();
    } catch (failure) { report(failure); } finally { setBusy(false); }
  }

  function remove(id) {
    Alert.alert('Delete address?', 'This removes your saved address.', [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try { await api(`/shop/address/delete/${user.id}/${id}`, { method: 'DELETE' }); await resource.load(); }
          catch (failure) { report(failure); } finally { setBusy(false); }
        },
      },
    ]);
  }

  if (!user) return <Page><Card><Heading>Sign in to manage addresses</Heading></Card></Page>;
  return (
    <Page>
      <RemoteStatus resource={resource} />
      {(resource.data || []).map(address => (
        <Card key={address._id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={s.addrLine}>{address.address}</Text>
              <Note>{address.city} — {address.pincode}</Note>
              <Note>Phone: {address.phone}{address.notes ? ` · ${address.notes}` : ''}</Note>
              {Number.isFinite(Number(address.latitude)) && Number.isFinite(Number(address.longitude)) ? (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => openDirections(address).catch(report)}
                  style={{ alignSelf: 'flex-start', marginTop: 4 }}
                >
                  <Text style={{ fontSize: 12, color: colors.green, fontWeight: '700' }}>Exact map pin saved · Open directions</Text>
                </TouchableOpacity>
              ) : null}
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Edit"
                disabled={busy} style={s.iconPill}
                onPress={() => {
                  setForm({
                    ...Object.fromEntries(Object.keys(emptyAddress).map(key => [key, address[key] ?? emptyAddress[key]])),
                  });
                  setEditId(address._id);
                }}>
                <Ionicons name="create-outline" size={17} color={colors.green} />
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Delete"
                disabled={busy} style={s.iconPill} onPress={() => remove(address._id)}>
                <Ionicons name="trash-outline" size={17} color={colors.red} />
              </TouchableOpacity>
            </View>
          </View>
        </Card>
      ))}
      <Card>
        <Heading>{editId ? 'Edit address' : 'Add new address'}</Heading>
        <View style={{ marginBottom: 10 }}>
          <Button
            secondary
            compact
            title={Number.isFinite(Number(form.latitude)) ? 'Exact map pin saved · update from current location' : 'Use current location for exact map pin'}
            icon="location-outline"
            disabled={busy}
            onPress={useCurrentLocation}
          />
          {Number.isFinite(Number(form.latitude)) && Number.isFinite(Number(form.longitude)) && (
            <Note>Pin: {Number(form.latitude).toFixed(6)}, {Number(form.longitude).toFixed(6)}</Note>
          )}
        </View>
        {addressFields.map(key => (
          <Field
            key={key}
            label={key === 'notes' ? 'Landmark / Notes (optional)' : key.charAt(0).toUpperCase() + key.slice(1)}
            value={form[key]}
            onChangeText={value => setForm(current => ({ ...current, [key]: value }))}
            keyboardType={['pincode', 'phone'].includes(key) ? 'number-pad' : 'default'}
          />
        ))}
        <NativeLocationMap
          latitude={form.latitude}
          longitude={form.longitude}
          onChange={(latitude, longitude) => setForm(current => ({ ...current, latitude, longitude }))}
          draggable
          compact
        />
        <Button title={busy ? 'Saving…' : 'Save address'} disabled={busy} onPress={save} />
        {editId && <Button secondary compact title="Cancel editing" onPress={() => { setEditId(null); setForm(emptyAddress); }} />}
      </Card>
    </Page>
  );
}

// ── WISHLIST SCREEN ───────────────────────────────────────────────────────────
export function WishlistScreen({ navigation }) {
  const catalog = useCatalog();
  const { favorites } = useCart();
  const list = (catalog.data || []).filter(product => favorites.includes(product._id));
  const unavailable = favorites.filter(id => !(catalog.data || []).some(product => product._id === id));
  return (
    <Page>
      <View style={s.bannerHeader}>
        <View>
          <Text style={s.bannerKicker}>SAVED ITEMS</Text>
          <Text style={s.bannerTitle}>Your Favorites</Text>
          <Text style={s.bannerSub}>Synced with your website account when signed in.</Text>
        </View>
      </View>
      <RemoteStatus resource={catalog} />
      <View style={ui.grid}>
        {list.map(product => <ProductCard key={product._id} product={product} navigation={navigation} />)}
      </View>
      {!catalog.loading && !catalog.error && unavailable.length > 0 && (
        <Note style={{ marginTop: 10 }}>{unavailable.length} saved product(s) are currently unavailable.</Note>
      )}
      {!favorites.length && (
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
          <Ionicons name="heart-outline" size={34} color={colors.green} />
          <Heading style={{ marginTop: 10 }}>No favorites yet</Heading>
          <Note style={{ textAlign: 'center' }}>Tap the heart icon on any product to save it here.</Note>
        </Card>
      )}
    </Page>
  );
}

// ── CHECKOUT SCREEN (NATIVE IN-APP PAYTM) ─────────────────────────────────────
export function CheckoutScreen({ navigation, route }) {
  const store = useCart();
  const addresses = useRemote(store.user?.id ? `/shop/address/get/${store.user.id}` : null, true);
  const [addressId, setAddressId] = useState('');
  const [fulfillmentMethod, setFulfillmentMethod] = useState('delivery');
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [payState, setPayState] = useState(null);
  const submitted = useRef(false);
  const selectedAddress = (addresses.data || []).find(address => address._id === addressId);
  const selectedPin = selectedAddress?.pincode || '';
  const delivery = useDeliveryCheck(selectedPin, selectedAddress?.city || '');

  useEffect(() => {
    if (route?.params?.selectedAddressId) {
      setAddressId(route.params.selectedAddressId);
      navigation.setParams?.({ selectedAddressId: undefined });
    }
  }, [route?.params?.selectedAddressId, navigation]);

  useEffect(() => {
    if (!addressId && Array.isArray(addresses.data) && addresses.data.length === 1) {
      setAddressId(addresses.data[0]._id);
    }
  }, [addresses.data, addressId]);

  async function verifyPaytmStatus(orderId) {
    setPayState(cur => cur ? { ...cur, status: 'checking', message: 'Verifying payment with Paytm…' } : cur);
    try {
      const result = await api(`/shop/order/paytm/${orderId}/status`, { method: 'POST', body: {} });
      const status = result.status || 'pending';
      const msg = status === 'paid'
        ? fulfillmentMethod === 'pickup'
          ? 'Payment received! Your pickup details are available below.'
          : 'Payment received! Porter delivery charges are separate.'
        : status === 'failed'
          ? 'Paytm reported that the payment failed. You can retry on this same order.'
          : status === 'review'
            ? 'Payment needs review. Contact support before paying again.'
            : 'Payment is still pending with Paytm. Check status again before retrying.';
      setPayState(cur => cur ? { ...cur, status, message: msg } : cur);
    } catch (failure) {
      setPayState(cur => cur ? { ...cur, status: 'unavailable', message: failure.message } : cur);
    }
  }

  async function launchPaytm(orderId, subtotal, retry = false) {
    setPayState({ orderId, subtotal, status: 'opening', message: 'Opening Paytm…' });
    try {
      const session = await api(`/shop/order/paytm/${orderId}/start`, {
        method: 'POST',
        body: { mode: PAYTM_MODE, retry },
      });
      if (session.mode !== PAYTM_MODE || session.paymentFlow !== 'product_first' ||
          session.amount !== Number(subtotal).toFixed(2)) {
        throw new Error('Payment configuration or amount changed. Check My Orders or contact support.');
      }
      try {
        await startNativePaytmPayment(session);
      } catch {
        // Always verify authoritative payment status with our backend after SDK returns.
      }
      await verifyPaytmStatus(orderId);
    } catch (failure) {
      setPayState({
        orderId,
        subtotal,
        status: 'unavailable',
        message: failure.message || 'Could not open Paytm. Check My Orders before retrying.',
      });
    }
  }

  async function placeOrder() {
    if (submitted.current) return;
    if (fulfillmentMethod === 'delivery' && !delivery.ready) {
      Alert.alert('Delivery unavailable', 'Check the selected address or contact us for further assistance.');
      return;
    }
    submitted.current = true;
    setBusy(true);
    let created = false;
    try {
      if (store.error) throw new Error('Resolve your cart sync error before checkout.');
      const subtotal = cartTotal(store.cartItems);
      const result = await api('/shop/order/paytm/request', {
        method: 'POST',
        body: {
          ...(fulfillmentMethod === 'delivery' ? { addressId } : {}),
          termsAccepted: terms,
          mode: PAYTM_MODE,
          paymentFlow: 'product_first',
          fulfillmentMethod,
        },
      });
      created = true;
      if (!result.orderId) throw new Error('Order confirmation was incomplete. Check My Orders.');
      store.refresh().catch(() => {});
      await launchPaytm(result.orderId, result.subtotal ?? subtotal, false);
    } catch (failure) {
      Alert.alert(
        'Check My Orders before retrying',
        `${failure.message}\n${created ? 'The order was accepted; do not submit it again.' : 'If the connection was interrupted, an order may already exist.'}`
      );
    } finally {
      setBusy(false);
      submitted.current = false;
    }
  }

  if (!store.user) {
    return (
      <Page>
        <Card>
          <Heading>Sign in before checkout</Heading>
          <Button title="Go to Sign In" onPress={() => navigation.navigate('Tabs', { screen: 'Profile', params: { returnTo: 'Checkout' } })} />
        </Card>
      </Page>
    );
  }

  if (payState) {
    const isPaid = payState.status === 'paid';
    const isFailed = payState.status === 'failed';
    const isBusyPay = payState.status === 'opening' || payState.status === 'checking';
    return (
      <Page>
        <Card style={{ alignItems: 'center', paddingVertical: 26 }}>
          <View style={[s.emptyIcon, { backgroundColor: isPaid ? '#dcfce7' : isFailed ? '#fee2e2' : '#fef3c7' }]}>
            <Ionicons
              name={isPaid ? 'checkmark-circle' : isFailed ? 'close-circle' : 'time-outline'}
              size={40}
              color={isPaid ? colors.green : isFailed ? colors.red : colors.amber}
            />
          </View>
          <Heading style={{ marginTop: 12 }}>
            {isPaid ? 'Thank you for your order' : isFailed ? 'Payment Failed' : isBusyPay ? 'Processing Payment…' : 'Payment Pending'}
          </Heading>
          <Note style={{ textAlign: 'center' }}>{payState.message}</Note>
          <Text style={{ fontSize: 16, fontWeight: '800', color: colors.dark, marginVertical: 8 }}>
            Order #{String(payState.orderId).slice(-8).toUpperCase()} · {money(payState.subtotal)}
          </Text>

          {isFailed && (
            <Button title="Retry Paytm payment" icon="refresh-outline" disabled={isBusyPay}
              onPress={() => launchPaytm(payState.orderId, payState.subtotal, true)} />
          )}
          {!isPaid && !isFailed && (
            <Button secondary title="Check payment status" icon="sync-outline" disabled={isBusyPay}
              onPress={() => verifyPaytmStatus(payState.orderId)} />
          )}
          <Button
            title={isPaid ? 'Go to Your Orders now' : 'View Order Details'}
            onPress={() => navigation.replace(isPaid ? 'MyOrders' : 'OrderDetails', { orderId: payState.orderId })}
          />
        </Card>
      </Page>
    );
  }

  let total;
  try { total = cartTotal(store.cartItems); } catch { total = null; }
  const canSubmit = !busy && !store.busy && terms && !!store.cartItems.length && total !== null &&
    !store.error && (fulfillmentMethod === 'pickup' || (!!addressId && delivery.ready));

  return (
    <Page>
      <Card>
        <Text style={s.filterTitle}>ORDER SUMMARY</Text>
        {store.cartItems.map(item => (
            <View key={`${item._id}-${item.variantId || 'default'}`} style={[s.checkoutItem, { alignItems: 'center' }]}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={s.checkoutItemName} numberOfLines={2}>{item.title}{item.variantLabel ? ` (${item.variantLabel})` : ''}</Text>
                <Quantity item={item} compact />
              </View>
              <Text style={s.checkoutItemPrice}>{money((itemPrice(item) || 0) * item.quantity)}</Text>
            </View>
          ))}
        <View style={s.summaryDivider} />
        <View style={s.summaryRow}>
          <Text style={s.summaryLbl}>Product subtotal</Text>
          <Text style={s.summaryTotal}>{money(total)}</Text>
        </View>
        <Note style={{ marginTop: 6 }}>
          {fulfillmentMethod === 'pickup'
            ? 'Collect the paid order from our Ashok Bazar, Afzal Gunj store after confirmation.'
            : 'Porter delivery charges are separate. Our team adds an estimate after processing your order; the final Porter charge may differ.'}
        </Note>
      </Card>

      <SectionHeader label="Step 1" title="Fulfillment Method" />
      <View style={s.fulfillmentGrid}>
        <TouchableOpacity
          activeOpacity={0.75}
          accessibilityRole="radio"
          accessibilityLabel="Home delivery"
          accessibilityState={{ selected: fulfillmentMethod === 'delivery' }}
          onPress={() => setFulfillmentMethod('delivery')}
          style={[s.fulfillmentCard, fulfillmentMethod === 'delivery' && s.fulfillmentCardActive]}
        >
          <Ionicons name="bicycle-outline" size={22} color={colors.green} />
          <Text style={s.fulfillmentTitle}>Home delivery</Text>
          <Text style={s.fulfillmentSub}>Porter charges separately</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.75}
          accessibilityRole="radio"
          accessibilityLabel="Store pickup"
          accessibilityState={{ selected: fulfillmentMethod === 'pickup' }}
          onPress={() => setFulfillmentMethod('pickup')}
          style={[s.fulfillmentCard, fulfillmentMethod === 'pickup' && s.fulfillmentCardActive]}
        >
          <Ionicons name="storefront-outline" size={22} color={colors.green} />
          <Text style={s.fulfillmentTitle}>Store pickup</Text>
          <Text style={s.fulfillmentSub}>Free pickup from Afzal Gunj</Text>
        </TouchableOpacity>
      </View>

      {fulfillmentMethod === 'delivery' ? (
        <>
          <SectionHeader
            label="Delivery"
            title="Delivery Address"
            actionText="+ Add Address"
            onPress={() => navigation.navigate('SavedAddresses', { returnTo: 'Checkout' })}
          />
          <RemoteStatus resource={addresses} />
          {(addresses.data || []).map(address => {
            const selected = addressId === address._id;
            return (
              <TouchableOpacity
                key={address._id}
                activeOpacity={0.75}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setAddressId(address._id)}
                style={[s.radioCard, selected && s.radioCardActive]}
              >
                <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={20} color={selected ? colors.green : '#94a3b8'} />
                <View style={{ flex: 1 }}>
                  <Text style={s.addrLine}>{address.address}</Text>
                  <Text style={s.radioSub}>{address.city} — {address.pincode} · {address.phone}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
          {selectedAddress &&
            Number.isFinite(Number(selectedAddress.latitude)) &&
            Number.isFinite(Number(selectedAddress.longitude)) && (
              <Card>
                <NativeLocationMap
                  latitude={selectedAddress.latitude}
                  longitude={selectedAddress.longitude}
                  compact
                />
                <Button
                  secondary
                  compact
                  title="Open delivery directions"
                  icon="map-outline"
                  onPress={() => openDirections(selectedAddress).catch(report)}
                />
              </Card>
            )}
          <DeliveryStatus pin={selectedPin} delivery={delivery} />
          {!addresses.loading && !(addresses.data || []).length && (
            <Card>
              <Note>No saved addresses yet. Add a delivery address to place your order.</Note>
              <Button secondary compact title="Add Address" icon="add-circle-outline"
                onPress={() => navigation.navigate('SavedAddresses', { returnTo: 'Checkout' })} />
            </Card>
          )}
        </>
      ) : (
        <Card>
          <Text style={s.filterTitle}>PICKUP LOCATION</Text>
          <Text style={s.addrLine}>Apna Disposables</Text>
          <Note>Bhadra Cottage Industries</Note>
          <Note>{STORE_ADDRESS}</Note>
          <StorePickupMap />
          <Button
            secondary
            compact
            title="Open in Maps"
            icon="map-outline"
            onPress={() => openStoreDirections().catch(report)}
          />
        </Card>
      )}

      <SectionHeader label="Step 2" title="Payment Method" />
      <View style={[s.radioCard, s.radioCardActive]}>
        <Ionicons name="radio-button-on" size={20} color={colors.green} />
        <View style={{ flex: 1 }}>
          <Text style={s.addrLine}>Pay online with Paytm</Text>
          <Text style={s.radioSub}>UPI, cards and NetBanking are accepted. Cash on delivery is unavailable.</Text>
          <Text style={[s.radioSub, { color: colors.green, fontWeight: '700' }]}>UPI ID and app payments are supported. If no collect notification arrives, choose your UPI app instead.</Text>
        </View>
      </View>

      <Card style={{ marginTop: 8 }}>
        <TouchableOpacity activeOpacity={0.7} accessibilityRole="checkbox" accessibilityState={{ checked: terms }}
          onPress={() => setTerms(!terms)} style={s.termsRow}>
          <Ionicons name={terms ? 'checkbox' : 'square-outline'} size={21} color={terms ? colors.green : '#64748b'} />
          <Text style={s.termsTxt}>I accept the Terms and Conditions and Refund Policy.</Text>
        </TouchableOpacity>
        <View style={[s.policyRow, { justifyContent: 'flex-start', marginBottom: 12 }]}>
          <TouchableOpacity activeOpacity={0.7} onPress={() => Linking.openURL(`${STOREFRONT}/shop/policies/terms`).catch(report)}>
            <Text style={s.policyLink}>Read Terms</Text>
          </TouchableOpacity>
          <Text style={{ color: '#cbd5e1' }}>·</Text>
          <TouchableOpacity activeOpacity={0.7} onPress={() => Linking.openURL(`${STOREFRONT}/shop/policies/refund`).catch(report)}>
            <Text style={s.policyLink}>Read Refund Policy</Text>
          </TouchableOpacity>
        </View>

        <Button
          title={busy ? 'Submitting…' : `Pay ${money(total)} with Paytm`}
          icon="card-outline"
          disabled={!canSubmit}
          onPress={placeOrder}
        />
      </Card>
    </Page>
  );
}

// ── MY ORDERS SCREEN ──────────────────────────────────────────────────────────
export function MyOrdersScreen({ navigation }) {
  const { user } = useCart();
  const resource = useRemote(user?.id ? `/shop/order/list/${user.id}` : null, true);
  const [filter, setFilter] = useState('');
  if (!user) return <Page><Card><Heading>Sign in to see your orders</Heading></Card></Page>;

  const filtered = (resource.data || []).filter(order => !filter || order.orderStatus === filter);

  return (
    <Page>
      <View style={s.bannerHeader}>
        <View style={{ flex: 1 }}>
          <Text style={s.bannerKicker}>YOUR PURCHASES</Text>
          <Text style={s.bannerTitle}>Your Orders</Text>
          <Text style={s.bannerSub}>Track status, verify payments or cancel before dispatch.</Text>
        </View>
        <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Refresh orders"
          onPress={resource.load} style={s.refreshCircle}>
          <Ionicons name="refresh-outline" size={19} color={colors.dark} />
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        <Chip label="All" active={!filter} onPress={() => setFilter('')} />
        {Object.entries(statusLabels).map(([key, title]) => (
          <Chip key={key} label={title} active={filter === key} onPress={() => setFilter(key)} />
        ))}
      </ScrollView>

      <RemoteStatus resource={resource} />
      {filtered.map(order => {
        const pill = statusPillStyle(order.orderStatus);
        const code = String(order._id || '').slice(-8).toUpperCase();
        const isPickup = order.fulfillmentMethod === 'pickup';
        const itemCount = order.cartItems?.length || 0;
        const firstItem = order.cartItems?.[0];
        return (
          <Card key={order._id} style={s.orderCard}>
            <View style={s.orderTopRow}>
              <View style={s.orderIdentity}>
                <Text style={s.orderKicker}>ORDER #{code}</Text>
                <Text style={s.orderDate}>{new Date(order.orderDate).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric',
                })}</Text>
              </View>
              <View style={[s.statusPill, { backgroundColor: pill.bg }]}>
                <Text style={[s.statusPillTxt, { color: pill.text }]}>{statusLabels[order.orderStatus] || order.orderStatus}</Text>
              </View>
            </View>

            <View style={s.orderSummary}>
              <View style={s.orderIconBox}>
                <Ionicons name={isPickup ? 'storefront-outline' : 'bicycle-outline'} size={21} color={colors.green} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.orderItemTitle} numberOfLines={2}>
                  {firstItem?.title || 'Order items'}{itemCount > 1 ? ` +${itemCount - 1} more` : ''}
                </Text>
                <Text style={s.orderItemMeta}>
                  {itemCount} item{itemCount === 1 ? '' : 's'} · {isPickup ? 'Store pickup' : 'Home delivery'}
                </Text>
              </View>
              <Text style={s.orderTotal}>{money(order.totalAmount)}</Text>
            </View>

            <View style={s.orderFooter}>
              <View style={s.paymentStatus}>
                <Ionicons
                  name={order.paymentStatus === 'paid' ? 'checkmark-circle' : 'card-outline'}
                  size={16}
                  color={order.paymentStatus === 'paid' ? colors.green : colors.amber}
                />
                <Text style={s.paymentStatusTxt}>{paymentLabel(order)}</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.7}
                accessibilityRole="button"
                onPress={() => navigation.navigate('OrderDetails', { orderId: order._id })}
                style={s.orderDetailsBtn}
              >
                <Text style={s.orderDetailsBtnTxt}>View details</Text>
                <Ionicons name="chevron-forward" size={15} color={colors.green} />
              </TouchableOpacity>
            </View>
          </Card>
        );
      })}
      {Array.isArray(resource.data) && !filtered.length && (
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
          <Ionicons name="bag-handle-outline" size={34} color="#cbd5e1" />
          <Heading style={{ marginTop: 10 }}>No orders found</Heading>
          <Note>Your placed orders will appear here.</Note>
        </Card>
      )}
    </Page>
  );
}

// ── ORDER DETAILS SCREEN ──────────────────────────────────────────────────────
export function OrderDetailsScreen({ route, navigation }) {
  const resource = useRemote(`/shop/order/details/${route.params.orderId}`, true);
  const [busy, setBusy] = useState(false);

  async function action(path, body = {}) {
    setBusy(true);
    try { await api(path, { method: 'POST', body }); await resource.load(); }
    catch (failure) { report(failure); } finally { setBusy(false); }
  }

  async function payExistingOrder(order) {
    setBusy(true);
    try {
      const retry = order.paymentStatus === 'failed' && order.paymentAttempt?.status === 'failed';
      const body = {
        mode: PAYTM_MODE,
        retry,
        ...(order.paymentFlow !== 'product_first' && order.deliveryQuote?.quoteId
          ? { quoteId: order.deliveryQuote.quoteId }
          : {}),
      };
      const session = await api(`/shop/order/paytm/${order._id}/start`, { method: 'POST', body });
      try {
        await startNativePaytmPayment(session);
      } catch {
        // Always verify authoritative payment status with our backend.
      }
      await api(`/shop/order/paytm/${order._id}/status`, { method: 'POST', body: {} });
      await resource.load();
    } catch (failure) {
      report(failure);
    } finally {
      setBusy(false);
    }
  }

  if (resource.loading || resource.error) return <Page><RemoteStatus resource={resource} /></Page>;
  const order = resource.data;
  if (!order) return <Page><Card><Note>Order not found.</Note></Card></Page>;

  const cod = order.paymentMethod === 'cash on delivery';
  const canCancel = cod && order.paymentStatus === 'pending' && ['pending', 'confirmed', 'inProcess'].includes(order.orderStatus);
  const cancellableOnline = order.paymentMethod === 'paytm' && order.paymentFlow === 'product_first' &&
    order.paymentStatus === 'paid' && order.paymentAttempt?.status === 'paid' &&
    ['pending', 'confirmed', 'inProcess'].includes(order.orderStatus) && !order.refund;
  const quote = order.deliveryQuote;
  const isPickup = order.fulfillmentMethod === 'pickup';
  const pill = statusPillStyle(order.orderStatus);
  const canStartPaytm = order.paymentMethod === 'paytm' && order.orderStatus === 'pending' &&
    !['paid', 'review'].includes(order.paymentStatus) &&
    ((order.paymentFlow === 'product_first' && (!order.paymentAttempt || order.paymentStatus === 'failed')) ||
     (order.paymentFlow !== 'product_first' && quote?.approvedAt && validDeliveryQuote(order) && !order.paymentAttempt));

  return (
    <Page noPadding>
      <View style={{ padding: 14 }}>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <Heading style={{ marginBottom: 0 }}>Order #{order._id.slice(-8).toUpperCase()}</Heading>
            <View style={[s.statusPill, { backgroundColor: pill.bg }]}>
              <Text style={[s.statusPillTxt, { color: pill.text }]}>
                {statusLabels[order.orderStatus] || order.orderStatus}
              </Text>
            </View>
          </View>
          <Note>{new Date(order.orderDate).toLocaleString('en-IN')}</Note>
          <Text style={{ color: colors.green, fontWeight: '800', fontSize: 15, marginVertical: 4 }}>{paymentLabel(order)}</Text>
          <Text style={{ color: colors.dark, fontWeight: '800', fontSize: 18, marginBottom: 6 }}>
            Product subtotal: {money(order.totalAmount)}
          </Text>
          <Note>{cod ? 'Cash on Delivery' : 'Paytm online payment'} · {isPickup ? 'Store Pickup' : 'Home Delivery'}</Note>
          {order.orderStatus === 'cancelled' ? (
            <Note style={{ color: colors.red }}>This order has been cancelled. Do not make another payment.</Note>
          ) : (
            <Note>{isPickup
              ? 'Collect after your store pickup order is confirmed.'
              : 'Delivery within 1 business day, subject to order approval, stock, route and Porter availability.'}</Note>
          )}
          <Button secondary compact title="Refresh order" icon="refresh-outline" disabled={busy} onPress={resource.load} />
        </Card>

        <Card>
          <Heading>Order Items</Heading>
          {order.cartItems.map((item, index) => (
            <View key={index} style={s.checkoutItem}>
              <Text style={s.checkoutItemName} numberOfLines={2}>
                {item.title} × {item.quantity}{item.variantLabel ? ` · ${item.variantLabel}` : ''}{item.pricingTier ? ` (${item.pricingTier})` : ''}
              </Text>
              <Text style={s.checkoutItemPrice}>{money(Number(item.price) * item.quantity)}</Text>
            </View>
          ))}
        </Card>

        <Card>
          <Heading>{isPickup ? 'Pickup Details' : 'Delivery Details'}</Heading>
          {isPickup ? (
            <>
              <Text style={s.addrLine}>Apna Disposables</Text>
              <Note>Bhadra Cottage Industries</Note>
              <Note>{order.fulfillment?.storeAddress || STORE_ADDRESS}</Note>
              <Note>Collect from the store after your order is confirmed.</Note>
              <NativeLocationMap
                latitude={order.addressInfo?.latitude}
                longitude={order.addressInfo?.longitude}
                fixedLabel
                compact
              />
              <Button
                secondary
                compact
                title="Open pickup directions"
                icon="map-outline"
                onPress={() => {
                  const latitude = order.addressInfo?.latitude;
                  const longitude = order.addressInfo?.longitude;
                  openDirections({ address: STORE_ADDRESS, latitude, longitude }).catch(report);
                }}
              />
            </>
          ) : (
            <>
              <Text style={s.addrLine}>{order.addressInfo?.address}</Text>
              <Note>{order.addressInfo?.city}, {order.addressInfo?.pincode}</Note>
              <Note>Phone: {order.addressInfo?.phone}{order.addressInfo?.notes ? ` · ${order.addressInfo?.notes}` : ''}</Note>
            </>
          )}
          <Note>
            {isPickup
              ? 'No delivery charge applies for store pickup.'
              : order.deliveryEstimate
              ? `Porter estimate: ${money(order.deliveryEstimate.amountPaise / 100)}. Final charge may differ.`
              : 'Porter charges are separate; an estimate appears once our team processes your order.'}
          </Note>
          {!isPickup && quote && (
            <>
              <Note>
                {validDeliveryQuote(order)
                  ? `Delivery quote: ${money(quote.deliveryPaise / 100)} · Total: ${money(quote.totalPaise / 100)}`
                  : 'Quote expired or unavailable. Contact support for an updated quote.'}
              </Note>
              {!quote.approvedAt && !order.paymentAttempt && validDeliveryQuote(order) && (
                <Button title="Approve delivery quote" disabled={busy}
                  onPress={() => action(`/shop/order/paytm/quote/${order._id}/approve`, { quoteId: quote.quoteId })} />
              )}
            </>
          )}
        </Card>

        {canStartPaytm && (
          <Card>
            <Heading>Complete Payment</Heading>
            <Note>Pay for this existing order directly inside the app with Paytm. Do not create a duplicate order.</Note>
            <Button
              title={busy ? 'Opening Paytm…' : order.paymentStatus === 'failed' ? 'Retry Paytm payment' : 'Pay now with Paytm'}
              icon="card-outline"
              disabled={busy}
              onPress={() => payExistingOrder(order)}
            />
          </Card>
        )}

        {order.paymentMethod === 'paytm' && order.paymentAttempt && !['paid', 'review'].includes(order.paymentStatus) && (
          <Button secondary title="Check payment status" icon="sync-outline" disabled={busy}
            onPress={() => action(`/shop/order/paytm/${order._id}/status`)} />
        )}
        {order.paymentStatus === 'review' && (
          <Card style={{ borderColor: '#fde68a', backgroundColor: '#fffbeb' }}>
            <Note style={{ color: '#92400e' }}>Contact support before paying again. Your payment needs review.</Note>
          </Card>
        )}
        {(canCancel || cancellableOnline) && (
          <Button
            secondary
            title={cod ? 'Cancel order before dispatch' : 'Request cancellation / refund'}
            disabled={busy}
            onPress={() => Alert.alert(
              'Cancel this order?',
              cod ? 'Cancellation is allowed only before dispatch.' : 'Our team will review your cancellation or refund request.',
              [
                { text: 'Keep order', style: 'cancel' },
                {
                  text: 'Confirm cancellation', style: 'destructive',
                  onPress: () => action(
                    cod ? `/shop/order/${order._id}/cancel` : `/shop/order/paytm/quote/${order._id}/decline`,
                    !cod && quote ? { quoteId: quote.quoteId } : {}
                  ),
                },
              ]
            )}
          />
        )}
        {order.refund && (
          <Card>
            <Heading>Refund Request</Heading>
            <Note>{order.refund.status || 'Requested'}</Note>
            <Note>Our team records refund progress. Bank credit can take longer.</Note>
          </Card>
        )}
        {order.whatsApp?.consentedAt && !order.whatsApp?.revokedAt && (
          <Button secondary compact title="Stop WhatsApp order updates" disabled={busy}
            onPress={() => action(`/shop/order/whatsapp/stop/${order._id}`)} />
        )}
      </View>
      <AppFooter navigation={navigation} />
    </Page>
  );
}

// ── NOTIFICATIONS SCREEN (Order updates & store announcements inbox) ─────────
export function NotificationsScreen({ navigation }) {
  const { user } = useCart();
  const orders = useRemote(user?.id ? `/shop/order/list/${user.id}` : null, true);

  const items = useMemo(() => {
    const list = [];
    for (const order of (orders.data || []).slice(0, 15)) {
      const code = String(order._id || '').slice(-8).toUpperCase();
      const statusText = statusLabels[order.orderStatus] || order.orderStatus;
      list.push({
        id: `ord-${order._id}`,
        icon: order.orderStatus === 'delivered' ? 'checkmark-circle-outline' : 'bag-handle-outline',
        title: `Order #${code} · ${statusText}`,
        body: `${paymentLabel(order)} · ${money(order.totalAmount)}`,
        time: new Date(order.orderUpdateDate || order.orderDate).toLocaleString('en-IN'),
        orderId: order._id,
      });
    }
    return list;
  }, [orders.data]);

  return (
    <Page>
      <View style={s.bannerHeader}>
        <View style={{ flex: 1 }}>
          <Text style={s.bannerKicker}>INBOX</Text>
          <Text style={s.bannerTitle}>Notifications</Text>
          <Text style={s.bannerSub}>Your order updates &amp; Apna Disposables announcements.</Text>
        </View>
        {user && (
          <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Refresh notifications"
            onPress={orders.load} style={s.refreshCircle}>
            <Ionicons name="refresh-outline" size={19} color={colors.dark} />
          </TouchableOpacity>
        )}
      </View>

      <Card style={{ backgroundColor: '#f4fbf7', borderColor: '#cce8d6' }}>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <View style={s.menuIcon}><Ionicons name="megaphone-outline" size={18} color={colors.green} /></View>
          <View style={{ flex: 1 }}>
            <Text style={s.addrLine}>Welcome to Apna Disposables</Text>
            <Note style={{ marginBottom: 0 }}>
              Order confirmations, Porter delivery estimates, and store updates appear here. Delivery within 1 business day, subject to availability.
            </Note>
          </View>
        </View>
      </Card>

      {user ? (
        <>
          <RemoteStatus resource={orders} />
          {items.map(note => (
            <TouchableOpacity
              key={note.id}
              activeOpacity={0.75}
              onPress={() => navigation.navigate('OrderDetails', { orderId: note.orderId })}
            >
              <Card>
                <View style={{ flexDirection: 'row', gap: 11, alignItems: 'flex-start' }}>
                  <View style={s.menuIcon}><Ionicons name={note.icon} size={18} color={colors.green} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.addrLine}>{note.title}</Text>
                    <Note style={{ marginBottom: 2 }}>{note.body}</Note>
                    <Text style={{ fontSize: 11, color: '#94a3b8' }}>{note.time}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
                </View>
              </Card>
            </TouchableOpacity>
          ))}
          {!orders.loading && !orders.error && !items.length && (
            <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
              <Ionicons name="notifications-off-outline" size={30} color="#cbd5e1" />
              <Heading style={{ marginTop: 8, fontSize: 16 }}>No order notifications yet</Heading>
              <Note style={{ textAlign: 'center' }}>Updates about your orders will appear here.</Note>
            </Card>
          )}
        </>
      ) : (
        <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
          <Heading style={{ fontSize: 16 }}>Sign in to see order notifications</Heading>
          <Button compact title="Go to Sign In" onPress={() => navigation.navigate('Tabs', { screen: 'Profile' })} />
        </Card>
      )}
    </Page>
  );
}

// ── ABOUT SCREEN (Apna Disposables brand by Bhadra Cottage Industries) ────────
export function AboutScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width: winWidth } = useWindowDimensions();
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [sending, setSending] = useState(false);
  const customerCardWidth = Math.max(140, (winWidth - 28 - 10) / 2);

  const openMaps = () => {
    const query = encodeURIComponent('Bhadra Cottage Industries Afzal Gunj Hyderabad');
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(report);
  };

  const handleSend = async () => {
    const { name, phone, message } = form;
    if (!name.trim() || !phone.trim() || !message.trim()) {
      Alert.alert('Missing fields', 'Please fill in all fields before sending.');
      return;
    }
    if (phone.trim().length < 10) {
      Alert.alert('Invalid phone', 'Please enter a valid phone number.');
      return;
    }
    setSending(true);
    try {
      const msg = encodeURIComponent(
        `New enquiry for Apna Disposables:\nName: ${name.trim()}\nPhone: ${phone.trim()}\nMessage: ${message.trim()}`
      );
      await Linking.openURL(`https://wa.me/919391859517?text=${msg}`);
      setForm({ name: '', phone: '', message: '' });
    } catch {
      Alert.alert('Error', 'Could not open WhatsApp. Please try calling us directly.');
    } finally {
      setSending(false);
    }
  };

  const contactItems = [
    { icon: 'call-outline', color: '#7c3aed', bg: '#ede9fe', label: 'Call Us', value: '+91 93918 59517', action: () => Linking.openURL('tel:+919391859517').catch(report) },
    { icon: 'logo-whatsapp', color: '#25D366', bg: '#dcfce7', label: 'WhatsApp', value: 'Chat with us', action: () => Linking.openURL('https://wa.me/919391859517').catch(report) },
    { icon: 'mail-outline', color: '#0369a1', bg: '#dbeafe', label: 'Email', value: 'support@bhadracottage.in', action: () => Linking.openURL('mailto:support@bhadracottage.in').catch(report) },
    { icon: 'location-outline', color: colors.green, bg: '#EBF7EE', label: 'Address', value: 'Afzal Gunj, Hyderabad, Telangana', action: openMaps },
    { icon: 'time-outline', color: '#b45309', bg: '#fef3c7', label: 'Business Hours', value: 'Mon–Sat: 9am – 6pm', action: null },
    { icon: 'cube-outline', color: '#374151', bg: '#f1f5f9', label: 'Order value', value: 'No minimum', action: null },
  ];

  return (
    <Page noPadding>
      <StatusBar barStyle="light-content" backgroundColor={colors.dark} />

      {/* ── HERO ── */}
      <View style={[s.aboutHero, { paddingTop: Math.max(insets.top + 14, TOP_INSET + 6) }]}>
        <View style={s.aboutLogoRing}>
          <View style={s.aboutLogoBox}>
            {BRAND_LOGO ? (
              <Image source={BRAND_LOGO} style={{ width: 40, height: 40 }} resizeMode="contain" />
            ) : (
              <Ionicons name="leaf" size={28} color={colors.mint} />
            )}
          </View>
        </View>
        <Text style={s.aboutHeroTitle}>Apna Disposables</Text>
        <Text style={s.aboutCompanyLine}>by Bhadra Cottage Industries</Text>
        <Text style={s.aboutHeroSub}>Wholesale &amp; retail disposable supplies</Text>

        <View style={s.aboutStatsRow}>
          {ABOUT_STATS.map(({ number, label }) => (
            <View key={label} style={s.aboutStatCard}>
              <Text style={s.aboutStatNum}>{number}</Text>
              <Text style={s.aboutStatLbl}>{label}</Text>
            </View>
          ))}
        </View>

        <View style={s.aboutPills}>
          {['Retail & Wholesale', 'Online Payments', 'Eco Range'].map(tag => (
            <View key={tag} style={s.aboutPill}><Text style={s.aboutPillTxt}>{tag}</Text></View>
          ))}
        </View>
      </View>

      {/* ── WHO WE ARE ── */}
      <View style={s.aboutCard}>
        <View style={s.aboutKickerRow}>
          <View style={s.aboutDot} />
          <Text style={s.aboutKicker}>WHO WE ARE</Text>
        </View>
        <Text style={s.aboutCardTitle}>About Us</Text>
        <Text style={s.aboutBody}>
          Apna Disposables is the retail and wholesale disposables brand of Bhadra Cottage Industries,
          serving homes and businesses.
        </Text>
        <Text style={[s.aboutBody, { marginTop: 10 }]}>
          Explore disposable plates, cups, containers, packaging and catering supplies. Delivery in
          Hyderabad and nearby areas is subject to availability. Contact us for transport delivery outside this area.
        </Text>
      </View>

      {/* ── OUR CUSTOMERS / WHO WE SUPPLY TO ── */}
      <View style={s.serveSection}>
        <View style={s.serveHeader}>
          <View style={s.aboutKickerRow}>
            <View style={[s.aboutDot, { backgroundColor: colors.mint }]} />
            <Text style={[s.aboutKicker, { color: colors.mint }]}>OUR CUSTOMERS</Text>
          </View>
          <Text style={s.serveTitle}>Who We Supply To</Text>
          <Text style={s.serveSub}>
            Supplies for homes, caterers, restaurants and other businesses
          </Text>
        </View>

        <View style={s.customerGrid}>
          {ABOUT_CUSTOMERS.map(item => (
            <TouchableOpacity
              key={item.label}
              activeOpacity={0.85}
              style={[s.customerCard, { backgroundColor: item.bg, width: customerCardWidth }]}
              onPress={() => navigation.navigate('ProductList', { filterLabel: 'All Products' })}
            >
              <View style={s.customerTop}>
                <View style={[s.customerIconBox, { backgroundColor: item.color + '18' }]}>
                  <Ionicons name={item.icon} size={21} color={item.color} />
                </View>
                <View style={[s.customerTag, { backgroundColor: item.accent }]}>
                  <Text style={[s.customerTagTxt, { color: item.color }]} numberOfLines={1}>{item.tag}</Text>
                </View>
              </View>
              <Text style={[s.customerLabel, { color: item.color }]}>{item.label}</Text>
              <Text style={s.customerSub}>{item.sub}</Text>
              <View style={[s.customerAccentLine, { backgroundColor: item.color + '40' }]} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.serveCta}>
          <View style={s.serveCtaLeft}>
            <Ionicons name="checkmark-circle" size={16} color={colors.mint} />
            <Text style={s.serveCtaTxt}>No minimum order value · Pack sizes apply</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            style={s.serveCtaBtn}
            onPress={() => Linking.openURL('https://wa.me/919391859517?text=Hi, I want to place an order with Apna Disposables').catch(report)}
          >
            <Text style={s.serveCtaBtnTxt}>Order Now</Text>
            <Ionicons name="arrow-forward" size={13} color={colors.dark} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── WHY CHOOSE US / OUR STRENGTHS ── */}
      <View style={s.aboutCard}>
        <View style={s.aboutKickerRow}>
          <View style={s.aboutDot} />
          <Text style={s.aboutKicker}>WHY CHOOSE US</Text>
        </View>
        <Text style={s.aboutCardTitle}>Our Strengths</Text>
        <View style={s.highlightGrid}>
          {ABOUT_HIGHLIGHTS.map(h => (
            <View key={h.label} style={[s.highlightCard, { backgroundColor: h.bg }]}>
              <View style={[s.highlightIcon, { backgroundColor: h.color + '22' }]}>
                <Ionicons name={h.icon} size={21} color={h.color} />
              </View>
              <Text style={[s.highlightLabel, { color: h.color }]}>{h.label}</Text>
              <Text style={[s.highlightSub, { color: h.color + 'bb' }]}>{h.sub}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── FIND US / OUR LOCATION ── */}
      <View style={s.aboutCard}>
        <View style={s.aboutKickerRow}>
          <View style={s.aboutDot} />
          <Text style={s.aboutKicker}>FIND US</Text>
        </View>
        <Text style={s.aboutCardTitle}>Our Location</Text>

        <TouchableOpacity style={s.mapCard} activeOpacity={0.88} onPress={openMaps}>
          <View style={s.mapBg}>
            <View style={s.mapRoadH} />
            <View style={s.mapRoadV} />
            <View style={s.mapRoadH2} />
            <View style={s.mapRoadV2} />
            <View style={s.mapPinWrap}>
              <View style={s.mapPulse} />
              <View style={s.mapPinOuter}>
                <View style={s.mapPinInner}>
                  <Ionicons name="location" size={20} color="#fff" />
                </View>
              </View>
            </View>
            <View style={s.mapLabelCard}>
              <Ionicons name="leaf" size={12} color={colors.green} />
              <View>
                <Text style={s.mapLabelName}>Apna Disposables</Text>
                <Text style={s.mapLabelAddr}>Bhadra Cottage Industries · Afzal Gunj, Hyderabad</Text>
              </View>
            </View>
            <View style={s.mapOpenPill}>
              <Ionicons name="map-outline" size={11} color="#fff" />
              <Text style={s.mapOpenTxt}>Open in Google Maps</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={s.mapBtns}>
          <TouchableOpacity activeOpacity={0.8} style={s.mapBtn} onPress={openMaps}>
            <Ionicons name="navigate-outline" size={15} color={colors.green} />
            <Text style={s.mapBtnTxt}>Get Directions</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            style={s.mapBtnWhatsapp}
            onPress={() => Linking.openURL('https://wa.me/919391859517?text=Hi, please share Apna Disposables exact location').catch(report)}
          >
            <Ionicons name="logo-whatsapp" size={15} color="#25D366" />
            <Text style={s.mapBtnWhatsappTxt}>Ask on WhatsApp</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── REACH US / CONTACT INFORMATION ── */}
      <View style={s.aboutCard}>
        <View style={s.aboutKickerRow}>
          <View style={s.aboutDot} />
          <Text style={s.aboutKicker}>REACH US</Text>
        </View>
        <Text style={s.aboutCardTitle}>Contact Information</Text>
        <View style={s.contactBox}>
          {contactItems.map((item, idx) => (
            <TouchableOpacity
              key={item.label}
              style={[s.contactRow, idx < contactItems.length - 1 && s.contactRowBorder]}
              onPress={item.action || undefined}
              activeOpacity={item.action ? 0.7 : 1}
            >
              <View style={[s.contactIcon, { backgroundColor: item.bg }]}>
                <Ionicons name={item.icon} size={18} color={item.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.contactLabel}>{item.label}</Text>
                <Text style={[s.contactValue, item.action && { color: colors.green }]}>{item.value}</Text>
              </View>
              {item.action && <Ionicons name="chevron-forward" size={15} color="#cbd5e1" />}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ── GET IN TOUCH / SEND A MESSAGE ── */}
      <View style={s.aboutCard}>
        <View style={s.aboutKickerRow}>
          <View style={s.aboutDot} />
          <Text style={s.aboutKicker}>GET IN TOUCH</Text>
        </View>
        <Text style={s.aboutCardTitle}>Send us a Message</Text>
        <Text style={s.aboutBody}>
          Have a bulk order query or need product information? We&apos;ll get back to you within 24 hours.
        </Text>

        <View style={s.msgFormCard}>
          <Field
            label="Your Name *"
            value={form.name}
            onChangeText={v => setForm(f => ({ ...f, name: v }))}
            placeholder="e.g. Rahul Sharma"
          />
          <Field
            label="Phone Number *"
            value={form.phone}
            onChangeText={v => setForm(f => ({ ...f, phone: v }))}
            placeholder="10-digit mobile number"
            keyboardType="phone-pad"
          />
          <Field
            label="Message *"
            value={form.message}
            onChangeText={v => setForm(f => ({ ...f, message: v }))}
            placeholder="Tell us about your requirement, product query, or bulk order details…"
            multiline
            numberOfLines={4}
            style={{ minHeight: 92, textAlignVertical: 'top' }}
          />
          <TouchableOpacity
            activeOpacity={0.85}
            disabled={sending}
            style={[s.whatsappSendBtn, sending && { opacity: 0.7 }]}
            onPress={handleSend}
          >
            {sending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="logo-whatsapp" size={18} color="#fff" />
                <Text style={s.whatsappSendTxt}>Send via WhatsApp</Text>
              </>
            )}
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 }}>
            <Ionicons name="information-circle-outline" size={13} color="#94a3b8" />
            <Text style={{ flex: 1, fontSize: 11, color: '#94a3b8', lineHeight: 16 }}>
              Opens WhatsApp with your message pre-filled. We respond within 24 hours.
            </Text>
          </View>
        </View>
      </View>

      <View style={s.aboutFooterNote}>
        <Ionicons name="shield-checkmark-outline" size={15} color={colors.green} />
        <Text style={s.aboutFooterNoteTxt}>
          No minimum order value · Porter charges separate · Pack sizes apply
        </Text>
      </View>
      <Text style={s.aboutVersion}>Apna Disposables · A Brand of Bhadra Cottage Industries · v1.0.19</Text>

      <AppFooter navigation={navigation} />
    </Page>
  );
}

// ── STYLES ────────────────────────────────────────────────────────────────────
const TOP_INSET = Platform.OS === 'ios' ? 48 : 34;

const s = StyleSheet.create({
  navbar: {
    backgroundColor: colors.dark,
    paddingTop: TOP_INSET,
    paddingBottom: 14,
    paddingHorizontal: 14,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandLogoWrap: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center', padding: 4,
  },
  brandLogoImg: { width: '100%', height: '100%' },
  brandTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  brandSub: { color: '#a7f3d0', fontSize: 9, fontWeight: '700', letterSpacing: 1, marginTop: 2 },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  navIconBtn: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  navBadge: {
    position: 'absolute', top: 2, right: 2, minWidth: 16, height: 16, borderRadius: 8,
    backgroundColor: '#f59e0b', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
  },
  navBadgeTxt: { color: '#fff', fontSize: 9, fontWeight: '800' },
  searchBox: {
    backgroundColor: '#fff', borderRadius: 14, paddingLeft: 12, paddingRight: 6, height: 44,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13, color: colors.ink, paddingVertical: 6 },
  searchGo: {
    width: 32, height: 32, borderRadius: 10, backgroundColor: colors.green,
    alignItems: 'center', justifyContent: 'center',
  },
  bodyPad: { paddingHorizontal: 14, paddingTop: 14 },

  hero: {
    backgroundColor: '#e5f5eb', borderRadius: 20, padding: 18, marginBottom: 12,
    borderWidth: 1, borderColor: '#cce8d6',
  },
  heroPill: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 5,
    backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, marginBottom: 10,
  },
  heroPillTxt: { fontSize: 9, fontWeight: '800', color: colors.dark, letterSpacing: 0.7 },
  heroTitle: { fontSize: 23, fontWeight: '800', color: colors.dark, lineHeight: 30 },
  heroSub: { fontSize: 13, color: '#476455', lineHeight: 19, marginTop: 8 },
  heroBtns: { flexDirection: 'row', gap: 10, marginTop: 14 },
  heroPrimary: {
    backgroundColor: colors.green, borderRadius: 11, paddingHorizontal: 16, paddingVertical: 11,
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  heroPrimaryTxt: { color: '#fff', fontWeight: '700', fontSize: 13 },
  heroSecondary: {
    backgroundColor: '#fff', borderRadius: 11, paddingHorizontal: 14, paddingVertical: 11,
    borderWidth: 1, borderColor: '#b7dec7',
  },
  heroSecondaryTxt: { color: colors.dark, fontWeight: '700', fontSize: 13 },
  deliveryStrip: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  deliveryStripTxt: { fontSize: 11, fontWeight: '600', color: '#3b5e4c' },

  trustRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 6 },
  trustCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 6,
    alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  trustIcon: {
    width: 34, height: 34, borderRadius: 10, backgroundColor: colors.pale,
    alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
  trustTitle: { fontSize: 11, fontWeight: '800', color: colors.dark },
  trustSub: { fontSize: 9, color: colors.muted, marginTop: 2 },

  // Quick Shop marquee bubbles
  quickWrap: { marginTop: 10, marginBottom: 4 },
  quickShopLabel: {
    fontSize: 10, fontWeight: '800', color: colors.green, letterSpacing: 1.1, marginBottom: 8,
  },
  quickTrack: { flexDirection: 'row', alignItems: 'flex-start' },
  quickItem: { width: 96, alignItems: 'center', paddingRight: 10 },
  quickCircle: {
    width: 68, height: 68, borderRadius: 34, backgroundColor: '#fff',
    borderWidth: 2, borderColor: '#d1e7da', alignItems: 'center', justifyContent: 'center',
    padding: 8, marginBottom: 5,
  },
  quickImg: { width: '100%', height: '100%', borderRadius: 26 },
  quickTitle: { fontSize: 11, fontWeight: '700', color: colors.ink, textAlign: 'center', lineHeight: 14, minHeight: 28 },
  quickPrice: { fontSize: 11, fontWeight: '800', color: colors.green, marginTop: 2 },

  // Floating bottom View Cart bar
  floatingCart: {
    position: 'absolute', left: 12, right: 12, bottom: 12,
    backgroundColor: colors.dark, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8,
  },
  floatingCartIcon: {
    width: 34, height: 34, borderRadius: 10, backgroundColor: colors.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  floatingCartCount: { color: '#bbf7d0', fontSize: 11, fontWeight: '700' },
  floatingCartTotal: { color: '#fff', fontSize: 15, fontWeight: '800' },
  floatingCartAction: {
    backgroundColor: colors.green, borderRadius: 10, paddingHorizontal: 13, paddingVertical: 8,
    flexDirection: 'row', alignItems: 'center', gap: 5,
  },
  floatingCartActionTxt: { color: '#fff', fontSize: 13, fontWeight: '800' },

  // Cart savings banner
  savingsBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#dcfce7',
    borderWidth: 1, borderColor: '#86efac', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 13,
    marginBottom: 12,
  },
  savingsTxt: { color: '#166534', fontSize: 13, fontWeight: '800', flex: 1 },

  editProfilePill: {
    marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
  },
  editProfilePillTxt: { color: colors.mint, fontSize: 11, fontWeight: '700' },

  // Real-image Category cards
  catScroll: { gap: 10, paddingBottom: 6 },
  catCard: {
    width: 96, backgroundColor: '#fff', borderRadius: 16, padding: 8, alignItems: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  catImgBox: {
    width: 76, height: 66, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    padding: 6, marginBottom: 6,
  },
  catRealImg: { width: '100%', height: '100%' },
  catLabel: { fontSize: 12, fontWeight: '800', color: colors.dark, textAlign: 'center' },
  catSub: { fontSize: 9, color: colors.muted, textAlign: 'center', marginTop: 1 },

  // Show More Featured Products
  showMoreBtn: {
    marginTop: 12, backgroundColor: '#fff', borderWidth: 1.2, borderColor: colors.green,
    borderRadius: 12, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  showMoreTxt: { fontSize: 13, fontWeight: '800', color: colors.green },
  viewAllLink: { alignItems: 'center', paddingVertical: 10 },
  viewAllLinkTxt: { fontSize: 13, fontWeight: '700', color: colors.dark },

  // Shop by Material 2-col colorful cards
  materialGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  materialCard: {
    width: '48.4%', borderRadius: 15, padding: 11, borderWidth: 1,
    flexDirection: 'row', alignItems: 'center', gap: 9,
  },
  materialIconBox: {
    width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center',
  },
  materialTitle: { fontSize: 13, fontWeight: '800' },
  materialSub: { fontSize: 10, color: colors.muted, marginTop: 1 },

  brandGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  brandCard: {
    width: '31.5%', backgroundColor: '#fff', borderRadius: 14, padding: 10, alignItems: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  brandAvatar: {
    width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
  brandInitial: { fontSize: 14, fontWeight: '800', color: colors.dark },
  brandName: { fontSize: 11, fontWeight: '700', color: colors.ink },

  // Zepto-style split-pane ProductList
  zeptoSplit: { flex: 1, flexDirection: 'row', backgroundColor: colors.bg },
  zeptoRail: {
    width: 78, flexGrow: 0, backgroundColor: '#fff',
    borderRightWidth: 1, borderRightColor: colors.border,
  },
  railItem: {
    alignItems: 'center', paddingVertical: 10, paddingHorizontal: 4, position: 'relative',
    borderBottomWidth: 1, borderBottomColor: '#f1f5f9',
  },
  railItemActive: { backgroundColor: '#eef8f2' },
  railIndicator: {
    position: 'absolute', left: 0, top: 8, bottom: 8, width: 3.5,
    backgroundColor: colors.green, borderTopRightRadius: 4, borderBottomRightRadius: 4,
  },
  railImgBox: {
    width: 48, height: 48, borderRadius: 12, backgroundColor: '#f8fafc',
    alignItems: 'center', justifyContent: 'center', padding: 5, marginBottom: 4,
    borderWidth: 1, borderColor: '#e2ece6',
  },
  railImgBoxActive: { borderColor: colors.green },
  railImg: { width: '100%', height: '100%' },
  railLabel: { fontSize: 10, fontWeight: '600', color: colors.muted, textAlign: 'center', lineHeight: 13 },
  railLabelActive: { color: colors.dark, fontWeight: '800' },
  zeptoContent: { padding: 8, paddingBottom: 90, flexGrow: 1 },
  zeptoRow: { justifyContent: 'space-between', marginBottom: 8 },
  zeptoSearch: {
    backgroundColor: '#fff', borderRadius: 11, paddingHorizontal: 10, height: 40,
    flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border, marginBottom: 8,
  },

  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  toolBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#fff',
    paddingHorizontal: 11, paddingVertical: 7, borderRadius: 18, borderWidth: 1, borderColor: '#cbd5e1',
  },
  toolBtnActive: { backgroundColor: colors.dark, borderColor: colors.dark },
  toolBtnTxt: { fontSize: 11, fontWeight: '700', color: colors.dark },
  countTxt: { fontSize: 11, fontWeight: '700', color: colors.muted },
  filterTitle: { fontSize: 10, fontWeight: '800', color: colors.green, letterSpacing: 0.9, marginBottom: 7 },

  detailTopBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: Platform.OS === 'ios' ? 44 : 28, marginBottom: 10,
  },
  circleBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border,
  },
  detailHero: {
    height: 340, width: '100%', backgroundColor: '#fff', borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', padding: 6, marginBottom: 14,
    borderWidth: 1, borderColor: colors.border,
  },
  detailImg: { width: '100%', height: '100%' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  pill: { backgroundColor: colors.pale, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  pillTxt: { fontSize: 10, fontWeight: '800', color: colors.green },
  detailTitle: { fontSize: 20, fontWeight: '800', color: colors.dark, lineHeight: 26, marginBottom: 8 },
  detailPriceRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 8 },
  detailPrice: { fontSize: 24, fontWeight: '800', color: colors.green },
  detailUnit: { fontSize: 13, color: colors.muted, fontWeight: '600' },
  tierBadge: { marginLeft: 8, backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  tierBadgeTxt: { fontSize: 10, fontWeight: '800', color: colors.dark },
  tierRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 9, paddingHorizontal: 10, borderRadius: 10, marginBottom: 6, backgroundColor: '#f8fafc',
  },
  tierRowActive: { backgroundColor: colors.pale, borderWidth: 1, borderColor: '#b7dec7' },
  tierName: { fontSize: 13, fontWeight: '700', color: colors.dark },
  tierRange: { fontSize: 11, color: colors.muted, marginTop: 2 },
  tierPrice: { fontSize: 13, fontWeight: '800', color: colors.dark },

  bannerHeader: {
    backgroundColor: '#e5f5eb', borderRadius: 18, padding: 16, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#cce8d6',
  },
  bannerKicker: { fontSize: 10, fontWeight: '800', color: colors.green, letterSpacing: 1, marginBottom: 3 },
  bannerTitle: { fontSize: 22, fontWeight: '800', color: colors.dark },
  bannerSub: { fontSize: 12, color: '#4b6b59', marginTop: 3 },
  refreshCircle: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border,
  },
  emptyIcon: {
    width: 68, height: 68, borderRadius: 34, backgroundColor: colors.pale,
    alignItems: 'center', justifyContent: 'center',
  },
  timerPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.pale,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginBottom: 12,
  },
  timerPillTxt: { fontSize: 13, fontWeight: '700', color: colors.dark },

  cartRow: { flexDirection: 'row', gap: 12 },
  cartImgBox: {
    width: 72, height: 72, borderRadius: 12, backgroundColor: '#fff',
    borderWidth: 1, borderColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center', padding: 6,
  },
  cartImg: { width: '100%', height: '100%' },
  cartTitle: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.dark, lineHeight: 19 },
  cartUnitPrice: { fontSize: 12, color: colors.muted, marginTop: 3, marginBottom: 8 },
  cartBottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cartLineTotal: { fontSize: 15, fontWeight: '800', color: colors.dark },

  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLbl: { fontSize: 14, fontWeight: '700', color: colors.muted },
  summaryTotal: { fontSize: 20, fontWeight: '800', color: colors.dark },
  summaryDivider: { height: 1, backgroundColor: colors.border, marginVertical: 10 },
  checkoutItem: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 5 },
  checkoutItemName: { flex: 1, fontSize: 13, color: colors.ink, fontWeight: '600' },
  checkoutItemPrice: { fontSize: 13, color: colors.dark, fontWeight: '700' },

  radioCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 11, backgroundColor: '#fff',
    borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1.2, borderColor: colors.border,
  },
  radioCardActive: { borderColor: colors.green, backgroundColor: '#f4fbf7' },
  fulfillmentGrid: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  fulfillmentCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 13,
    borderWidth: 1.2, borderColor: colors.border, minWidth: 0,
  },
  fulfillmentCardActive: { borderColor: colors.green, backgroundColor: '#f4fbf7' },
  fulfillmentTitle: { fontSize: 14, fontWeight: '800', color: colors.dark, marginTop: 7 },
  fulfillmentSub: { fontSize: 11, color: colors.muted, lineHeight: 16, marginTop: 3 },
  addrLine: { fontSize: 14, fontWeight: '700', color: colors.dark, marginBottom: 2 },
  radioSub: { fontSize: 12, color: colors.muted, lineHeight: 18 },
  termsRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 8 },
  termsTxt: { flex: 1, fontSize: 13, color: colors.ink, fontWeight: '600' },

  profileHero: {
    backgroundColor: colors.dark, paddingTop: TOP_INSET + 6, paddingBottom: 30,
    paddingHorizontal: 20, alignItems: 'center', borderBottomLeftRadius: 26, borderBottomRightRadius: 26,
  },
  profileAvatar: {
    width: 64, height: 64, borderRadius: 20, backgroundColor: colors.mint,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  profileAvatarTxt: { fontSize: 22, fontWeight: '800', color: colors.dark },
  profileName: { color: '#fff', fontSize: 20, fontWeight: '800' },
  profileEmail: { color: '#bbf7d0', fontSize: 12, marginTop: 4, textAlign: 'center' },
  aboutPills: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12 },
  aboutPill: { backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16 },
  aboutPillTxt: { color: '#d1fae5', fontSize: 11, fontWeight: '700' },
  highlightGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 8 },
  highlightCard: { width: '48.4%', borderRadius: 16, padding: 14 },
  highlightIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  highlightLabel: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  highlightSub: { fontSize: 11, color: colors.muted },

  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  menuRowBorder: { borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  menuIcon: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: colors.pale,
    alignItems: 'center', justifyContent: 'center',
  },
  menuTitle: { fontSize: 14, fontWeight: '700', color: colors.dark },
  menuSub: { fontSize: 11, color: colors.muted, marginTop: 2 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 14 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerTxt: { fontSize: 10, fontWeight: '800', color: '#94a3b8', letterSpacing: 0.8 },

  iconPill: {
    width: 34, height: 34, borderRadius: 10, backgroundColor: '#f8fafc',
    borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center',
  },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusPillTxt: { fontSize: 11, fontWeight: '800' },
  orderCard: { padding: 14, marginBottom: 10 },
  orderTopRow: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start',
    justifyContent: 'space-between', gap: 8, marginBottom: 12,
  },
  orderIdentity: { flexGrow: 1, flexShrink: 1, minWidth: 150 },
  orderKicker: { fontSize: 12, fontWeight: '800', color: colors.dark, letterSpacing: 0.2 },
  orderDate: { fontSize: 11, color: colors.muted, marginTop: 3 },
  orderSummary: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  orderIconBox: {
    width: 42, height: 42, borderRadius: 12, backgroundColor: colors.pale,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  orderItemTitle: { flexShrink: 1, fontSize: 13, lineHeight: 18, fontWeight: '700', color: colors.ink },
  orderItemMeta: { fontSize: 11, color: colors.muted, marginTop: 2 },
  orderTotal: { fontSize: 15, fontWeight: '800', color: colors.dark, flexShrink: 0, marginLeft: 4 },
  orderFooter: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
    justifyContent: 'space-between', gap: 8, paddingTop: 12, marginTop: 12,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  paymentStatus: { flexDirection: 'row', alignItems: 'center', gap: 5, flexGrow: 1, flexShrink: 1, minWidth: 145 },
  paymentStatusTxt: { fontSize: 12, fontWeight: '700', color: colors.muted, flexShrink: 1 },
  orderDetailsBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 4 },
  orderDetailsBtnTxt: { fontSize: 12, fontWeight: '800', color: colors.green },

  policyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  policyLink: { fontSize: 12, fontWeight: '700', color: colors.green },

  // Dark green footer
  footer: {
    backgroundColor: colors.dark, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 34,
    marginTop: 24, borderTopLeftRadius: 24, borderTopRightRadius: 24,
  },
  footerHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  footerLogoBox: {
    width: 36, height: 36, borderRadius: 11, backgroundColor: colors.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  footerBrand: { color: '#fff', fontSize: 17, fontWeight: '800' },
  footerSub: { color: '#a7f3d0', fontSize: 10, fontWeight: '600', marginTop: 1 },
  footerDesc: { color: '#bbf7d0', fontSize: 12, lineHeight: 18, marginBottom: 20 },
  footerCols: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  footerColTitle: { color: '#fff', fontSize: 13, fontWeight: '800', marginBottom: 10 },
  footerLink: { color: colors.mint, fontSize: 12, marginBottom: 8 },
  footerContact: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  footerBottom: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)', paddingTop: 14 },
  footerCopy: { color: '#86efac', fontSize: 11, textAlign: 'center' },

  // Today's Promotions banner
  promoBanner: {
    borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', minHeight: 132,
  },
  promoPill: {
    backgroundColor: 'rgba(255,255,255,0.14)', alignSelf: 'flex-start',
    paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20, marginBottom: 8,
  },
  promoPillTxt: { color: '#fff', fontSize: 10, fontWeight: '600' },
  promoTitle: { fontSize: 15, fontWeight: '800', lineHeight: 22, marginBottom: 12 },
  promoBtn: {
    borderWidth: 1, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 5,
  },
  promoBtnTxt: { fontSize: 12, fontWeight: '700' },
  promoCircle: {
    width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', marginLeft: 12,
  },
  promoDots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10, marginBottom: 4 },
  promoDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#cbd5e1' },
  promoDotActive: { width: 18, backgroundColor: colors.green },

  // Redesigned About Us sections
  aboutHero: {
    backgroundColor: colors.dark, paddingBottom: 28, alignItems: 'center', paddingHorizontal: 20,
  },
  aboutLogoRing: {
    width: 76, height: 76, borderRadius: 38, borderWidth: 2, borderColor: 'rgba(168,238,200,0.3)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  aboutLogoBox: {
    width: 60, height: 60, borderRadius: 20, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
  },
  aboutHeroTitle: { color: '#fff', fontSize: 24, fontWeight: '800', letterSpacing: -0.4, textAlign: 'center' },
  aboutCompanyLine: { color: colors.mint, fontSize: 13, fontWeight: '700', marginTop: 3, marginBottom: 6, textAlign: 'center' },
  aboutHeroSub: { color: 'rgba(255,255,255,0.68)', fontSize: 12, textAlign: 'center', lineHeight: 18, marginBottom: 18 },
  aboutStatsRow: { flexDirection: 'row', gap: 8, marginBottom: 14, width: '100%' },
  aboutStatCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.09)', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center' },
  aboutStatNum: { color: colors.mint, fontSize: 17, fontWeight: '800' },
  aboutStatLbl: { color: 'rgba(255,255,255,0.6)', fontSize: 10, marginTop: 2 },
  aboutCard: {
    backgroundColor: '#fff', marginHorizontal: 14, marginTop: 14, borderRadius: 18, padding: 18,
    borderWidth: 1, borderColor: '#e5ece8',
  },
  aboutKickerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  aboutDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.green },
  aboutKicker: { fontSize: 10, fontWeight: '800', color: colors.green, letterSpacing: 1 },
  aboutCardTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a', marginBottom: 10 },
  aboutBody: { fontSize: 13.5, color: '#475569', lineHeight: 21 },

  serveSection: { backgroundColor: colors.dark, marginTop: 14, paddingBottom: 20 },
  serveHeader: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 14 },
  serveTitle: { fontSize: 20, fontWeight: '800', color: '#fff', marginBottom: 4 },
  serveSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.65)', lineHeight: 18 },
  customerGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 10 },
  customerCard: { borderRadius: 16, padding: 13 },
  customerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, gap: 6 },
  customerIconBox: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  customerTag: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 20, maxWidth: '64%' },
  customerTagTxt: { fontSize: 8.5, fontWeight: '700' },
  customerLabel: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  customerSub: { fontSize: 11, color: '#64748b', lineHeight: 15 },
  customerAccentLine: { height: 2, borderRadius: 2, marginTop: 10 },
  serveCta: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 14,
    marginTop: 16, backgroundColor: colors.green, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, gap: 8,
  },
  serveCtaLeft: { flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 },
  serveCtaTxt: { fontSize: 11.5, color: '#fff', fontWeight: '600', flex: 1, lineHeight: 16 },
  serveCtaBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.mint,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
  },
  serveCtaBtnTxt: { fontSize: 12, fontWeight: '800', color: colors.dark },

  mapCard: { borderRadius: 14, overflow: 'hidden', marginBottom: 12, borderWidth: 1, borderColor: '#dcece3' },
  mapBg: { height: 190, backgroundColor: '#e8f5ee', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  mapRoadH: { position: 'absolute', left: 0, right: 0, top: '48%', height: 10, backgroundColor: '#fff', opacity: 0.8 },
  mapRoadV: { position: 'absolute', top: 0, bottom: 0, left: '48%', width: 10, backgroundColor: '#fff', opacity: 0.8 },
  mapRoadH2: { position: 'absolute', left: 0, right: 0, top: '72%', height: 5, backgroundColor: '#fff', opacity: 0.5 },
  mapRoadV2: { position: 'absolute', top: 0, bottom: 0, left: '25%', width: 5, backgroundColor: '#fff', opacity: 0.5 },
  mapPinWrap: { alignItems: 'center', zIndex: 5, marginBottom: 24 },
  mapPulse: { position: 'absolute', width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(27,122,78,0.16)', top: -6 },
  mapPinOuter: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(27,122,78,0.25)', alignItems: 'center', justifyContent: 'center' },
  mapPinInner: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  mapLabelCard: {
    position: 'absolute', bottom: 34, flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  mapLabelName: { fontSize: 11, fontWeight: '800', color: colors.dark },
  mapLabelAddr: { fontSize: 9.5, color: '#64748b' },
  mapOpenPill: {
    position: 'absolute', bottom: 8, right: 8, flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(13,61,42,0.82)', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4,
  },
  mapOpenTxt: { color: '#fff', fontSize: 10, fontWeight: '700' },
  mapBtns: { flexDirection: 'row', gap: 10 },
  mapBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: '#EBF7EE', borderRadius: 10, paddingVertical: 10, borderWidth: 1, borderColor: '#dcfce7',
  },
  mapBtnTxt: { fontSize: 12, color: colors.green, fontWeight: '700' },
  mapBtnWhatsapp: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: '#f0fdf4', borderRadius: 10, paddingVertical: 10, borderWidth: 1, borderColor: '#dcfce7',
  },
  mapBtnWhatsappTxt: { fontSize: 12, color: '#25D366', fontWeight: '700' },

  contactBox: { borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: '#eef2f0', marginTop: 4 },
  contactRow: { flexDirection: 'row', alignItems: 'center', padding: 13, gap: 12, backgroundColor: '#fff' },
  contactRowBorder: { borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  contactIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  contactLabel: { fontSize: 11, color: '#94a3b8', fontWeight: '500', marginBottom: 2 },
  contactValue: { fontSize: 13, fontWeight: '700', color: '#1e293b' },

  msgFormCard: {
    backgroundColor: '#f8fafc', borderRadius: 14, padding: 14, marginTop: 12,
    borderWidth: 1, borderColor: '#e5ece8',
  },
  whatsappSendBtn: {
    backgroundColor: '#25D366', borderRadius: 13, height: 50,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4,
  },
  whatsappSendTxt: { color: '#fff', fontSize: 15, fontWeight: '800' },
  aboutFooterNote: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#f0fdf4',
    borderRadius: 12, padding: 13, marginHorizontal: 14, marginTop: 14, borderWidth: 1, borderColor: '#dcfce7',
  },
  aboutFooterNoteTxt: { flex: 1, fontSize: 12, color: '#15803d', lineHeight: 18 },
  aboutVersion: { textAlign: 'center', fontSize: 11, color: '#94a3b8', marginTop: 12 },
});
