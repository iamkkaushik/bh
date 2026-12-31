import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
  TouchableOpacity, StatusBar, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const GREEN = '#1B7A4E';
const DARK  = '#0D3D2A';
const API   = 'https://api.bhadracottage.in';

const STATUS_CONFIG = {
  delivered:  { color: '#15803d', bg: '#dcfce7', icon: 'checkmark-circle',  label: 'Delivered' },
  processing: { color: '#b45309', bg: '#fef3c7', icon: 'time-outline',       label: 'Processing' },
  shipped:    { color: '#0369a1', bg: '#dbeafe', icon: 'car-outline',         label: 'Shipped' },
  cancelled:  { color: '#dc2626', bg: '#fee2e2', icon: 'close-circle',        label: 'Cancelled' },
  pending:    { color: '#7c3aed', bg: '#ede9fe', icon: 'hourglass-outline',   label: 'Pending' },
  confirmed:  { color: '#0369a1', bg: '#dbeafe', icon: 'bag-check-outline',   label: 'Confirmed' },
};

function getStatusCfg(status) {
  return STATUS_CONFIG[status?.toLowerCase()] || STATUS_CONFIG.pending;
}

function fmtDate(d) {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  } catch { return ''; }
}

const FILTER_TABS = ['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function MyOrdersScreen({ navigation }) {
  const [orders,    setOrders]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [errorMsg,  setErrorMsg]  = useState(null);
  const [filter,    setFilter]    = useState('all');
  const [debugInfo, setDebugInfo] = useState('');

  // MyOrdersScreen.js  — replace fetchOrders + useFocusEffect block

const fetchOrders = useCallback(() => {
  // ← NOT async here. useFocusEffect must receive a sync callback.
  async function run() {
    setLoading(true);
    setErrorMsg(null);
    setDebugInfo('');

    try {
      const str = await AsyncStorage.getItem('userData');
      if (!str) { setErrorMsg('not_logged_in'); setLoading(false); return; }

      let user;
      try { user = JSON.parse(str); } catch { setErrorMsg('not_logged_in'); setLoading(false); return; }

      const userId = user?._id || user?.id || user?.userId || user?.user_id;
      if (!userId) {
        setDebugInfo(`User object keys: ${Object.keys(user || {}).join(', ')}`);
        setErrorMsg('no_user_id'); setLoading(false); return;
      }

      const url = `${API}/api/shop/order/list/${userId}`;
      const res  = await fetch(url, { method: 'GET', headers: { 'Accept': 'application/json' } });
      const text = await res.text();

      let data;
      try { data = JSON.parse(text); } catch {
        setErrorMsg('bad_response'); setDebugInfo(`HTTP ${res.status} — invalid JSON`);
        setLoading(false); return;
      }

      // ✅ Treat 404 + "No orders found" as empty list, NOT an error
      if (
        res.status === 404 ||
        (data?.success === false &&
          (data?.message?.toLowerCase().includes('no orders') ||
           data?.message?.toLowerCase().includes('not found')))
      ) {
        setOrders([]);
        setLoading(false);
        return;
      }

      let list = [];
      if (Array.isArray(data))             list = data;
      else if (Array.isArray(data.data))   list = data.data;
      else if (Array.isArray(data.orders)) list = data.orders;
      else if (data.success === false) {
        setErrorMsg('api_error'); setDebugInfo(data.message || 'API returned success: false');
        setLoading(false); return;
      }

      setOrders(list);
    } catch (err) {
      setErrorMsg('network'); setDebugInfo(err?.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  run(); // call it immediately — no return value = no Promise leak
}, []);

useFocusEffect(fetchOrders);

  // ── Filter ──────────────────────────────────────────────────────────────
  const filtered = filter === 'all'
    ? orders
    : orders.filter(o => o.orderStatus?.toLowerCase() === filter);

  // ── Render order card ───────────────────────────────────────────────────
  const renderOrder = ({ item }) => {
    const cfg     = getStatusCfg(item.orderStatus);
    const date    = fmtDate(item.orderDate || item.orderUpdateDate || item.createdAt);
    const orderId = (item._id || '').slice(-8).toUpperCase();
    const count   = item.cartItems?.length || 0;
    const total   = parseFloat(item.totalAmount || 0).toFixed(2);

    return (
      <View style={s.card}>
        <View style={s.cardHead}>
          <View>
            <Text style={s.orderId}>Order #{orderId}</Text>
            {date ? <Text style={s.date}>{date}</Text> : null}
          </View>
          <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
            <Ionicons name={cfg.icon} size={12} color={cfg.color} />
            <Text style={[s.statusTxt, { color: cfg.color }]}>{cfg.label}</Text>
          </View>
        </View>

        {item.cartItems?.length > 0 && (
          <View style={s.itemsWrap}>
            {item.cartItems.slice(0, 3).map((ci, idx) => (
              <View key={idx} style={s.itemRow}>
                <View style={s.itemDot} />
                <Text style={s.itemName} numberOfLines={1}>
                  {ci.title || ci.productId || 'Product'} × {ci.quantity || 1}
                </Text>
                <Text style={s.itemPrice}>
                  ₹{(parseFloat(ci.price || 0) * (ci.quantity || 1)).toFixed(2)}
                </Text>
              </View>
            ))}
            {item.cartItems.length > 3 && (
              <Text style={s.moreItems}>+{item.cartItems.length - 3} more items</Text>
            )}
          </View>
        )}

        {item.addressInfo && (
          <View style={s.addressRow}>
            <Ionicons name="location-outline" size={13} color="#9ca3af" />
            <Text style={s.addressTxt} numberOfLines={1}>
              {[item.addressInfo.street, item.addressInfo.city, item.addressInfo.pincode]
                .filter(Boolean).join(', ')}
            </Text>
          </View>
        )}

        <View style={s.divider} />

        <View style={s.cardFoot}>
          <View style={s.footLeft}>
            <Text style={s.footCount}>{count} item{count !== 1 ? 's' : ''}</Text>
            {item.paymentMethod && (
              <View style={s.payBadge}>
                <Text style={s.payTxt}>{item.paymentMethod}</Text>
              </View>
            )}
          </View>
          <Text style={s.total}>₹{total}</Text>
        </View>
      </View>
    );
  };

  // ── Loading ─────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={GREEN} />
        <Text style={s.loadTxt}>Loading your orders…</Text>
      </View>
    );
  }

  // ── Not logged in ────────────────────────────────────────────────────────
  if (errorMsg === 'not_logged_in') {
    return (
      <View style={s.center}>
        <View style={s.iconWrap}>
          <Ionicons name="person-outline" size={40} color="#9ca3af" />
        </View>
        <Text style={s.errorTitle}>Please sign in</Text>
        <Text style={s.errorSub}>You need to be logged in to view your orders.</Text>
        <TouchableOpacity style={s.primaryBtn}
          onPress={() => navigation.navigate('Tabs', { screen: 'Profile' })}>
          <Text style={s.primaryBtnTxt}>Go to Profile</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── No user ID found (debug helper) ─────────────────────────────────────
  if (errorMsg === 'no_user_id') {
    return (
      <View style={s.center}>
        <View style={s.iconWrap}>
          <Ionicons name="bug-outline" size={40} color="#f97316" />
        </View>
        <Text style={s.errorTitle}>Account issue</Text>
        <Text style={s.errorSub}>
          Could not find your user ID. Please sign out and sign in again.
        </Text>
        {debugInfo ? <Text style={s.debugTxt}>{debugInfo}</Text> : null}
        <TouchableOpacity style={s.primaryBtn}
          onPress={() => navigation.navigate('Tabs', { screen: 'Profile' })}>
          <Text style={s.primaryBtnTxt}>Go to Profile</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Network / API error ──────────────────────────────────────────────────
  if (errorMsg === 'network' || errorMsg === 'bad_response' || errorMsg === 'api_error') {
    return (
      <View style={s.center}>
        <View style={s.iconWrap}>
          <Ionicons name="cloud-offline-outline" size={40} color="#9ca3af" />
        </View>
        <Text style={s.errorTitle}>Could not load orders</Text>
        <Text style={s.errorSub}>
          {errorMsg === 'network'
            ? 'Check your internet connection and try again.'
            : errorMsg === 'api_error'
            ? debugInfo || 'The server returned an error.'
            : 'Received an unexpected response from the server.'}
        </Text>
        {debugInfo && errorMsg !== 'api_error' ? (
          <Text style={s.debugTxt}>{debugInfo}</Text>
        ) : null}
        <TouchableOpacity style={s.primaryBtn} onPress={fetchOrders}>
          <Ionicons name="refresh-outline" size={16} color="#fff" />
          <Text style={s.primaryBtnTxt}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── No orders yet ────────────────────────────────────────────────────────
  if (orders.length === 0) {
    return (
      <View style={s.center}>
        <View style={[s.iconWrap, { backgroundColor: '#EBF7EE' }]}>
          <Ionicons name="cube-outline" size={40} color="#A8EEC8" />
        </View>
        <Text style={s.errorTitle}>No orders yet</Text>
        <Text style={s.errorSub}>When you place an order, it will appear here.</Text>
        <TouchableOpacity style={s.primaryBtn}
          onPress={() => navigation.navigate('Tabs', { screen: 'Home' })}>
          <Ionicons name="storefront-outline" size={16} color="#fff" />
          <Text style={s.primaryBtnTxt}>Start Shopping</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Orders list ──────────────────────────────────────────────────────────
  return (
    <View style={s.container}>
      <StatusBar barStyle="dark-content" />

      {/* Filter tabs */}
      <View style={s.tabBarWrap}>
        <FlatList
          data={FILTER_TABS}
          keyExtractor={t => t}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12, gap: 8, paddingVertical: 10 }}
          renderItem={({ item: tab }) => {
            const cnt = tab === 'all'
              ? orders.length
              : orders.filter(o => o.orderStatus?.toLowerCase() === tab).length;
            return (
              <TouchableOpacity
                onPress={() => setFilter(tab)}
                style={[s.tab, filter === tab && s.tabActive]}
              >
                <Text style={[s.tabTxt, filter === tab && s.tabTxtActive]}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  {cnt > 0 ? ` (${cnt})` : ''}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {filtered.length === 0 ? (
        <View style={s.center}>
          <Ionicons name="funnel-outline" size={40} color="#d1d5db" />
          <Text style={s.errorTitle}>No {filter} orders</Text>
          <Text style={s.errorSub}>You have no orders with this status.</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item._id}
          renderItem={renderOrder}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          ListHeaderComponent={
            <Text style={s.listHeader}>
              {filtered.length} order{filtered.length !== 1 ? 's' : ''}
            </Text>
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container:   { flex: 1, backgroundColor: '#f8fafc' },
  center:      { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  loadTxt:     { fontSize: 13, color: '#9ca3af', marginTop: 12 },
  iconWrap:    { width: 80, height: 80, borderRadius: 24, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  errorTitle:  { fontSize: 18, fontWeight: '700', color: '#1f2937', marginBottom: 6, textAlign: 'center' },
  errorSub:    { fontSize: 13, color: '#9ca3af', textAlign: 'center', marginBottom: 20, lineHeight: 20 },
  debugTxt:    { fontSize: 11, color: '#f97316', textAlign: 'center', marginBottom: 16, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  primaryBtn:  { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: GREEN, paddingHorizontal: 24, paddingVertical: 13, borderRadius: 14 },
  primaryBtnTxt:{ color: '#fff', fontSize: 14, fontWeight: '700' },
  tabBarWrap:  { backgroundColor: '#fff', borderBottomWidth: 0.5, borderColor: '#e5e7eb' },
  tab:         { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#f1f5f9' },
  tabActive:   { backgroundColor: GREEN },
  tabTxt:      { fontSize: 12, fontWeight: '500', color: '#6b7280' },
  tabTxtActive:{ color: '#fff', fontWeight: '700' },
  list:        { padding: 14, paddingBottom: 30 },
  listHeader:  { fontSize: 12, fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  card:        { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 0.5, borderColor: '#e5e7eb', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  cardHead:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  orderId:     { fontSize: 15, fontWeight: '700', color: '#0f172a', letterSpacing: 0.3 },
  date:        { fontSize: 11, color: '#9ca3af', marginTop: 3 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  statusTxt:   { fontSize: 11, fontWeight: '700' },
  itemsWrap:   { marginBottom: 10 },
  itemRow:     { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 },
  itemDot:     { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#d1d5db', flexShrink: 0 },
  itemName:    { flex: 1, fontSize: 12, color: '#374151' },
  itemPrice:   { fontSize: 12, fontWeight: '500', color: '#1f2937' },
  moreItems:   { fontSize: 11, color: '#9ca3af', paddingLeft: 13, marginBottom: 4, fontStyle: 'italic' },
  addressRow:  { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 },
  addressTxt:  { flex: 1, fontSize: 12, color: '#9ca3af' },
  divider:     { height: 0.5, backgroundColor: '#f1f5f9', marginBottom: 10 },
  cardFoot:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footLeft:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footCount:   { fontSize: 12, color: '#6b7280', fontWeight: '500' },
  payBadge:    { backgroundColor: '#f1f5f9', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  payTxt:      { fontSize: 10, color: '#64748b', fontWeight: '600' },
  total:       { fontSize: 18, fontWeight: '700', color: GREEN },
});