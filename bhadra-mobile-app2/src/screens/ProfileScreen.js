import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
  ActivityIndicator, StatusBar, Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const GREEN = '#1B7A4E';
const DARK  = '#0D3D2A';
const API   = 'https://api.bhadracottage.in';

// ── Login form ────────────────────────────────────────────────────────────────
function LoginForm({ onLogin, navigation }) {
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const res  = await fetch(`${API}/api/auth/login`, {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (data?.success) {
        const user  = data.user || data.data || { email };
        const token = data.token || user.token || '';
        await AsyncStorage.setItem('userData', JSON.stringify(user));
        if (token) await AsyncStorage.setItem('userToken', token);
        onLogin(user);
      } else {
        Alert.alert('Login Failed', data?.message || 'Invalid email or password.');
      }
    } catch {
      Alert.alert('Network Error', 'Could not connect to server. Please check your internet and try again.');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={ls.scroll} keyboardShouldPersistTaps="handled">
        {/* Green header */}
        <View style={ls.header}>
          <View style={ls.logoWrap}>
            <Ionicons name="leaf" size={26} color="#A8EEC8" />
          </View>
          <Text style={ls.title}>Welcome back</Text>
          <Text style={ls.subtitle}>Sign in to Bhadra Cottage Industries</Text>
        </View>

        {/* Form */}
        <View style={ls.card}>
          <Text style={ls.fieldLabel}>Email Address</Text>
          <View style={ls.inputWrap}>
            <Ionicons name="mail-outline" size={17} color="#9ca3af" style={{ marginRight: 10 }} />
            <TextInput
              style={ls.input}
              placeholder="you@example.com"
              placeholderTextColor="#9ca3af"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <Text style={[ls.fieldLabel, { marginTop: 14 }]}>Password</Text>
          <View style={ls.inputWrap}>
            <Ionicons name="lock-closed-outline" size={17} color="#9ca3af" style={{ marginRight: 10 }} />
            <TextInput
              style={[ls.input, { flex: 1 }]}
              placeholder="Enter your password"
              placeholderTextColor="#9ca3af"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPass}
            />
            <TouchableOpacity onPress={() => setShowPass(v => !v)}>
              <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={17} color="#9ca3af" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={ls.forgotWrap}>
            <Text style={ls.forgotTxt}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[ls.loginBtn, loading && { opacity: 0.7 }]} onPress={handleLogin} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <><Text style={ls.loginBtnTxt}>Sign In</Text><Ionicons name="arrow-forward" size={18} color="#fff" /></>
            }
          </TouchableOpacity>

          <View style={ls.registerRow}>
            <Text style={ls.registerTxt}>New here? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={ls.registerLink}>Create account</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* About card */}
        <View style={ls.aboutCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Ionicons name="leaf" size={16} color="#A8EEC8" />
            <Text style={ls.aboutTitle}>Bhadra Cottage Industries</Text>
          </View>
          <Text style={ls.aboutBody}>
            India's trusted wholesale eco-friendly disposables supplier. Bamboo, paper,
            plastic ware and more — quality products for every business.
          </Text>
          <View style={ls.aboutPills}>
            {['50+ Brands', '1000+ Products', 'Pan India', 'COD Available'].map(l => (
              <View key={l} style={ls.aboutPill}>
                <Text style={ls.aboutPillTxt}>{l}</Text>
              </View>
            ))}
          </View>
          <Text style={ls.aboutContact}>📞 +91 93918 59517 · Min. order ₹999</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const ls = StyleSheet.create({
  scroll:       { flexGrow: 1 },
  header:       { backgroundColor: DARK, paddingTop: Platform.OS === 'ios' ? 54 : 36, paddingBottom: 32, alignItems: 'center', paddingHorizontal: 20 },
  logoWrap:     { width: 60, height: 60, borderRadius: 20, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title:        { color: '#fff', fontSize: 24, fontWeight: '700', letterSpacing: -0.5 },
  subtitle:     { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 4, textAlign: 'center' },
  card:         { backgroundColor: '#fff', margin: 16, borderRadius: 20, padding: 20, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10 },
  fieldLabel:   { fontSize: 13, fontWeight: '600', color: '#334155', marginBottom: 8 },
  inputWrap:    { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 14, paddingHorizontal: 14, height: 50 },
  input:        { flex: 1, fontSize: 15, color: '#0f172a', padding: 0 },
  forgotWrap:   { alignSelf: 'flex-end', marginTop: 10, marginBottom: 20 },
  forgotTxt:    { color: GREEN, fontSize: 13, fontWeight: '600' },
  loginBtn:     { backgroundColor: GREEN, borderRadius: 14, height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, elevation: 2 },
  loginBtnTxt:  { color: '#fff', fontSize: 16, fontWeight: '700' },
  registerRow:  { flexDirection: 'row', justifyContent: 'center', marginTop: 22 },
  registerTxt:  { fontSize: 13, color: '#6b7280' },
  registerLink: { color: GREEN, fontSize: 13, fontWeight: '700' },
  aboutCard:    { backgroundColor: DARK, margin: 16, marginTop: 0, borderRadius: 20, padding: 20 },
  aboutTitle:   { color: '#fff', fontSize: 15, fontWeight: '700' },
  aboutBody:    { color: 'rgba(255,255,255,0.75)', fontSize: 13, lineHeight: 20, marginBottom: 14 },
  aboutPills:   { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 12 },
  aboutPill:    { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  aboutPillTxt: { color: '#fff', fontSize: 11, fontWeight: '600' },
  aboutContact: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
});

// ── Logged-in Dashboard ───────────────────────────────────────────────────────
function Dashboard({ userData, onLogout, navigation }) {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);

  const userId = userData?._id || userData?.id;

  // Refetch orders every time this tab is focused
  useFocusEffect(
    useCallback(() => {
      if (!userId) { setLoading(false); return; }
      setLoading(true);
      fetch(`${API}/api/shop/order/list/${userId}`)
        .then(r => r.json())
        .then(data => {
          if (data?.success) setOrders(data.data || []);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }, [userId])
  );

  const name    = userData?.userName || userData?.name || 'Guest User';
  const email   = userData?.email || '';
  const initial = name.charAt(0).toUpperCase();

  const totalOrders     = orders.length;
  const pendingOrders   = orders.filter(o => ['pending', 'processing'].includes(o.orderStatus?.toLowerCase())).length;
  const deliveredOrders = orders.filter(o => o.orderStatus?.toLowerCase() === 'delivered').length;

  // const menuGroups = [
  //   {
  //     title: 'My Orders',
  //     items: [
  //       {
  //         icon: 'cube-outline', color: GREEN, bg: '#EBF7EE',
  //         label: 'All Orders',
  //         sub: loading ? 'Loading…' : `${totalOrders} order${totalOrders !== 1 ? 's' : ''} placed`,
  //         onPress: () => navigation.navigate('MyOrders'),
  //       },
  //       {
  //         icon: 'time-outline', color: '#f97316', bg: '#FFF7ED',
  //         label: 'Pending / Processing',
  //         sub: loading ? 'Loading…' : `${pendingOrders} awaiting delivery`,
  //         onPress: () => navigation.navigate('MyOrders'),
  //       },
  //       {
  //         icon: 'checkmark-circle-outline', color: '#15803d', bg: '#f0fdf4',
  //         label: 'Delivered',
  //         sub: loading ? 'Loading…' : `${deliveredOrders} completed`,
  //         onPress: () => navigation.navigate('MyOrders'),
  //       },
  //     ],
  //   },
  //   {
  //     title: 'Account',
  //     items: [
  //       {
  //         icon: 'location-outline', color: '#185FA5', bg: '#dbeafe',
  //         label: 'Saved Addresses',
  //         sub: 'Manage delivery addresses',
  //         onPress: () => Alert.alert('Coming Soon', 'Saved addresses will be available in the next update.'),
  //       },
  //       {
  //         icon: 'heart-outline', color: '#be185d', bg: '#fce7f3',
  //         label: 'Wishlist',
  //         sub: 'Your saved products',
  //         onPress: () => Alert.alert('Coming Soon', 'Wishlist will be available in the next update.'),
  //       },
  //     ],
  //   },
  //   {
  //     title: 'Support & Info',
  //     items: [
  //       {
  //         icon: 'call-outline', color: '#7c3aed', bg: '#ede9fe',
  //         label: 'Call Support',
  //         sub: '+91 93918 59517',
  //         onPress: () => Linking.openURL('tel:+919391859517'),
  //       },
  //       {
  //         icon: 'logo-whatsapp', color: '#25D366', bg: '#dcfce7',
  //         label: 'WhatsApp Us',
  //         sub: 'Chat with us on WhatsApp',
  //         onPress: () => Linking.openURL('https://wa.me/919391859517'),
  //       },
  //       {
  //         icon: 'information-circle-outline', color: '#854F0B', bg: '#FEF3C7',
  //         label: 'About Bhadra Cottage',
  //         sub: 'Min. order ₹999 · Pan India · Est. 2019',
  //         onPress: () => Alert.alert(
  //           'About Bhadra Cottage Industries',
  //           'Bhadra Cottage Industries is a leading wholesale supplier of eco-friendly and conventional disposable products.\n\n📞 +91 93918 59517\n📦 Min. order ₹999\n🚚 Pan India delivery\n🌿 Eco-certified range'
  //         ),
  //       },
  //     ],
  //   },
  // ];

  // Inside Dashboard component, replace the menuGroups definition:

const menuGroups = [
  {
    title: 'My Orders',
    items: [
      {
        icon: 'cube-outline', color: GREEN, bg: '#EBF7EE',
        label: 'All Orders',
        sub: loading ? 'Loading…' : `${totalOrders} order${totalOrders !== 1 ? 's' : ''} placed`,
        onPress: () => navigation.navigate('MyOrders'),
      },
      {
        icon: 'time-outline', color: '#f97316', bg: '#FFF7ED',
        label: 'Pending / Processing',
        sub: loading ? 'Loading…' : `${pendingOrders} awaiting delivery`,
        onPress: () => navigation.navigate('MyOrders'),
      },
      {
        icon: 'checkmark-circle-outline', color: '#15803d', bg: '#f0fdf4',
        label: 'Delivered',
        sub: loading ? 'Loading…' : `${deliveredOrders} completed`,
        onPress: () => navigation.navigate('MyOrders'),
      },
    ],
  },
  {
    title: 'Account',
    items: [
      {
        icon: 'location-outline', color: '#185FA5', bg: '#dbeafe',
        label: 'Saved Addresses',
        sub: 'Manage delivery addresses',
        onPress: () => navigation.navigate('SavedAddresses'),
      },
      {
        icon: 'heart-outline', color: '#be185d', bg: '#fce7f3',
        label: 'Wishlist',
        sub: 'Your saved products',
        onPress: () => navigation.navigate('Wishlist'),
      },
    ],
  },
  {
    title: 'Support & Info',
    items: [
      {
        icon: 'call-outline', color: '#7c3aed', bg: '#ede9fe',
        label: 'Call Support',
        sub: '+91 93918 59517',
        onPress: () => Linking.openURL('tel:+919391859517'),
      },
      {
        icon: 'logo-whatsapp', color: '#25D366', bg: '#dcfce7',
        label: 'WhatsApp Us',
        sub: 'Chat with us on WhatsApp',
        onPress: () => Linking.openURL('https://wa.me/919391859517'),
      },
      {
        icon: 'information-circle-outline', color: '#854F0B', bg: '#FEF3C7',
        label: 'About Bhadra Cottage',
        sub: 'Est. 2019 · Pan India · Min. ₹999',
        onPress: () => navigation.navigate('About'),   // ✅ now navigates to a real screen
      },
    ],
  },
];

  return (
    <ScrollView style={d.container} showsVerticalScrollIndicator={false}>

      {/* Hero header */}
      <View style={d.hero}>
        <View style={d.heroInner}>
          <View style={d.avatarRing}>
            <View style={d.avatar}>
              <Text style={d.avatarTxt}>{initial}</Text>
            </View>
          </View>
          <View style={d.heroInfo}>
            <Text style={d.heroName}>{name}</Text>
            <Text style={d.heroEmail}>{email}</Text>
            <View style={d.verifiedRow}>
              <Ionicons name="checkmark-circle" size={13} color="#9FE1CB" />
              <Text style={d.verifiedTxt}>Verified account</Text>
            </View>
          </View>
          <TouchableOpacity style={d.editBtn}>
            <Ionicons name="pencil-outline" size={16} color="#9FE1CB" />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={d.statsRow}>
          {loading ? (
            <ActivityIndicator color="#fff" style={{ paddingVertical: 14 }} />
          ) : (
            [
              ['Total Orders', String(totalOrders),     'cube-outline'],
              ['Pending',      String(pendingOrders),   'time-outline'],
              ['Delivered',    String(deliveredOrders), 'checkmark-circle-outline'],
            ].map(([l, n, icon]) => (
              <TouchableOpacity key={l} style={d.statCard} onPress={() => navigation.navigate('MyOrders')}>
                <Ionicons name={icon} size={16} color="#A8EEC8" style={{ marginBottom: 4 }} />
                <Text style={d.statNum}>{n}</Text>
                <Text style={d.statLbl}>{l}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      </View>

      {/* Menu groups */}
      {menuGroups.map(group => (
        <View key={group.title} style={d.group}>
          <Text style={d.groupTitle}>{group.title}</Text>
          <View style={d.menuCard}>
            {group.items.map((item, idx) => (
              <TouchableOpacity
                key={item.label}
                style={[d.menuItem, idx < group.items.length - 1 && d.menuItemBorder]}
                onPress={item.onPress}
                activeOpacity={0.75}
              >
                <View style={[d.menuIcon, { backgroundColor: item.bg }]}>
                  <Ionicons name={item.icon} size={19} color={item.color} />
                </View>
                <View style={d.menuTxt}>
                  <Text style={d.menuLabel}>{item.label}</Text>
                  <Text style={d.menuSub}>{item.sub}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#d1d5db" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* Sign out */}
      <TouchableOpacity style={d.logoutBtn} onPress={onLogout} activeOpacity={0.85}>
        <Ionicons name="log-out-outline" size={19} color="#ef4444" />
        <Text style={d.logoutTxt}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={d.version}>Bhadra Cottage Industries · v1.0.0</Text>
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const d = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#f8fafc' },
  hero:          { backgroundColor: DARK, paddingTop: Platform.OS === 'ios' ? 54 : 36, paddingHorizontal: 18, paddingBottom: 0 },
  heroInner:     { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  avatarRing:    { width: 64, height: 64, borderRadius: 32, borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  avatar:        { width: 54, height: 54, borderRadius: 27, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  avatarTxt:     { fontSize: 22, fontWeight: '700', color: DARK },
  heroInfo:      { flex: 1 },
  heroName:      { color: '#fff', fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  heroEmail:     { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 2 },
  verifiedRow:   { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  verifiedTxt:   { color: '#9FE1CB', fontSize: 11, fontWeight: '500' },
  editBtn:       { width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  statsRow:      { flexDirection: 'row', gap: 10, marginBottom: 20, minHeight: 80, alignItems: 'center' },
  statCard:      { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: 12, alignItems: 'center' },
  statNum:       { color: '#fff', fontSize: 20, fontWeight: '700' },
  statLbl:       { color: 'rgba(255,255,255,0.6)', fontSize: 10, marginTop: 2, textAlign: 'center' },
  group:         { paddingHorizontal: 14, paddingTop: 16 },
  groupTitle:    { fontSize: 11, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  menuCard:      { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', borderWidth: 0.5, borderColor: '#e5e7eb', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  menuItem:      { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  menuItemBorder:{ borderBottomWidth: 0.5, borderBottomColor: '#f1f5f9' },
  menuIcon:      { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  menuTxt:       { flex: 1 },
  menuLabel:     { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  menuSub:       { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  logoutBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#fff', marginHorizontal: 14, marginTop: 16, borderRadius: 16, padding: 15, borderWidth: 1.5, borderColor: '#fee2e2', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  logoutTxt:     { color: '#ef4444', fontSize: 15, fontWeight: '700' },
  version:       { textAlign: 'center', fontSize: 11, color: '#d1d5db', marginTop: 16 },
});

// ── Root ──────────────────────────────────────────────────────────────────────
export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('userData')
      .then(stored => { if (stored) setUserData(JSON.parse(stored)); })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  const handleLogin  = (user) => setUserData(user);
  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive', onPress: async () => {
          await AsyncStorage.multiRemove(['userData', 'userToken']);
          setUserData(null);
        },
      },
    ]);
  };

  if (checking) return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
      <ActivityIndicator size="large" color={GREEN} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />
      {userData
        ? <Dashboard userData={userData} onLogout={handleLogout} navigation={navigation} />
        : <LoginForm onLogin={handleLogin} navigation={navigation} />
      }
    </View>
  );
}