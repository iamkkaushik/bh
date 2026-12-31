import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Linking, Platform, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const GREEN = '#1B7A4E';
const DARK  = '#0D3D2A';

const INFO_ROWS = [
  { icon: 'call-outline',              label: 'Phone',        value: '+91 93918 59517', action: () => Linking.openURL('tel:+919391859517') },
  { icon: 'logo-whatsapp',             label: 'WhatsApp',     value: 'Chat with us',   action: () => Linking.openURL('https://wa.me/919391859517') },
  { icon: 'mail-outline',              label: 'Email',        value: 'support@bhadracottage.in', action: () => Linking.openURL('mailto:support@bhadracottage.in') },
  { icon: 'location-outline',          label: 'Location',     value: 'Hyderabad, Telangana' },
  { icon: 'cube-outline',              label: 'Min. Order',   value: '₹999 per order' },
  { icon: 'car-outline',               label: 'Delivery',     value: 'Pan India' },
  { icon: 'calendar-outline',          label: 'Established',  value: '2019' },
];

const HIGHLIGHTS = [
  { icon: 'leaf-outline',              color: '#15803d', bg: '#f0fdf4', label: 'Eco-Certified',   sub: 'Biodegradable range certified' },
  { icon: 'shield-checkmark-outline',  color: '#0369a1', bg: '#eff6ff', label: 'Quality Assured', sub: 'Verified brands only' },
  { icon: 'people-outline',            color: '#7c3aed', bg: '#f5f3ff', label: '50+ Brands',      sub: 'Curated wholesale catalogue' },
  { icon: 'storefront-outline',        color: '#b45309', bg: '#fef3c7', label: '1000+ Products',  sub: 'Disposables for every need' },
];

export default function AboutScreen({ navigation }) {
  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Hero */}
        <View style={s.hero}>
          <View style={s.logoWrap}>
            <Ionicons name="leaf" size={28} color="#A8EEC8" />
          </View>
          <Text style={s.heroTitle}>Bhadra Cottage Industries</Text>
          <Text style={s.heroSub}>India's Trusted Wholesale Eco-Disposables Supplier</Text>
          <View style={s.pillRow}>
            {['Est. 2019', 'Pan India', 'COD Available'].map(p => (
              <View key={p} style={s.pill}><Text style={s.pillTxt}>{p}</Text></View>
            ))}
          </View>
        </View>

        {/* About text */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Who We Are</Text>
          <Text style={s.body}>
            Bhadra Cottage Industries is a leading wholesale supplier of eco-friendly and conventional
            disposable products, serving businesses across India since 2019.
          </Text>
          <Text style={[s.body, { marginTop: 10 }]}>
            We stock over 1,000 products across 50+ brands — from biodegradable palm-leaf plates and
            bamboo cutlery to premium paper cups, aluminum trays, and plastic containers. Whether you
            run a restaurant, catering business, cloud kitchen, or event company, we have the right
            disposables for you.
          </Text>
        </View>

        {/* Highlights */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Why Choose Us</Text>
          <View style={s.highlightGrid}>
            {HIGHLIGHTS.map(h => (
              <View key={h.label} style={[s.highlightCard, { backgroundColor: h.bg }]}>
                <View style={[s.highlightIcon, { backgroundColor: h.color + '22' }]}>
                  <Ionicons name={h.icon} size={20} color={h.color} />
                </View>
                <Text style={[s.highlightLabel, { color: h.color }]}>{h.label}</Text>
                <Text style={[s.highlightSub, { color: h.color + 'aa' }]}>{h.sub}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Contact & Info */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Contact & Info</Text>
          <View style={s.infoCard}>
            {INFO_ROWS.map((row, idx) => (
              <TouchableOpacity
                key={row.label}
                style={[s.infoRow, idx < INFO_ROWS.length - 1 && s.infoRowBorder]}
                onPress={row.action}
                activeOpacity={row.action ? 0.7 : 1}
              >
                <View style={s.infoIcon}>
                  <Ionicons name={row.icon} size={18} color={GREEN} />
                </View>
                <View style={s.infoText}>
                  <Text style={s.infoLabel}>{row.label}</Text>
                  <Text style={[s.infoValue, row.action && { color: GREEN }]}>{row.value}</Text>
                </View>
                {row.action && <Ionicons name="chevron-forward" size={14} color="#d1d5db" />}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Min order notice */}
        <View style={s.noticeBanner}>
          <Ionicons name="information-circle-outline" size={16} color={GREEN} />
          <Text style={s.noticeTxt}>
            Minimum order value ₹999 applies. Bulk discounts available — contact us for wholesale pricing.
          </Text>
        </View>

        <Text style={s.version}>Bhadra Cottage Industries · v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f8fafc' },

  hero:      { backgroundColor: DARK, paddingTop: Platform.OS === 'ios' ? 20 : 16, paddingBottom: 28, alignItems: 'center', paddingHorizontal: 20 },
  logoWrap:  { width: 64, height: 64, borderRadius: 20, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  heroTitle: { color: '#fff', fontSize: 20, fontWeight: '700', letterSpacing: -0.3, marginBottom: 5, textAlign: 'center' },
  heroSub:   { color: 'rgba(255,255,255,0.65)', fontSize: 13, textAlign: 'center', lineHeight: 19, marginBottom: 14 },
  pillRow:   { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  pill:      { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  pillTxt:   { color: '#fff', fontSize: 12, fontWeight: '600' },

  section:      { backgroundColor: '#fff', margin: 14, marginBottom: 0, borderRadius: 16, padding: 16, borderWidth: 0.5, borderColor: '#e5e7eb' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 12 },
  body:         { fontSize: 14, color: '#475569', lineHeight: 22 },

  highlightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  highlightCard: { width: '47%', borderRadius: 12, padding: 12, gap: 6 },
  highlightIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  highlightLabel:{ fontSize: 13, fontWeight: '700' },
  highlightSub:  { fontSize: 11, lineHeight: 16 },

  infoCard:       { borderRadius: 12, overflow: 'hidden', borderWidth: 0.5, borderColor: '#e5e7eb' },
  infoRow:        { flexDirection: 'row', alignItems: 'center', padding: 13, gap: 12, backgroundColor: '#fff' },
  infoRowBorder:  { borderBottomWidth: 0.5, borderBottomColor: '#f1f5f9' },
  infoIcon:       { width: 36, height: 36, borderRadius: 10, backgroundColor: '#EBF7EE', alignItems: 'center', justifyContent: 'center' },
  infoText:       { flex: 1 },
  infoLabel:      { fontSize: 11, color: '#9ca3af', fontWeight: '500', marginBottom: 2 },
  infoValue:      { fontSize: 13, fontWeight: '600', color: '#1e293b' },

  noticeBanner: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#f0fdf4', borderRadius: 12, padding: 13, margin: 14, marginBottom: 0, borderWidth: 1, borderColor: '#dcfce7' },
  noticeTxt:    { flex: 1, fontSize: 12, color: '#15803d', lineHeight: 18 },

  version: { textAlign: 'center', fontSize: 11, color: '#d1d5db', marginTop: 20 },
});