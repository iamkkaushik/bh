import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Dimensions, ScrollView, TextInput,
  Platform, StatusBar, PermissionsAndroid,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import * as Location from 'expo-location';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 36) / 2;
const GREEN = '#1B7A4E';
const DARK  = '#0D3D2A';
const API   = 'https://api.bhadracottage.in';

function fixImageUrl(url) {
  if (!url) return null;
  return url.replace(/^http:\/\//i, 'https://');
}

function getProductImage(item) {
  if (!item) return null;
  const raw = Array.isArray(item.images) && item.images.length > 0
    ? item.images[0]
    : item.image || null;
  return fixImageUrl(raw);
}

function extractProducts(json) {
  if (!json) return [];
  if (Array.isArray(json.data)) return json.data;
  if (Array.isArray(json.products)) return json.products;
  if (Array.isArray(json)) return json;
  if (json.data && Array.isArray(json.data.products)) return json.data.products;
  return [];
}

const toTitleCase = (str) => {
  if (!str) return '';
  const upper = (str.match(/[A-Z]/g) || []).length;
  const alpha = (str.replace(/[^a-zA-Z]/g, '') || '').length;
  if (alpha === 0 || upper / alpha < 0.6) return str;
  return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
};

const getPricing = (item) => {
  const rawSale  = parseFloat(item.salePrice || 0);
  const rawPrice = parseFloat(item.price || 0);
  const selling  = rawSale > 0 ? rawSale : rawPrice;
  const hasDisc  = rawSale > 0 && rawPrice > rawSale;
  const idStr    = String(item._id || '123');
  const fakePct  = (idStr.charCodeAt(0) + idStr.charCodeAt(idStr.length - 1)) % 11 + 5;
  const pct      = hasDisc ? Math.round(((rawPrice - rawSale) / rawPrice) * 100) : fakePct;
  const original = hasDisc ? rawPrice : selling / (1 - fakePct / 100);
  return { selling, original: parseFloat(original), pct };
};

// ── Static data ───────────────────────────────────────────────────────────────
const CATEGORIES = [
  { label: 'Plates',     color: '#EBF7EE', icon: 'restaurant-outline',   id: 'buffet plates' },
  { label: 'Glasses',    color: '#E1F5EE', icon: 'wine-outline',          id: 'wine glass' },
  { label: 'Cups',       color: '#EAF3DE', icon: 'cafe-outline',          id: 'paper cups' },
  { label: 'Cutlery',    color: '#FAEEDA', icon: 'cut-outline',           id: 'bio spoons' },
  { label: 'Bowls',      color: '#EEEDFE', icon: 'nutrition-outline',     id: 'bio bowls' },
  { label: 'Boxes',      color: '#FCEBEB', icon: 'cube-outline',          id: 'meal tray' },
  { label: 'Containers', color: '#E6F1FB', icon: 'archive-outline',       id: 'plastic container' },
  { label: 'Trays',      color: '#F1EFE8', icon: 'grid-outline',          id: 'meal tray' },
  { label: 'Tissues',    color: '#FBEAF0', icon: 'document-text-outline', id: 'tissues' },
  { label: 'Dine-in',    color: '#EAF3DE', icon: 'storefront-outline',    id: 'plastic container' },
];

const MATERIALS = [
  { label: 'Bio-Degradable', icon: 'leaf-outline',       color: '#EBF7EE', text: GREEN,    id: 'biodegradable' },
  { label: 'Palm Leaf',      icon: 'flower-outline',     color: '#EAF3DE', text: '#3B6D11',id: 'palmleaf' },
  { label: 'Wood',           icon: 'git-branch-outline', color: '#FAEEDA', text: '#854F0B',id: 'wood' },
  { label: 'Plastics',       icon: 'layers-outline',     color: '#E6F1FB', text: '#185FA5',id: 'conventionalplastic' },
  { label: 'Aluminum',       icon: 'cube-outline',       color: '#f1f5f9', text: '#475569',id: 'aluminum' },
  { label: 'Foam',           icon: 'cloud-outline',      color: '#E1F5EE', text: '#0F6E56',id: 'foam' },
];

const BRANDS = [
  { label: 'Bhadra',    color: '#EBF7EE', text: '#0D5C3A', id: 'bhadra' },
  { label: 'Sarda',     color: '#E1F5EE', text: '#085041', id: 'sarda' },
  { label: 'RR',        color: '#EEEDFE', text: '#26215C', id: 'rr' },
  { label: 'Lotus',     color: '#FAEEDA', text: '#412402', id: 'lotus' },
  { label: 'S.D',       color: '#E6F1FB', text: '#042C53', id: 'sd' },
  { label: 'Chuk',      color: '#EAF3DE', text: '#173404', id: 'chuk' },
  { label: 'Ecopack',   color: '#FBEAF0', text: '#4B1528', id: 'ecopack' },
  { label: 'Pappco',    color: '#C8E8D6', text: '#0D5C3A', id: 'pappco greenwre' },
  { label: 'Paras Eco', color: '#E1F5EE', text: '#04342C', id: 'paras' },
  { label: 'Dove',      color: '#EEEDFE', text: '#26215C', id: 'dove' },
  { label: 'Kalyx',     color: '#FAEEDA', text: '#412402', id: 'talyx' },
];

const BANNERS = [
  { id: 1, bg: '#0D3D2A', tag: '🌿 Eco Week Sale',  title: 'Up to 30% off\non all Bio products',      btn: 'Shop Now',  color: '#A8EEC8' },
  { id: 2, bg: '#1e3a5f', tag: '📦 Bulk Orders',    title: 'Min ₹999 order\nFree Pan India delivery', btn: 'Order Now', color: '#B5D4F4' },
  { id: 3, bg: '#3d1a00', tag: '🎉 New Arrivals',   title: 'Fresh stock of\nPalm Leaf products',      btn: 'Explore',   color: '#FAC775' },
];

const TRUST = [
  { icon: 'car-outline',              title: 'Fast Delivery', sub: 'Pan India' },
  { icon: 'leaf-outline',             title: 'Eco Certified', sub: 'Bio range' },
  { icon: 'shield-checkmark-outline', title: 'Quality',       sub: 'Verified brands' },
  { icon: 'headset-outline',          title: 'Easy Order',    sub: 'Call/online' },
];

// ── Section header ────────────────────────────────────────────────────────────
function SectionHeader({ label, title, onPress }) {
  return (
    <View style={sh.row}>
      <View>
        <Text style={sh.label}>{label}</Text>
        <Text style={sh.title}>{title}</Text>
      </View>
      {onPress && (
        <TouchableOpacity onPress={onPress} style={sh.va}>
          <Text style={sh.vaTxt}>View All</Text>
          <Ionicons name="chevron-forward" size={13} color={GREEN} />
        </TouchableOpacity>
      )}
    </View>
  );
}
const sh = StyleSheet.create({
  row:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingHorizontal: 14, paddingTop: 20, paddingBottom: 10 },
  label: { fontSize: 10, fontWeight: '600', color: GREEN, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 },
  title: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  va:    { flexDirection: 'row', alignItems: 'center', gap: 2 },
  vaTxt: { fontSize: 12, fontWeight: '600', color: GREEN },
});

// ── Product image with fallback ───────────────────────────────────────────────
function ProductImage({ item, style }) {
  const imgUrl = getProductImage(item);
  if (!imgUrl) {
    return (
      <View style={[style, { alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f5f9' }]}>
        <Ionicons name="cube-outline" size={32} color="#d1d5db" />
      </View>
    );
  }
  return (
    <Image
      source={{ uri: imgUrl }}
      style={style}
      contentFit="contain"
      placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
      transition={200}
    />
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [search, setSearch]         = useState('');
  const [bannerIdx, setBannerIdx]   = useState(0);
  const [location, setLocation]     = useState('Detecting location…');
  const [locLoading, setLocLoading] = useState(true);
  const bannerRef = useRef(null);
  const { addToCart, cartItems, updateQuantity, getCartCount } = useCart();

  // ── Fetch products ────────────────────────────────────────────────────────
  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res  = await fetch(`${API}/api/shop/products/get`);
      const json = await res.json();
      const list = extractProducts(json);
      console.log('[HomeScreen] Products loaded:', list.length);
      if (list.length > 0) {
        console.log('[HomeScreen] First product:', list[0].title, '| image:', getProductImage(list[0]));
      }
      setProducts(list);

      // Inside fetchProducts, after setProducts(list)
// if (list.length > 0) {
//   console.log('Sample image URL:', list[0].images?.[0] || list[0].image);
// }
    } catch (err) {
      console.error('[HomeScreen] Fetch error:', err);
      setError('Could not load products. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  // ── Get user location ─────────────────────────────────────────────────────
  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocation('Location permission denied');
        setLocLoading(false);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const [place] = await Location.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      if (place) {
        const parts = [place.street, place.district || place.subregion, place.city].filter(Boolean);
        setLocation(parts.join(', ') || 'Location detected');
      } else {
        setLocation('Location detected');
      }
    } catch {
      setLocation('Enable location for delivery info');
    } finally {
      setLocLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    getLocation();
  }, []);

  // Auto-scroll banners
  useEffect(() => {
    if (!BANNERS.length) return;
    const t = setInterval(() => {
      const next = (bannerIdx + 1) % BANNERS.length;
      bannerRef.current?.scrollTo({ x: next * (width - 28), animated: true });
      setBannerIdx(next);
    }, 4000);
    return () => clearInterval(t);
  }, [bannerIdx]);

  const getCartQty = (id) => cartItems.find((i) => i._id === id)?.quantity ?? 0;
  const cartCount  = getCartCount();
  const featured   = products.slice(0, 8);
  const filtered   = search.trim()
    ? products.filter((p) => (p.title || '').toLowerCase().includes(search.toLowerCase()))
    : [];

  const goToList = (params = {}) => navigation.navigate('ProductList', params);

  // ── Product card ──────────────────────────────────────────────────────────
  const ProductCard = ({ item }) => {
    const isOut = item.totalStock === 0;
    const isLow = !isOut && item.totalStock < 10;
    const qty   = getCartQty(item._id);
    const { selling, original, pct } = getPricing(item);

    return (
      <View style={s.card}>
        <TouchableOpacity activeOpacity={0.9}
          onPress={() => navigation.navigate('ProductDetails', { product: item })}>
          <View style={s.imgBox}>
            <ProductImage item={item} style={s.img} />
            <View style={[s.badge, isOut && { backgroundColor: '#ef4444' }]}>
              <Text style={s.badgeTxt}>{isOut ? 'Out' : `${pct}% off`}</Text>
            </View>
            {isLow && !isOut && (
              <View style={s.lowBadge}><Text style={s.lowTxt}>Only {item.totalStock} left</Text></View>
            )}
          </View>
          <View style={s.cardBody}>
            <Text style={s.cardMeta} numberOfLines={1}>
              {toTitleCase(item.brand || item.category || '')}
            </Text>
            <Text style={s.cardTitle} numberOfLines={2}>{toTitleCase(item.title)}</Text>
            <View style={s.priceRow}>
              <Text style={s.saleP}>₹{parseFloat(selling).toFixed(2)}</Text>
              <Text style={s.origP}>₹{parseFloat(original).toFixed(2)}</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={s.cardFoot}>
          {isOut ? (
            <View style={[s.addBtn, s.addBtnDis]}>
              <Text style={s.addBtnDisTxt}>Out of Stock</Text>
            </View>
          ) : qty > 0 ? (
            <View style={s.stepper}>
              <TouchableOpacity onPress={() => updateQuantity(item._id, 'minus')} style={s.stepBtn}>
                <Ionicons name="remove" size={16} color={GREEN} />
              </TouchableOpacity>
              <Text style={s.stepVal}>{qty}</Text>
              <TouchableOpacity onPress={() => updateQuantity(item._id, 'plus')} style={s.stepBtn}>
                <Ionicons name="add" size={16} color={GREEN} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={s.addBtn} onPress={() => addToCart(item, 1)}>
              <Ionicons name="add" size={16} color="#fff" />
              <Text style={s.addBtnTxt}>Add</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  // ── Loading / error ───────────────────────────────────────────────────────
  if (loading) return (
    <View style={s.container}>
      <View style={s.navbar}>
        <View style={s.navLogo}>
          <View style={s.logoBox}><Ionicons name="leaf-outline" size={16} color="#A8EEC8" /></View>
          <View>
            <Text style={s.logoTitle}>Bhadra Cottage</Text>
            <Text style={s.logoSub}>INDUSTRIES</Text>
          </View>
        </View>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={GREEN} />
        <Text style={{ color: '#9ca3af', marginTop: 12, fontSize: 13 }}>Loading products…</Text>
      </View>
    </View>
  );

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />

      {/* ── NAVBAR ── */}
      <View style={s.navbar}>
        {/* Location row */}
        <View style={s.locationRow}>
          <Ionicons name="location-sharp" size={14} color="#A8EEC8" />
          <Text style={s.locationLabel}>Deliver to</Text>
          <TouchableOpacity style={s.locationWrap} onPress={getLocation}>
            <Text style={s.locationText} numberOfLines={1}>
              {locLoading ? 'Detecting…' : location}
            </Text>
            <Ionicons name="chevron-down" size={12} color="#9FE1CB" />
          </TouchableOpacity>
        </View>

        {/* Logo + icons row */}
        <View style={s.navRow}>
          <View style={s.navLogo}>
            <View style={s.logoBox}><Ionicons name="leaf-outline" size={15} color="#A8EEC8" /></View>
            <View>
              <Text style={s.logoTitle}>Bhadra Cottage</Text>
              <Text style={s.logoSub}>INDUSTRIES</Text>
            </View>
          </View>

          {/* ✅ Cart + Profile icons only */}
          <View style={s.navIcons}>
            <TouchableOpacity style={s.navIcon} onPress={() => navigation.navigate('Cart')}>
              <Ionicons name="cart-outline" size={22} color="#9FE1CB" />
              {cartCount > 0 && (
                <View style={s.cartBadge}>
                  <Text style={s.cartBadgeTxt}>{cartCount > 99 ? '99+' : cartCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={s.navIcon} onPress={() => navigation.navigate('Profile')}>
              <Ionicons name="person-outline" size={22} color="#9FE1CB" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search bar inside navbar (Zepto/Blinkit style) */}
        <TouchableOpacity
          style={s.searchBar}
          onPress={() => goToList({ filterLabel: 'All Products' })}
          activeOpacity={0.85}
        >
          <Ionicons name="search-outline" size={17} color="#9ca3af" style={{ marginRight: 8 }} />
          <Text style={s.searchPlaceholder}>Search products, brands…</Text>
          <View style={s.searchMic}>
            <Ionicons name="mic-outline" size={16} color="#9ca3af" />
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── ERROR STATE ── */}
        {error && (
          <View style={s.errorBanner}>
            <Ionicons name="wifi-outline" size={18} color="#ef4444" />
            <Text style={s.errorTxt}>{error}</Text>
            <TouchableOpacity onPress={fetchProducts} style={s.retrySmall}>
              <Text style={s.retrySmallTxt}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── HERO ── */}
        <View style={s.hero}>
          <View style={s.heroPill}>
            <Ionicons name="leaf-outline" size={10} color="#0D5C3A" />
            <Text style={s.heroPillTxt}>ECO-FRIENDLY DISPOSABLES</Text>
          </View>
          <Text style={s.heroH1}>
            Premium Disposables,{'\n'}<Text style={{ color: GREEN }}>Delivered to You</Text>
          </Text>
          <Text style={s.heroSub}>Min. order ₹999 · Pan India delivery</Text>
          <View style={s.heroStats}>
            {[['100+', 'Brands'], ['2000+', 'Products'], ['40+', 'Years']].map(([n, l]) => (
              <View key={l} style={s.statCard}>
                <Text style={s.statNum}>{n}</Text>
                <Text style={s.statLbl}>{l}</Text>
              </View>
            ))}
          </View>
          <View style={s.heroBtns}>
            <TouchableOpacity style={s.btnG} onPress={() => goToList({ filterLabel: 'All Products' })}>
              <Ionicons name="storefront-outline" size={15} color="#fff" />
              <Text style={s.btnGTxt}>Shop Now</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnO} onPress={() => goToList({ filterLabel: 'All Products' })}>
              <Text style={s.btnOTxt}>View Catalogue</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── TRUST BADGES ── */}
        <View style={s.trustRow}>
          {TRUST.map(({ icon, title, sub }) => (
            <View key={title} style={s.trustItem}>
              <View style={s.trustIcon}><Ionicons name={icon} size={17} color={GREEN} /></View>
              <Text style={s.trustTitle}>{title}</Text>
              <Text style={s.trustSub}>{sub}</Text>
            </View>
          ))}
        </View>

        {/* ── PROMO BANNERS ── */}
        <SectionHeader label="Offers & Deals" title="Today's Promotions" />
        <ScrollView
          horizontal ref={bannerRef}
          showsHorizontalScrollIndicator={false}
          pagingEnabled
          contentContainerStyle={{ paddingHorizontal: 14, gap: 10 }}
          onMomentumScrollEnd={(e) =>
            setBannerIdx(Math.round(e.nativeEvent.contentOffset.x / (width - 28)))
          }
        >
          {BANNERS.map((b) => (
            <View key={b.id} style={[s.banner, { backgroundColor: b.bg, width: width - 28 }]}>
              <View style={{ flex: 1 }}>
                <View style={s.bannerPill}><Text style={s.bannerPillTxt}>{b.tag}</Text></View>
                <Text style={[s.bannerTitle, { color: b.color }]}>{b.title}</Text>
                <TouchableOpacity style={[s.bannerBtn, { borderColor: b.color }]}
                  onPress={() => goToList({ filterLabel: 'All Products' })}>
                  <Text style={[s.bannerBtnTxt, { color: b.color }]}>{b.btn}</Text>
                  <Ionicons name="arrow-forward" size={12} color={b.color} />
                </TouchableOpacity>
              </View>
              <View style={[s.bannerCircle, { backgroundColor: b.color + '22' }]}>
                <Ionicons name="leaf-outline" size={36} color={b.color} />
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={s.dots}>
          {BANNERS.map((_, i) => (
            <View key={i} style={[s.dot, i === bannerIdx && s.dotActive]} />
          ))}
        </View>

        {/* ── CATEGORIES ── */}
        <SectionHeader label="Our Catalogue" title="Shop by Category" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 14, gap: 10 }}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity key={cat.id + cat.label} style={s.catCard}
              onPress={() => goToList({ filterCategory: cat.id, filterLabel: cat.label })}>
              <View style={[s.catImg, { backgroundColor: cat.color }]}>
                <Ionicons name={cat.icon} size={24} color={GREEN} />
              </View>
              <Text style={s.catLabel}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── FEATURED PRODUCTS ── */}
        {products.length === 0 && !error ? (
          <View style={s.noProducts}>
            <Ionicons name="cube-outline" size={44} color="#d1d5db" />
            <Text style={s.noProductsTitle}>No products yet</Text>
            <Text style={s.noProductsSub}>Products added in the admin panel will appear here</Text>
            <TouchableOpacity style={s.retryBtn} onPress={fetchProducts}>
              <Ionicons name="refresh-outline" size={16} color="#fff" />
              <Text style={s.retryTxt}>Refresh</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <SectionHeader label="Hand-picked for you" title="Featured Products"
              onPress={() => goToList({ filterLabel: 'All Products' })} />
            <View style={s.grid}>
              {featured.map((item) => <ProductCard key={item._id} item={item} />)}
            </View>
          </>
        )}

        {/* ── BRANDS ── */}
        <SectionHeader label="Trusted Names" title="Shop by Brand" />
        <View style={s.brandGrid}>
          {BRANDS.map((b) => (
            <TouchableOpacity key={b.id} style={s.brandCard}
              onPress={() => goToList({ filterBrand: b.id, filterLabel: b.label })}>
              <View style={[s.brandAvatar, { backgroundColor: b.color }]}>
                <Text style={[s.brandInitial, { color: b.text }]}>
                  {b.label.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                </Text>
              </View>
              <Text style={s.brandLabel}>{b.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── MATERIALS ── */}
        <SectionHeader label="Filter by Material" title="Shop by Material" />
        <View style={s.materialGrid}>
          {MATERIALS.map((m) => (
            <TouchableOpacity key={m.id}
              style={[s.materialChip, { backgroundColor: m.color, borderColor: m.text + '33' }]}
              onPress={() => goToList({ filterMaterial: m.id, filterLabel: m.label })}>
              <Ionicons name={m.icon} size={14} color={m.text} />
              <Text style={[s.materialTxt, { color: m.text }]}>{m.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── BOTTOM CTA ── */}
        <View style={s.cta}>
          <View>
            <Text style={s.ctaTitle}>Ready for a bulk order?</Text>
            <Text style={s.ctaSub}>Min. ₹999 · T&C Apply · Pan India</Text>
          </View>
          <TouchableOpacity style={s.ctaBtn}>
            <Ionicons name="call-outline" size={16} color="#fff" />
            <Text style={s.ctaBtnTxt}>Call Now</Text>
          </TouchableOpacity>
        </View>

        {/* ── FOOTER ── */}
        <View style={s.footer}>
          <View style={s.footerLogo}>
            <View style={s.footerLogoIcon}>
              <Ionicons name="leaf" size={16} color="#A8EEC8" />
            </View>
            <Text style={s.footerBrand}>Bhadra Cottage Industries</Text>
          </View>
          <Text style={s.footerDesc}>
            India's trusted wholesale eco-friendly disposables supplier. Quality products for every business.
          </Text>
          <View style={s.footerDivider} />
          <View style={s.footerLinks}>
            <Text style={s.footerLink}>About Us</Text>
            <Text style={s.footerDot}>·</Text>
            <Text style={s.footerLink}>Contact</Text>
            <Text style={s.footerDot}>·</Text>
            <Text style={s.footerLink}>Privacy Policy</Text>
            <Text style={s.footerDot}>·</Text>
            <Text style={s.footerLink}>Terms</Text>
          </View>
          <Text style={s.footerContact}>📞 +91 93918 59517  ·  Min. order ₹999</Text>
          <Text style={s.footerCopy}>© 2025 Bhadra Cottage Industries. All rights reserved.</Text>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#f8fafc' },

  // Navbar
  navbar:          { backgroundColor: DARK, paddingHorizontal: 14, paddingTop: Platform.OS === 'ios' ? 50 : 36, paddingBottom: 12 },
  locationRow:     { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 },
  locationLabel:   { fontSize: 11, color: '#6FD4A0', fontWeight: '500' },
  locationWrap:    { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText:    { flex: 1, fontSize: 12, color: '#fff', fontWeight: '500' },
  navRow:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  navLogo:         { flexDirection: 'row', alignItems: 'center', gap: 9 },
  logoBox:         { width: 30, height: 30, borderRadius: 8, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' },
  logoTitle:       { fontSize: 14, fontWeight: '600', color: '#fff', lineHeight: 18 },
  logoSub:         { fontSize: 7.5, color: '#6FD4A0', letterSpacing: 0.12 },
  navIcons:        { flexDirection: 'row', gap: 6 },
  navIcon:         { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  cartBadge:       { position: 'absolute', top: -3, right: -3, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: '#f59e0b', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, borderWidth: 1.5, borderColor: DARK },
  cartBadgeTxt:    { color: '#fff', fontSize: 8, fontWeight: '800' },

  // Search bar inside navbar
  searchBar:       { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, height: 42 },
  searchPlaceholder:{ flex: 1, fontSize: 14, color: '#9ca3af' },
  searchMic:       { padding: 4 },

  // Error banner
  errorBanner:     { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FEE2E2', margin: 12, borderRadius: 12, padding: 12 },
  errorTxt:        { flex: 1, fontSize: 12, color: '#ef4444' },
  retrySmall:      { backgroundColor: '#ef4444', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  retrySmallTxt:   { color: '#fff', fontSize: 11, fontWeight: '600' },

  // Hero
  hero:            { backgroundColor: '#EBF7EE', padding: 18, paddingTop: 22 },
  heroPill:        { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#C8E8D6', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 10 },
  heroPillTxt:     { fontSize: 9, color: '#0D5C3A', fontWeight: '700', letterSpacing: 0.6 },
  heroH1:          { fontSize: 22, fontWeight: '700', color: DARK, lineHeight: 30, marginBottom: 5 },
  heroSub:         { fontSize: 12, color: '#3D7A58', marginBottom: 14 },
  heroStats:       { flexDirection: 'row', gap: 8, marginBottom: 14 },
  statCard:        { flex: 1, backgroundColor: '#fff', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 0.5, borderColor: '#C8E8D6' },
  statNum:         { fontSize: 16, fontWeight: '700', color: GREEN },
  statLbl:         { fontSize: 10, color: '#6B9E80', marginTop: 1 },
  heroBtns:        { flexDirection: 'row', gap: 10 },
  btnG:            { backgroundColor: GREEN, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  btnGTxt:         { color: '#fff', fontSize: 13, fontWeight: '600' },
  btnO:            { borderWidth: 1.5, borderColor: GREEN, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  btnOTxt:         { color: GREEN, fontSize: 13, fontWeight: '600' },

  // Trust
  trustRow:        { flexDirection: 'row', padding: 12, gap: 8 },
  trustItem:       { flex: 1, backgroundColor: '#fff', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 0.5, borderColor: '#e5e7eb' },
  trustIcon:       { width: 30, height: 30, borderRadius: 9, backgroundColor: '#EBF7EE', alignItems: 'center', justifyContent: 'center', marginBottom: 5 },
  trustTitle:      { fontSize: 10, fontWeight: '600', color: '#1f2937', textAlign: 'center' },
  trustSub:        { fontSize: 9, color: '#6b7280', marginTop: 1, textAlign: 'center' },

  // Banners
  banner:          { borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', height: 130 },
  bannerPill:      { backgroundColor: 'rgba(255,255,255,0.14)', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, marginBottom: 8 },
  bannerPillTxt:   { color: '#fff', fontSize: 10, fontWeight: '500' },
  bannerTitle:     { fontSize: 15, fontWeight: '700', lineHeight: 22, marginBottom: 12 },
  bannerBtn:       { borderWidth: 1, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 5 },
  bannerBtnTxt:    { fontSize: 12, fontWeight: '600' },
  bannerCircle:    { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
  dots:            { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 10 },
  dot:             { width: 6, height: 6, borderRadius: 3, backgroundColor: '#d1d5db' },
  dotActive:       { width: 18, backgroundColor: GREEN },

  // Categories
  catCard:         { width: 84, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', borderWidth: 0.5, borderColor: '#e5e7eb' },
  catImg:          { height: 60, alignItems: 'center', justifyContent: 'center' },
  catLabel:        { fontSize: 11, fontWeight: '500', color: '#1f2937', padding: 7, textAlign: 'center' },

  // Products grid
  noProducts:      { alignItems: 'center', padding: 32, margin: 14, backgroundColor: '#fff', borderRadius: 16, borderWidth: 0.5, borderColor: '#e5e7eb' },
  noProductsTitle: { fontSize: 16, fontWeight: '700', color: '#1f2937', marginTop: 12, marginBottom: 4 },
  noProductsSub:   { fontSize: 13, color: '#9ca3af', textAlign: 'center', marginBottom: 16 },
  retryBtn:        { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: GREEN, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  retryTxt:        { color: '#fff', fontSize: 14, fontWeight: '600' },
  grid:            { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 10, gap: 10 },
  card:            { width: CARD_WIDTH, backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', borderWidth: 0.5, borderColor: '#f1f5f9', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6 },
  imgBox:          { height: 130, backgroundColor: '#f7f6f2', position: 'relative' },
  img:             { width: '100%', height: '100%' },
  badge:           { position: 'absolute', top: 8, left: 8, backgroundColor: GREEN, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 20 },
  badgeTxt:        { color: '#fff', fontSize: 10, fontWeight: '600' },
  lowBadge:        { position: 'absolute', bottom: 6, left: 6, backgroundColor: '#FFF7ED', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 20 },
  lowTxt:          { color: '#f97316', fontSize: 9, fontWeight: '600' },
  cardBody:        { paddingHorizontal: 10, paddingTop: 10, paddingBottom: 6 },
  cardMeta:        { fontSize: 10, color: '#9ca3af', marginBottom: 3 },
  cardTitle:       { fontSize: 12, fontWeight: '500', color: '#1f2937', lineHeight: 17, marginBottom: 5, height: 34 },
  priceRow:        { flexDirection: 'row', alignItems: 'center', gap: 5 },
  saleP:           { fontSize: 14, fontWeight: '700', color: GREEN },
  origP:           { fontSize: 11, color: '#9ca3af', textDecorationLine: 'line-through' },
  cardFoot:        { paddingHorizontal: 10, paddingBottom: 10 },
  addBtn:          { backgroundColor: GREEN, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 34, borderRadius: 9, gap: 4 },
  addBtnTxt:       { color: '#fff', fontSize: 13, fontWeight: '700' },
  addBtnDis:       { backgroundColor: '#f1f5f9' },
  addBtnDisTxt:    { color: '#9ca3af', fontSize: 12, fontWeight: '500' },
  stepper:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 34, borderRadius: 9, borderWidth: 1.5, borderColor: GREEN, backgroundColor: '#fff', overflow: 'hidden' },
  stepBtn:         { width: 34, height: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: '#EBF7EE' },
  stepVal:         { fontSize: 14, fontWeight: '700', color: DARK },

  // Brands
  brandGrid:       { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 8 },
  brandCard:       { width: (width - 56) / 4, backgroundColor: '#fff', borderRadius: 12, padding: 10, alignItems: 'center', gap: 6, borderWidth: 0.5, borderColor: '#e5e7eb' },
  brandAvatar:     { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  brandInitial:    { fontSize: 13, fontWeight: '700' },
  brandLabel:      { fontSize: 10, fontWeight: '500', color: '#374151', textAlign: 'center' },

  // Materials
  materialGrid:    { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 8, marginBottom: 8 },
  materialChip:    { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 24, borderWidth: 1 },
  materialTxt:     { fontSize: 12, fontWeight: '600' },

  // CTA
  cta:             { backgroundColor: DARK, margin: 14, borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ctaTitle:        { fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 3 },
  ctaSub:          { fontSize: 11, color: '#6FD4A0' },
  ctaBtn:          { backgroundColor: GREEN, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  ctaBtnTxt:       { color: '#fff', fontSize: 13, fontWeight: '600' },

  // Footer
  footer:          { backgroundColor: DARK, marginTop: 8, padding: 20 },
  footerLogo:      { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  footerLogoIcon:  { width: 28, height: 28, borderRadius: 7, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' },
  footerBrand:     { fontSize: 13, fontWeight: '600', color: '#fff' },
  footerDesc:      { fontSize: 12, color: 'rgba(255,255,255,0.6)', lineHeight: 18, marginBottom: 14 },
  footerDivider:   { height: 0.5, backgroundColor: 'rgba(255,255,255,0.15)', marginBottom: 14 },
  footerLinks:     { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 10 },
  footerLink:      { fontSize: 12, color: '#9FE1CB', fontWeight: '500' },
  footerDot:       { fontSize: 12, color: 'rgba(255,255,255,0.3)' },
  footerContact:   { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 8 },
  footerCopy:      { fontSize: 11, color: 'rgba(255,255,255,0.35)' },
});