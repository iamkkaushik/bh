


// // import React, { useState, useRef } from 'react';
// // import {
// //   View, Text, StyleSheet, ScrollView, TouchableOpacity,
// //   Linking, Platform, StatusBar, TextInput, Alert,
// //   ActivityIndicator, Animated, Dimensions,
// // } from 'react-native';
// // import { Ionicons } from '@expo/vector-icons';
// // import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

// // const { width } = Dimensions.get('window');
// // const GREEN  = '#1B7A4E';
// // const DARK   = '#0D3D2A';
// // const MINT   = '#A8EEC8';

// // const LOCATION = {
// //   latitude: 17.3732,
// //   longitude: 78.4709,
// //   latitudeDelta: 0.006, // Made slightly tighter so the zoom shows local streets better
// //   longitudeDelta: 0.006,
// // };

// // const STATS = [
// //   { number: '100+',   label: 'Brands' },
// //   { number: '2000+', label: 'Products' },
// //   { number: '40+',    label: 'Years' },
// //   { number: 'PAN',   label: 'India' },
// // ];

// // const HIGHLIGHTS = [
// //   { icon: 'leaf-outline',             color: '#15803d', bg: '#f0fdf4', label: 'Eco-Certified',   sub: 'Biodegradable range' },
// //   { icon: 'shield-checkmark-outline', color: '#0369a1', bg: '#eff6ff', label: 'Quality Assured', sub: 'Verified brands only' },
// //   { icon: 'people-outline',           color: '#7c3aed', bg: '#f5f3ff', label: '50+ Brands',      sub: 'Curated catalogue' },
// //   { icon: 'car-outline',              color: '#b45309', bg: '#fef3c7', label: 'Pan India',        sub: 'Fast delivery' },
// // ];

// // // ── WHO WE SERVE — the creative section ──────────────────────────────────────
// // const CUSTOMERS = [
// //   {
// //     icon: 'restaurant-outline',
// //     label: 'Restaurants',
// //     sub: 'Fine dining to QSRs',
// //     color: '#be185d',
// //     bg: '#fdf2f8',
// //     accent: '#fce7f3',
// //     tag: 'Dine-in & Takeaway',
// //   },
// //   {
// //     icon: 'storefront-outline',
// //     label: 'Caterers',
// //     sub: 'Bulk supply, fast delivery',
// //     color: '#7c3aed',
// //     bg: '#f5f3ff',
// //     accent: '#ede9fe',
// //     tag: 'Events & Functions',
// //   },
// //   {
// //     icon: 'business-outline',
// //     label: 'Hotels',
// //     sub: 'Premium eco-range',
// //     color: '#0369a1',
// //     bg: '#eff6ff',
// //     accent: '#dbeafe',
// //     tag: 'Banquets & Buffets',
// //   },
// //   {
// //     icon: 'calendar-outline',
// //     label: 'Event Planners',
// //     sub: 'Wedding, corporate events',
// //     color: '#b45309',
// //     bg: '#fef3c7',
// //     accent: '#fde68a',
// //     tag: 'All Event Types',
// //   },
// //   {
// //     icon: 'home-outline',
// //     label: 'Home Customers',
// //     sub: 'Parties & get-togethers',
// //     color: '#15803d',
// //     bg: '#f0fdf4',
// //     accent: '#dcfce7',
// //     tag: 'Min. ₹999 order',
// //   },
// //   {
// //     icon: 'medkit-outline',
// //     label: 'Hospitals',
// //     sub: 'Hygienic disposables',
// //     color: '#dc2626',
// //     bg: '#fff1f2',
// //     accent: '#fee2e2',
// //     tag: 'Hygiene Certified',
// //   },
// //   {
// //     icon: 'airplane-outline',
// //     label: 'Cloud Kitchens',
// //     sub: 'Delivery-ready packaging',
// //     color: '#0891b2',
// //     bg: '#ecfeff',
// //     accent: '#cffafe',
// //     tag: 'Zomato · Swiggy',
// //   },
// //   {
// //     icon: 'people-circle-outline',
// //     label: 'Distributors',
// //     sub: 'District-level wholesale',
// //     color: '#374151',
// //     bg: '#f9fafb',
// //     accent: '#f3f4f6',
// //     tag: 'Reseller Welcome',
// //   },
// // ];

// // const CONTACT_ITEMS = [
// //   { icon: 'call-outline',     color: '#7c3aed', bg: '#ede9fe', label: 'Call Us',        value: '+91 93918 59517',          action: () => Linking.openURL('tel:+919391859517') },
// //   { icon: 'logo-whatsapp',    color: '#25D366', bg: '#dcfce7', label: 'WhatsApp',       value: 'Chat with us',             action: () => Linking.openURL('https://wa.me/919391859517') },
// //   { icon: 'mail-outline',     color: '#0369a1', bg: '#dbeafe', label: 'Email',          value: 'support@bhadracottage.in', action: () => Linking.openURL('mailto:support@bhadracottage.in') },
// //   { icon: 'location-outline', color: GREEN,     bg: '#EBF7EE', label: 'Address',        value: 'Hyderabad, Telangana',     action: null },
// //   { icon: 'time-outline',     color: '#b45309', bg: '#fef3c7', label: 'Business Hours', value: 'Mon–Sun: 9:30am – 9:30pm',      action: null },
// //   { icon: 'cube-outline',     color: '#374151', bg: '#f1f5f9', label: 'Min. Order',     value: '₹999 per order',           action: null },
// // ];

// // const SD = Platform.select({
// //   ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
// //   android: { elevation: 2 },
// // });

// // // ── Customer Card ─────────────────────────────────────────────────────────────
// // function CustomerCard({ item, index }) {
// //   const scaleAnim = useRef(new Animated.Value(1)).current;

// //   const onPressIn  = () => Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true }).start();
// //   const onPressOut = () => Animated.spring(scaleAnim, { toValue: 1,    useNativeDriver: true }).start();

// //   return (
// //     <Animated.View style={[s.customerCard, { backgroundColor: item.bg, transform: [{ scale: scaleAnim }] }]}>
// //       <TouchableOpacity
// //         activeOpacity={1}
// //         onPressIn={onPressIn}
// //         onPressOut={onPressOut}
// //         style={s.customerCardInner}
// //       >
// //         {/* Top row: icon + tag */}
// //         <View style={s.customerTop}>
// //           <View style={[s.customerIconBox, { backgroundColor: item.color + '18' }]}>
// //             <Ionicons name={item.icon} size={22} color={item.color} />
// //           </View>
// //           <View style={[s.customerTag, { backgroundColor: item.accent }]}>
// //             <Text style={[s.customerTagTxt, { color: item.color }]}>{item.tag}</Text>
// //           </View>
// //         </View>

// //         {/* Label + sub */}
// //         <Text style={[s.customerLabel, { color: item.color }]}>{item.label}</Text>
// //         <Text style={s.customerSub}>{item.sub}</Text>

// //         {/* Bottom accent line */}
// //         <View style={[s.customerAccentLine, { backgroundColor: item.color + '40' }]} />
// //       </TouchableOpacity>
// //     </Animated.View>
// //   );
// // }

// // // ── Main ──────────────────────────────────────────────────────────────────────
// // export default function AboutScreen2() {
// //   const [form, setForm]         = useState({ name: '', phone: '', message: '' });
// //   const [sending, setSending]   = useState(false);
// //   const [mapReady, setMapReady] = useState(false);
// //   const scaleAnim               = useRef(new Animated.Value(1)).current;

// //   const set = k => v => setForm(f => ({ ...f, [k]: v }));

// //   const handleSend = async () => {
// //     const { name, phone, message } = form;
// //     if (!name.trim() || !phone.trim() || !message.trim()) {
// //       Alert.alert('Missing fields', 'Please fill in all fields before sending.'); return;
// //     }
// //     if (phone.trim().length < 10) {
// //       Alert.alert('Invalid phone', 'Please enter a valid phone number.'); return;
// //     }
// //     setSending(true);
// //     Animated.sequence([
// //       Animated.timing(scaleAnim, { toValue: 0.96, duration: 100, useNativeDriver: true }),
// //       Animated.timing(scaleAnim, { toValue: 1,    duration: 100, useNativeDriver: true }),
// //     ]).start();
// //     try {
// //       const msg = `New enquiry from app:%0AName: ${name}%0APhone: ${phone}%0AMessage: ${message}`;
// //       await Linking.openURL(`https://wa.me/919391859517?text=${msg}`);
// //       setForm({ name: '', phone: '', message: '' });
// //       Alert.alert('Message sent!', 'We will get back to you shortly.');
// //     } catch {
// //       Alert.alert('Error', 'Could not send message. Please try calling us directly.');
// //     } finally {
// //       setSending(false);
// //     }
// //   };

// //   return (
// //     <View style={s.root}>
// //       <StatusBar barStyle="light-content" backgroundColor={DARK} />
// //       <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

// //         {/* ── HERO ── */}
// //         <View style={s.hero}>
// //           <View style={s.logoRing}>
// //             <View style={s.logoBox}>
// //               <Ionicons name="leaf" size={28} color={MINT} />
// //             </View>
// //           </View>
// //           <Text style={s.heroTitle}>Bhadra Cottage Industries{'\n'}Apna Disposables</Text>
// //           <Text style={s.heroSub}>India's Trusted Wholesale Eco-Disposables Supplier</Text>
// //           <View style={s.statsRow}>
// //             {STATS.map(({ number, label }) => (
// //               <View key={label} style={s.statCard}>
// //                 <Text style={s.statNum}>{number}</Text>
// //                 <Text style={s.statLbl}>{label}</Text>
// //               </View>
// //             ))}
// //           </View>
// //           <View style={s.pillRow}>
// //             {['Est. 1983', 'COD Available', 'Eco-Certified'].map(p => (
// //               <View key={p} style={s.pill}>
// //                 <Text style={s.pillTxt}>{p}</Text>
// //               </View>
// //             ))}
// //           </View>
// //         </View>

// //         {/* ── ABOUT TEXT ── */}
// //         <View style={s.section}>
// //           <View style={s.sectionLabelRow}>
// //             <View style={s.sectionDot} />
// //             <Text style={s.sectionLabel}>WHO WE ARE</Text>
// //           </View>
// //           <Text style={s.sectionTitle}>About Us</Text>
// //           <Text style={s.body}>
// //             Bhadra Cottage Industries is a leading wholesale supplier of eco-friendly and
// //             conventional disposable products, proudly serving businesses across India since 1983.
// //           </Text>
// //           <Text style={[s.body, { marginTop: 10 }]}>
// //             We stock over 2,000 products across 100+ brands — from biodegradable palm-leaf
// //             plates and bamboo cutlery to premium paper cups, aluminum trays, and plastic
// //             containers — delivered fast, anywhere in India.
// //           </Text>
// //         </View>

// //         {/* ── WHO WE SERVE — Creative Section ── */}
// //         <View style={s.serveSection}>
// //           {/* Header */}
// //           <View style={s.serveSectionHeader}>
// //             <View style={s.sectionLabelRow}>
// //               <View style={s.sectionDot} />
// //               <Text style={[s.sectionLabel, { color: MINT }]}>OUR CUSTOMERS</Text>
// //             </View>
// //             <Text style={s.serveSectionTitle}>Who We Supply To</Text>
// //             <Text style={s.serveSectionSub}>
// //               Trusted by 500+ businesses across India — from street-side caterers to five-star hotels
// //             </Text>
// //           </View>

// //           {/* Cards grid */}
// //           <View style={s.customerGrid}>
// //             {CUSTOMERS.map((item, index) => (
// //               <CustomerCard key={item.label} item={item} index={index} />
// //             ))}
// //           </View>

// //           {/* Bottom CTA strip */}
// //           <View style={s.serveCta}>
// //             <View style={s.serveCtaLeft}>
// //               <Ionicons name="checkmark-circle" size={16} color={MINT} />
// //               <Text style={s.serveCtaTxt}>Any business type welcome · Min. order ₹999</Text>
// //             </View>
// //             <TouchableOpacity
// //               style={s.serveCtaBtn}
// //               onPress={() => Linking.openURL('https://wa.me/919391859517?text=Hi, I want to place a bulk order')}
// //             >
// //               <Text style={s.serveCtaBtnTxt}>Order Now</Text>
// //               <Ionicons name="arrow-forward" size={13} color={DARK} />
// //             </TouchableOpacity>
// //           </View>
// //         </View>

// //         {/* ── HIGHLIGHTS ── */}
// //         <View style={s.section}>
// //           <View style={s.sectionLabelRow}>
// //             <View style={s.sectionDot} />
// //             <Text style={s.sectionLabel}>WHY CHOOSE US</Text>
// //           </View>
// //           <Text style={s.sectionTitle}>Our Strengths</Text>
// //           <View style={s.highlightGrid}>
// //             {HIGHLIGHTS.map(h => (
// //               <View key={h.label} style={[s.highlightCard, { backgroundColor: h.bg }, SD]}>
// //                 <View style={[s.highlightIcon, { backgroundColor: h.color + '22' }]}>
// //                   <Ionicons name={h.icon} size={22} color={h.color} />
// //                 </View>
// //                 <Text style={[s.highlightLabel, { color: h.color }]}>{h.label}</Text>
// //                 <Text style={[s.highlightSub, { color: h.color + 'aa' }]}>{h.sub}</Text>
// //               </View>
// //             ))}
// //           </View>
// //         </View>

// //         {/* ── MAP ── */}
// //         <View style={s.section}>
// //           <View style={s.sectionLabelRow}>
// //             <View style={s.sectionDot} />
// //             <Text style={s.sectionLabel}>FIND US</Text>
// //           </View>
// //           <Text style={s.sectionTitle}>Our Location</Text>
// //           <View style={s.mapCard}>
// //             <MapView
// //               style={s.map}
// //               provider={PROVIDER_GOOGLE}
// //               initialRegion={LOCATION}
// //               onMapReady={() => setMapReady(true)}
// //               scrollEnabled={false}
// //               zoomEnabled={false}
// //             >
// //               <Marker
// //                 coordinate={{ latitude: LOCATION.latitude, longitude: LOCATION.longitude }}
// //                 title="Bhadra Cottage Industries"
// //                 description="Hyderabad, Telangana"
// //               />
// //             </MapView>
// //             {!mapReady && (
// //               <View style={s.mapLoader}>
// //                 <ActivityIndicator color={GREEN} />
// //                 <Text style={s.mapLoaderTxt}>Loading map…</Text>
// //               </View>
// //             )}
// //           </View>
// //           <TouchableOpacity
// //             style={s.directionsBtn}
// //             onPress={() => {
// //               const mapQuery = encodeURIComponent('Bhadra Cottage Industries, Afzal Gunj, Hyderabad');
// //               Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${mapQuery}`);
// //             }}
// //           >
// //             <Ionicons name="navigate-outline" size={16} color={GREEN} />
// //             <Text style={s.directionsTxt}>Get Directions</Text>
// //           </TouchableOpacity>
// //         </View>

// //         {/* ── CONTACT INFO ── */}
// //         <View style={s.section}>
// //           <View style={s.sectionLabelRow}>
// //             <View style={s.sectionDot} />
// //             <Text style={s.sectionLabel}>REACH US</Text>
// //           </View>
// //           <Text style={s.sectionTitle}>Contact Information</Text>
// //           <View style={s.contactCard}>
// //             {CONTACT_ITEMS.map((item, idx) => (
// //               <TouchableOpacity
// //                 key={item.label}
// //                 style={[s.contactRow, idx < CONTACT_ITEMS.length - 1 && s.contactRowBorder]}
// //                 onPress={item.action || undefined}
// //                 activeOpacity={item.action ? 0.7 : 1}
// //               >
// //                 <View style={[s.contactIcon, { backgroundColor: item.bg }]}>
// //                   <Ionicons name={item.icon} size={18} color={item.color} />
// //                 </View>
// //                 <View style={s.contactText}>
// //                   <Text style={s.contactLabel}>{item.label}</Text>
// //                   <Text style={[s.contactValue, item.action && { color: GREEN }]}>{item.value}</Text>
// //                 </View>
// //                 {item.action && <Ionicons name="chevron-forward" size={14} color="#d1d5db" />}
// //               </TouchableOpacity>
// //             ))}
// //           </View>
// //         </View>

// //         {/* ── MESSAGE FORM ── */}
// //         <View style={s.section}>
// //           <View style={s.sectionLabelRow}>
// //             <View style={s.sectionDot} />
// //             <Text style={s.sectionLabel}>GET IN TOUCH</Text>
// //           </View>
// //           <Text style={s.sectionTitle}>Send us a Message</Text>
// //           <Text style={s.body}>
// //             Have a bulk order query or need product information? We'll get back to you within 24 hours.
// //           </Text>
// //           <View style={s.formCard}>
// //             <View style={s.fieldWrap}>
// //               <Text style={s.fieldLabel}>Your Name *</Text>
// //               <View style={s.inputRow}>
// //                 <Ionicons name="person-outline" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
// //                 <TextInput
// //                   style={s.input}
// //                   placeholder="e.g. Rahul Sharma"
// //                   placeholderTextColor="#9ca3af"
// //                   value={form.name}
// //                   onChangeText={set('name')}
// //                   autoCorrect={false}
// //                 />
// //               </View>
// //             </View>
// //             <View style={s.fieldWrap}>
// //               <Text style={s.fieldLabel}>Phone Number *</Text>
// //               <View style={s.inputRow}>
// //                 <Ionicons name="call-outline" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
// //                 <TextInput
// //                   style={s.input}
// //                   placeholder="10-digit mobile number"
// //                   placeholderTextColor="#9ca3af"
// //                   value={form.phone}
// //                   onChangeText={set('phone')}
// //                   keyboardType="phone-pad"
// //                 />
// //               </View>
// //             </View>
// //             <View style={s.fieldWrap}>
// //               <Text style={s.fieldLabel}>Message *</Text>
// //               <View style={[s.inputRow, s.textAreaRow]}>
// //                 <TextInput
// //                   style={[s.input, s.textArea]}
// //                   placeholder="Tell us about your requirement, product query, or bulk order details…"
// //                   placeholderTextColor="#9ca3af"
// //                   value={form.message}
// //                   onChangeText={set('message')}
// //                   multiline
// //                   numberOfLines={4}
// //                   textAlignVertical="top"
// //                 />
// //               </View>
// //             </View>
// //             <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
// //               <TouchableOpacity
// //                 style={[s.sendBtn, sending && { opacity: 0.7 }]}
// //                 onPress={handleSend}
// //                 disabled={sending}
// //                 activeOpacity={0.88}
// //               >
// //                 {sending
// //                   ? <ActivityIndicator color="#fff" />
// //                   : <>
// //                       <Ionicons name="logo-whatsapp" size={18} color="#fff" />
// //                       <Text style={s.sendTxt}>Send via WhatsApp</Text>
// //                     </>
// //                 }
// //               </TouchableOpacity>
// //             </Animated.View>
// //             <View style={s.formNote}>
// //               <Ionicons name="information-circle-outline" size={13} color="#9ca3af" />
// //               <Text style={s.formNoteTxt}>
// //                 Opens WhatsApp with your message pre-filled. We respond within 24 hours.
// //               </Text>
// //             </View>
// //           </View>
// //         </View>

// //         {/* ── SOCIAL ── */}
// //         <View style={s.socialSection}>
// //           <Text style={s.socialTitle}>Follow Us</Text>
// //           <View style={s.socialRow}>
// //             {[
// //               { icon: 'logo-instagram', color: '#E1306C', action: () => Alert.alert('Coming Soon', 'Instagram page coming soon!') },
// //               { icon: 'logo-facebook',  color: '#1877F2', action: () => Alert.alert('Coming Soon', 'Facebook page coming soon!') },
// //               { icon: 'logo-youtube',   color: '#FF0000', action: () => Alert.alert('Coming Soon', 'YouTube channel coming soon!') },
// //             ].map(({ icon, color, action }) => (
// //               <TouchableOpacity key={icon} style={[s.socialBtn, { backgroundColor: color + '15', borderColor: color + '30' }]} onPress={action}>
// //                 <Ionicons name={icon} size={22} color={color} />
// //               </TouchableOpacity>
// //             ))}
// //           </View>
// //         </View>

// //         {/* ── FOOTER NOTE ── */}
// //         <View style={s.footerNote}>
// //           <Ionicons name="shield-checkmark-outline" size={14} color={GREEN} />
// //           <Text style={s.footerNoteTxt}>
// //             Min. order ₹999 · Pan India delivery · Cash on Delivery available · Est. 1983
// //           </Text>
// //         </View>

// //         <Text style={s.version}>Bhadra Cottage Industries · v1.0.0</Text>
// //       </ScrollView>
// //     </View>
// //   );
// // }

// // const CARD_W = (width - 14 * 2 - 10) / 2;

// // const s = StyleSheet.create({
// //   root: { flex: 1, backgroundColor: '#f8fafc' },

// //   // Hero
// //   hero:      { backgroundColor: DARK, paddingTop: Platform.OS === 'ios' ? 20 : 20, paddingBottom: 28, alignItems: 'center', paddingHorizontal: 20 },
// //   logoRing:  { width: 76, height: 76, borderRadius: 38, borderWidth: 2, borderColor: 'rgba(168,238,200,0.3)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
// //   logoBox:   { width: 60, height: 60, borderRadius: 20, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' },
// //   heroTitle: { color: '#fff', fontSize: 24, fontWeight: '700', letterSpacing: -0.5, marginBottom: 6, textAlign: 'center', lineHeight: 32 },
// //   heroSub:   { color: 'rgba(255,255,255,0.6)', fontSize: 13, textAlign: 'center', lineHeight: 19, marginBottom: 20 },
// //   statsRow:  { flexDirection: 'row', gap: 8, marginBottom: 16, width: '100%' },
// //   statCard:  { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 10, alignItems: 'center' },
// //   statNum:   { color: MINT, fontSize: 18, fontWeight: '700', letterSpacing: -0.5 },
// //   statLbl:   { color: 'rgba(255,255,255,0.55)', fontSize: 10, marginTop: 2 },
// //   pillRow:   { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
// //   pill:      { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
// //   pillTxt:   { color: '#fff', fontSize: 11, fontWeight: '600' },

// //   // Generic section
// //   section:        { backgroundColor: '#fff', margin: 14, marginBottom: 0, borderRadius: 18, padding: 18, borderWidth: 0.5, borderColor: '#e5e7eb', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6 }, android: { elevation: 1 } }) },
// //   sectionLabelRow:{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
// //   sectionDot:     { width: 6, height: 6, borderRadius: 3, backgroundColor: GREEN },
// //   sectionLabel:   { fontSize: 10, fontWeight: '700', color: GREEN, letterSpacing: 1 },
// //   sectionTitle:   { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 12, letterSpacing: -0.3 },
// //   body:           { fontSize: 14, color: '#475569', lineHeight: 22 },

// //   // ── WHO WE SERVE section — dark themed ──────────────────────────────────────
// //   serveSection:       { backgroundColor: DARK, marginTop: 14, paddingBottom: 20 },
// //   serveSectionHeader: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 14 },
// //   serveSectionTitle:  { fontSize: 20, fontWeight: '700', color: '#fff', letterSpacing: -0.4, marginBottom: 5 },
// //   serveSectionSub:    { fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 19 },

// //   // Customer cards grid
// //   customerGrid:     { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 10 },
// //   customerCard:     { width: CARD_W, borderRadius: 16, overflow: 'hidden', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 }, android: { elevation: 3 } }) },
// //   customerCardInner:{ padding: 14 },
// //   customerTop:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
// //   customerIconBox:  { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
// //   customerTag:      { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 20 },
// //   customerTagTxt:   { fontSize: 8, fontWeight: '700', letterSpacing: 0.3 },
// //   customerLabel:    { fontSize: 14, fontWeight: '700', marginBottom: 3, letterSpacing: -0.2 },
// //   customerSub:      { fontSize: 11, color: '#64748b', lineHeight: 15 },
// //   customerAccentLine:{ height: 2, borderRadius: 2, marginTop: 12 },

// //   // CTA strip at bottom of serve section
// //   serveCta:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 14, marginTop: 16, backgroundColor: GREEN, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 },
// //   serveCtaLeft:   { flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 },
// //   serveCtaTxt:    { fontSize: 11, color: '#fff', fontWeight: '500', flex: 1, lineHeight: 16 },
// //   serveCtaBtn:    { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: MINT, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
// //   serveCtaBtnTxt: { fontSize: 12, fontWeight: '700', color: DARK },

// //   // Highlights
// //   highlightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
// //   highlightCard: { width: '47%', borderRadius: 14, padding: 14, gap: 8 },
// //   highlightIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
// //   highlightLabel:{ fontSize: 13, fontWeight: '700' },
// //   highlightSub:  { fontSize: 11, lineHeight: 16 },

// //   // Map
// //   mapCard:       { borderRadius: 14, overflow: 'hidden', height: 200, backgroundColor: '#f1f5f9', marginBottom: 10 },
// //   map:           { width: '100%', height: '100%' },
// //   mapLoader:     { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 8 },
// //   mapLoaderTxt:  { fontSize: 12, color: '#9ca3af' },
// //   directionsBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#EBF7EE', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, alignSelf: 'flex-start', borderWidth: 1, borderColor: '#dcfce7' },
// //   directionsTxt: { fontSize: 13, color: GREEN, fontWeight: '600' },

// //   // Contact
// //   contactCard:      { borderRadius: 14, overflow: 'hidden', borderWidth: 0.5, borderColor: '#e5e7eb', marginTop: 4 },
// //   contactRow:       { flexDirection: 'row', alignItems: 'center', padding: 13, gap: 12, backgroundColor: '#fff' },
// //   contactRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#f1f5f9' },
// //   contactIcon:      { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
// //   contactText:      { flex: 1 },
// //   contactLabel:     { fontSize: 11, color: '#9ca3af', fontWeight: '500', marginBottom: 2 },
// //   contactValue:     { fontSize: 13, fontWeight: '600', color: '#1e293b' },

// //   // Form
// //   formCard:    { backgroundColor: '#f8fafc', borderRadius: 14, padding: 14, marginTop: 14, borderWidth: 0.5, borderColor: '#e5e7eb' },
// //   fieldWrap:   { marginBottom: 14 },
// //   fieldLabel:  { fontSize: 12, fontWeight: '600', color: '#374151', marginBottom: 6 },
// //   inputRow:    { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', paddingHorizontal: 12, height: 48 },
// //   textAreaRow: { height: 110, alignItems: 'flex-start', paddingTop: 12 },
// //   input:       { flex: 1, fontSize: 14, color: '#0f172a', padding: 0 },
// //   textArea:    { height: 80, textAlignVertical: 'top' },
// //   sendBtn:     { backgroundColor: '#25D366', borderRadius: 13, height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 },
// //   sendTxt:     { color: '#fff', fontSize: 15, fontWeight: '700' },
// //   formNote:    { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 10 },
// //   formNoteTxt: { flex: 1, fontSize: 11, color: '#9ca3af', lineHeight: 16 },

// //   // Social
// //   socialSection: { alignItems: 'center', paddingVertical: 20 },
// //   socialTitle:   { fontSize: 13, fontWeight: '600', color: '#64748b', marginBottom: 12 },
// //   socialRow:     { flexDirection: 'row', gap: 12 },
// //   socialBtn:     { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },

// //   // Footer
// //   footerNote:    { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#f0fdf4', borderRadius: 12, padding: 13, marginHorizontal: 14, borderWidth: 1, borderColor: '#dcfce7' },
// //   footerNoteTxt: { flex: 1, fontSize: 12, color: '#15803d', lineHeight: 18 },
// //   version:       { textAlign: 'center', fontSize: 11, color: '#d1d5db', marginTop: 16 },
// // });


// import React, { useState, useRef } from 'react';
// import {
//   View, Text, StyleSheet, ScrollView, TouchableOpacity,
//   Linking, Platform, StatusBar, TextInput, Alert,
//   ActivityIndicator, Animated, Dimensions,
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

// const { width } = Dimensions.get('window');
// const GREEN  = '#1B7A4E';
// const DARK   = '#0D3D2A';
// const MINT   = '#A8EEC8';

// const LOCATION = {
//   latitude: 17.37577,
//   longitude: 78.47751,
//   latitudeDelta: 0.005, // Made tighter so your specific street shows up clearly
//   longitudeDelta: 0.005,
// };

// const STATS = [
//   { number: '100+',   label: 'Brands' },
//   { number: '2000+', label: 'Products' },
//   { number: '40+',    label: 'Years' },
//   { number: 'PAN',   label: 'India' },
// ];

// const HIGHLIGHTS = [
//   { icon: 'leaf-outline',             color: '#15803d', bg: '#f0fdf4', label: 'Eco-Certified',   sub: 'Biodegradable range' },
//   { icon: 'shield-checkmark-outline', color: '#0369a1', bg: '#eff6ff', label: 'Quality Assured', sub: 'Verified brands only' },
//   { icon: 'people-outline',           color: '#7c3aed', bg: '#f5f3ff', label: '50+ Brands',      sub: 'Curated catalogue' },
//   { icon: 'car-outline',              color: '#b45309', bg: '#fef3c7', label: 'Pan India',        sub: 'Fast delivery' },
// ];

// // ── WHO WE SERVE — the creative section ──────────────────────────────────────
// const CUSTOMERS = [
//   {
//     icon: 'restaurant-outline',
//     label: 'Restaurants',
//     sub: 'Fine dining to QSRs',
//     color: '#be185d',
//     bg: '#fdf2f8',
//     accent: '#fce7f3',
//     tag: 'Dine-in & Takeaway',
//   },
//   {
//     icon: 'storefront-outline',
//     label: 'Caterers',
//     sub: 'Bulk supply, fast delivery',
//     color: '#7c3aed',
//     bg: '#f5f3ff',
//     accent: '#ede9fe',
//     tag: 'Events & Functions',
//   },
//   {
//     icon: 'business-outline',
//     label: 'Hotels',
//     sub: 'Premium eco-range',
//     color: '#0369a1',
//     bg: '#eff6ff',
//     accent: '#dbeafe',
//     tag: 'Banquets & Buffets',
//   },
//   {
//     icon: 'calendar-outline',
//     label: 'Event Planners',
//     sub: 'Wedding, corporate events',
//     color: '#b45309',
//     bg: '#fef3c7',
//     accent: '#fde68a',
//     tag: 'All Event Types',
//   },
//   {
//     icon: 'home-outline',
//     label: 'Home Customers',
//     sub: 'Parties & get-togethers',
//     color: '#15803d',
//     bg: '#f0fdf4',
//     accent: '#dcfce7',
//     tag: 'Min. ₹999 order',
//   },
//   {
//     icon: 'medkit-outline',
//     label: 'Hospitals',
//     sub: 'Hygienic disposables',
//     color: '#dc2626',
//     bg: '#fff1f2',
//     accent: '#fee2e2',
//     tag: 'Hygiene Certified',
//   },
//   {
//     icon: 'airplane-outline',
//     label: 'Cloud Kitchens',
//     sub: 'Delivery-ready packaging',
//     color: '#0891b2',
//     bg: '#ecfeff',
//     accent: '#cffafe',
//     tag: 'Zomato · Swiggy',
//   },
//   {
//     icon: 'people-circle-outline',
//     label: 'Distributors',
//     sub: 'District-level wholesale',
//     color: '#374151',
//     bg: '#f9fafb',
//     accent: '#f3f4f6',
//     tag: 'Reseller Welcome',
//   },
// ];

// const CONTACT_ITEMS = [
//   { icon: 'call-outline',     color: '#7c3aed', bg: '#ede9fe', label: 'Call Us',        value: '+91 93918 59517',          action: () => Linking.openURL('tel:+919391859517') },
//   { icon: 'logo-whatsapp',    color: '#25D366', bg: '#dcfce7', label: 'WhatsApp',       value: 'Chat with us',             action: () => Linking.openURL('https://wa.me/919391859517') },
//   { icon: 'mail-outline',     color: '#0369a1', bg: '#dbeafe', label: 'Email',          value: 'support@bhadracottage.in', action: () => Linking.openURL('mailto:support@bhadracottage.in') },
//   { icon: 'location-outline', color: GREEN,     bg: '#EBF7EE', label: 'Address',        value: 'Hyderabad, Telangana',     action: null },
//   { icon: 'time-outline',     color: '#b45309', bg: '#fef3c7', label: 'Business Hours', value: 'Mon–Sat: 9am – 6pm',      action: null },
//   { icon: 'cube-outline',     color: '#374151', bg: '#f1f5f9', label: 'Min. Order',     value: '₹999 per order',           action: null },
// ];

// const SD = Platform.select({
//   ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
//   android: { elevation: 2 },
// });

// // ── Customer Card ─────────────────────────────────────────────────────────────
// function CustomerCard({ item, index }) {
//   const scaleAnim = useRef(new Animated.Value(1)).current;

//   const onPressIn  = () => Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true }).start();
//   const onPressOut = () => Animated.spring(scaleAnim, { toValue: 1,    useNativeDriver: true }).start();

//   return (
//     <Animated.View style={[s.customerCard, { backgroundColor: item.bg, transform: [{ scale: scaleAnim }] }]}>
//       <TouchableOpacity
//         activeOpacity={1}
//         onPressIn={onPressIn}
//         onPressOut={onPressOut}
//         style={s.customerCardInner}
//       >
//         {/* Top row: icon + tag */}
//         <View style={s.customerTop}>
//           <View style={[s.customerIconBox, { backgroundColor: item.color + '18' }]}>
//             <Ionicons name={item.icon} size={22} color={item.color} />
//           </View>
//           <View style={[s.customerTag, { backgroundColor: item.accent }]}>
//             <Text style={[s.customerTagTxt, { color: item.color }]}>{item.tag}</Text>
//           </View>
//         </View>

//         {/* Label + sub */}
//         <Text style={[s.customerLabel, { color: item.color }]}>{item.label}</Text>
//         <Text style={s.customerSub}>{item.sub}</Text>

//         {/* Bottom accent line */}
//         <View style={[s.customerAccentLine, { backgroundColor: item.color + '40' }]} />
//       </TouchableOpacity>
//     </Animated.View>
//   );
// }

// // ── Main ──────────────────────────────────────────────────────────────────────
// export default function AboutScreen2() {
//   const [form, setForm]         = useState({ name: '', phone: '', message: '' });
//   const [sending, setSending]   = useState(false);
//   const [mapReady, setMapReady] = useState(false);
//   const scaleAnim               = useRef(new Animated.Value(1)).current;

//   const set = k => v => setForm(f => ({ ...f, [k]: v }));

//   const handleSend = async () => {
//     const { name, phone, message } = form;
//     if (!name.trim() || !phone.trim() || !message.trim()) {
//       Alert.alert('Missing fields', 'Please fill in all fields before sending.'); return;
//     }
//     if (phone.trim().length < 10) {
//       Alert.alert('Invalid phone', 'Please enter a valid phone number.'); return;
//     }
//     setSending(true);
//     Animated.sequence([
//       Animated.timing(scaleAnim, { toValue: 0.96, duration: 100, useNativeDriver: true }),
//       Animated.timing(scaleAnim, { toValue: 1,    duration: 100, useNativeDriver: true }),
//     ]).start();
//     try {
//       const msg = `New enquiry from app:%0AName: ${name}%0APhone: ${phone}%0AMessage: ${message}`;
//       await Linking.openURL(`https://wa.me/919391859517?text=${msg}`);
//       setForm({ name: '', phone: '', message: '' });
//       Alert.alert('Message sent!', 'We will get back to you shortly.');
//     } catch {
//       Alert.alert('Error', 'Could not send message. Please try calling us directly.');
//     } finally {
//       setSending(false);
//     }
//   };

//   return (
//     <View style={s.root}>
//       <StatusBar barStyle="light-content" backgroundColor={DARK} />
//       <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

//         {/* ── HERO ── */}
//         <View style={s.hero}>
//           <View style={s.logoRing}>
//             <View style={s.logoBox}>
//               <Ionicons name="leaf" size={28} color={MINT} />
//             </View>
//           </View>
//           <Text style={s.heroTitle}>Bhadra Cottage{'\n'}Industries</Text>
//           <Text style={s.heroSub}>India's Trusted Wholesale Eco-Disposables Supplier</Text>
//           <View style={s.statsRow}>
//             {STATS.map(({ number, label }) => (
//               <View key={label} style={s.statCard}>
//                 <Text style={s.statNum}>{number}</Text>
//                 <Text style={s.statLbl}>{label}</Text>
//               </View>
//             ))}
//           </View>
//           <View style={s.pillRow}>
//             {['Est. 2019', 'COD Available', 'Eco-Certified'].map(p => (
//               <View key={p} style={s.pill}>
//                 <Text style={s.pillTxt}>{p}</Text>
//               </View>
//             ))}
//           </View>
//         </View>

//         {/* ── ABOUT TEXT ── */}
//         <View style={s.section}>
//           <View style={s.sectionLabelRow}>
//             <View style={s.sectionDot} />
//             <Text style={s.sectionLabel}>WHO WE ARE</Text>
//           </View>
//           <Text style={s.sectionTitle}>About Us</Text>
//           <Text style={s.body}>
//             Bhadra Cottage Industries is a leading wholesale supplier of eco-friendly and
//             conventional disposable products, proudly serving businesses across India since 2019.
//           </Text>
//           <Text style={[s.body, { marginTop: 10 }]}>
//             We stock over 1,000 products across 50+ brands — from biodegradable palm-leaf
//             plates and bamboo cutlery to premium paper cups, aluminum trays, and plastic
//             containers — delivered fast, anywhere in India.
//           </Text>
//         </View>

//         {/* ── WHO WE SERVE — Creative Section ── */}
//         <View style={s.serveSection}>
//           {/* Header */}
//           <View style={s.serveSectionHeader}>
//             <View style={s.sectionLabelRow}>
//               <View style={s.sectionDot} />
//               <Text style={[s.sectionLabel, { color: MINT }]}>OUR CUSTOMERS</Text>
//             </View>
//             <Text style={s.serveSectionTitle}>Who We Supply To</Text>
//             <Text style={s.serveSectionSub}>
//               Trusted by 500+ businesses across India — from street-side caterers to five-star hotels
//             </Text>
//           </View>

//           {/* Cards grid */}
//           <View style={s.customerGrid}>
//             {CUSTOMERS.map((item, index) => (
//               <CustomerCard key={item.label} item={item} index={index} />
//             ))}
//           </View>

//           {/* Bottom CTA strip */}
//           <View style={s.serveCta}>
//             <View style={s.serveCtaLeft}>
//               <Ionicons name="checkmark-circle" size={16} color={MINT} />
//               <Text style={s.serveCtaTxt}>Any business type welcome · Min. order ₹999</Text>
//             </View>
//             <TouchableOpacity
//               style={s.serveCtaBtn}
//               onPress={() => Linking.openURL('https://wa.me/919391859517?text=Hi, I want to place a bulk order')}
//             >
//               <Text style={s.serveCtaBtnTxt}>Order Now</Text>
//               <Ionicons name="arrow-forward" size={13} color={DARK} />
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* ── HIGHLIGHTS ── */}
//         <View style={s.section}>
//           <View style={s.sectionLabelRow}>
//             <View style={s.sectionDot} />
//             <Text style={s.sectionLabel}>WHY CHOOSE US</Text>
//           </View>
//           <Text style={s.sectionTitle}>Our Strengths</Text>
//           <View style={s.highlightGrid}>
//             {HIGHLIGHTS.map(h => (
//               <View key={h.label} style={[s.highlightCard, { backgroundColor: h.bg }, SD]}>
//                 <View style={[s.highlightIcon, { backgroundColor: h.color + '22' }]}>
//                   <Ionicons name={h.icon} size={22} color={h.color} />
//                 </View>
//                 <Text style={[s.highlightLabel, { color: h.color }]}>{h.label}</Text>
//                 <Text style={[s.highlightSub, { color: h.color + 'aa' }]}>{h.sub}</Text>
//               </View>
//             ))}
//           </View>
//         </View>

//         {/* ── MAP ── */}
//         <View style={s.section}>
//           <View style={s.sectionLabelRow}>
//             <View style={s.sectionDot} />
//             <Text style={s.sectionLabel}>FIND US</Text>
//           </View>
//           <Text style={s.sectionTitle}>Our Location</Text>
//           <View style={s.mapCard}>
//             <MapView
//               style={s.map}
//               provider={PROVIDER_GOOGLE}
//               initialRegion={LOCATION}
//               onMapReady={() => setMapReady(true)}
//               scrollEnabled={false}
//               zoomEnabled={false}
//             >
//               <Marker
//                 coordinate={{ latitude: LOCATION.latitude, longitude: LOCATION.longitude }}
//                 title="Bhadra Cottage Industries"
//                 description="Hyderabad, Telangana"
//               />
//             </MapView>
//             {!mapReady && (
//               <View style={s.mapLoader}>
//                 <ActivityIndicator color={GREEN} />
//                 <Text style={s.mapLoaderTxt}>Loading map…</Text>
//               </View>
//             )}
//           </View>
// <TouchableOpacity
//   style={s.directionsBtn}
//   onPress={() => {
//     const mapQuery = encodeURIComponent('Bhadra Cottage Industries, Ashok Bazar Road, Afzal Gunj, Hyderabad');
//     Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${mapQuery}`);
//   }}
// >
//             <Ionicons name="navigate-outline" size={16} color={GREEN} />
//             <Text style={s.directionsTxt}>Get Directions</Text>
//           </TouchableOpacity>
//         </View>

//         {/* ── CONTACT INFO ── */}
//         <View style={s.section}>
//           <View style={s.sectionLabelRow}>
//             <View style={s.sectionDot} />
//             <Text style={s.sectionLabel}>REACH US</Text>
//           </View>
//           <Text style={s.sectionTitle}>Contact Information</Text>
//           <View style={s.contactCard}>
//             {CONTACT_ITEMS.map((item, idx) => (
//               <TouchableOpacity
//                 key={item.label}
//                 style={[s.contactRow, idx < CONTACT_ITEMS.length - 1 && s.contactRowBorder]}
//                 onPress={item.action || undefined}
//                 activeOpacity={item.action ? 0.7 : 1}
//               >
//                 <View style={[s.contactIcon, { backgroundColor: item.bg }]}>
//                   <Ionicons name={item.icon} size={18} color={item.color} />
//                 </View>
//                 <View style={s.contactText}>
//                   <Text style={s.contactLabel}>{item.label}</Text>
//                   <Text style={[s.contactValue, item.action && { color: GREEN }]}>{item.value}</Text>
//                 </View>
//                 {item.action && <Ionicons name="chevron-forward" size={14} color="#d1d5db" />}
//               </TouchableOpacity>
//             ))}
//           </View>
//         </View>

//         {/* ── MESSAGE FORM ── */}
//         <View style={s.section}>
//           <View style={s.sectionLabelRow}>
//             <View style={s.sectionDot} />
//             <Text style={s.sectionLabel}>GET IN TOUCH</Text>
//           </View>
//           <Text style={s.sectionTitle}>Send us a Message</Text>
//           <Text style={s.body}>
//             Have a bulk order query or need product information? We'll get back to you within 24 hours.
//           </Text>
//           <View style={s.formCard}>
//             <View style={s.fieldWrap}>
//               <Text style={s.fieldLabel}>Your Name *</Text>
//               <View style={s.inputRow}>
//                 <Ionicons name="person-outline" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
//                 <TextInput
//                   style={s.input}
//                   placeholder="e.g. Rahul Sharma"
//                   placeholderTextColor="#9ca3af"
//                   value={form.name}
//                   onChangeText={set('name')}
//                   autoCorrect={false}
//                 />
//               </View>
//             </View>
//             <View style={s.fieldWrap}>
//               <Text style={s.fieldLabel}>Phone Number *</Text>
//               <View style={s.inputRow}>
//                 <Ionicons name="call-outline" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
//                 <TextInput
//                   style={s.input}
//                   placeholder="10-digit mobile number"
//                   placeholderTextColor="#9ca3af"
//                   value={form.phone}
//                   onChangeText={set('phone')}
//                   keyboardType="phone-pad"
//                 />
//               </View>
//             </View>
//             <View style={s.fieldWrap}>
//               <Text style={s.fieldLabel}>Message *</Text>
//               <View style={[s.inputRow, s.textAreaRow]}>
//                 <TextInput
//                   style={[s.input, s.textArea]}
//                   placeholder="Tell us about your requirement, product query, or bulk order details…"
//                   placeholderTextColor="#9ca3af"
//                   value={form.message}
//                   onChangeText={set('message')}
//                   multiline
//                   numberOfLines={4}
//                   textAlignVertical="top"
//                 />
//               </View>
//             </View>
//             <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
//               <TouchableOpacity
//                 style={[s.sendBtn, sending && { opacity: 0.7 }]}
//                 onPress={handleSend}
//                 disabled={sending}
//                 activeOpacity={0.88}
//               >
//                 {sending
//                   ? <ActivityIndicator color="#fff" />
//                   : <>
//                       <Ionicons name="logo-whatsapp" size={18} color="#fff" />
//                       <Text style={s.sendTxt}>Send via WhatsApp</Text>
//                     </>
//                 }
//               </TouchableOpacity>
//             </Animated.View>
//             <View style={s.formNote}>
//               <Ionicons name="information-circle-outline" size={13} color="#9ca3af" />
//               <Text style={s.formNoteTxt}>
//                 Opens WhatsApp with your message pre-filled. We respond within 24 hours.
//               </Text>
//             </View>
//           </View>
//         </View>

//         {/* ── SOCIAL ── */}
//         <View style={s.socialSection}>
//           <Text style={s.socialTitle}>Follow Us</Text>
//           <View style={s.socialRow}>
//             {[
//               { icon: 'logo-instagram', color: '#E1306C', action: () => Alert.alert('Coming Soon', 'Instagram page coming soon!') },
//               { icon: 'logo-facebook',  color: '#1877F2', action: () => Alert.alert('Coming Soon', 'Facebook page coming soon!') },
//               { icon: 'logo-youtube',   color: '#FF0000', action: () => Alert.alert('Coming Soon', 'YouTube channel coming soon!') },
//             ].map(({ icon, color, action }) => (
//               <TouchableOpacity key={icon} style={[s.socialBtn, { backgroundColor: color + '15', borderColor: color + '30' }]} onPress={action}>
//                 <Ionicons name={icon} size={22} color={color} />
//               </TouchableOpacity>
//             ))}
//           </View>
//         </View>

//         {/* ── FOOTER NOTE ── */}
//         <View style={s.footerNote}>
//           <Ionicons name="shield-checkmark-outline" size={14} color={GREEN} />
//           <Text style={s.footerNoteTxt}>
//             Min. order ₹999 · Pan India delivery · Cash on Delivery available · Est. 2019
//           </Text>
//         </View>

//         <Text style={s.version}>Bhadra Cottage Industries · v1.0.0</Text>
//       </ScrollView>
//     </View>
//   );
// }

// const CARD_W = (width - 14 * 2 - 10) / 2;

// const s = StyleSheet.create({
//   root: { flex: 1, backgroundColor: '#f8fafc' },

//   // Hero
//   hero:      { backgroundColor: DARK, paddingTop: Platform.OS === 'ios' ? 20 : 20, paddingBottom: 28, alignItems: 'center', paddingHorizontal: 20 },
//   logoRing:  { width: 76, height: 76, borderRadius: 38, borderWidth: 2, borderColor: 'rgba(168,238,200,0.3)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
//   logoBox:   { width: 60, height: 60, borderRadius: 20, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' },
//   heroTitle: { color: '#fff', fontSize: 24, fontWeight: '700', letterSpacing: -0.5, marginBottom: 6, textAlign: 'center', lineHeight: 32 },
//   heroSub:   { color: 'rgba(255,255,255,0.6)', fontSize: 13, textAlign: 'center', lineHeight: 19, marginBottom: 20 },
//   statsRow:  { flexDirection: 'row', gap: 8, marginBottom: 16, width: '100%' },
//   statCard:  { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 10, alignItems: 'center' },
//   statNum:   { color: MINT, fontSize: 18, fontWeight: '700', letterSpacing: -0.5 },
//   statLbl:   { color: 'rgba(255,255,255,0.55)', fontSize: 10, marginTop: 2 },
//   pillRow:   { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
//   pill:      { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
//   pillTxt:   { color: '#fff', fontSize: 11, fontWeight: '600' },

//   // Generic section
//   section:        { backgroundColor: '#fff', margin: 14, marginBottom: 0, borderRadius: 18, padding: 18, borderWidth: 0.5, borderColor: '#e5e7eb', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6 }, android: { elevation: 1 } }) },
//   sectionLabelRow:{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
//   sectionDot:     { width: 6, height: 6, borderRadius: 3, backgroundColor: GREEN },
//   sectionLabel:   { fontSize: 10, fontWeight: '700', color: GREEN, letterSpacing: 1 },
//   sectionTitle:   { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 12, letterSpacing: -0.3 },
//   body:           { fontSize: 14, color: '#475569', lineHeight: 22 },

//   // ── WHO WE SERVE section — dark themed ──────────────────────────────────────
//   serveSection:       { backgroundColor: DARK, marginTop: 14, paddingBottom: 20 },
//   serveSectionHeader: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 14 },
//   serveSectionTitle:  { fontSize: 20, fontWeight: '700', color: '#fff', letterSpacing: -0.4, marginBottom: 5 },
//   serveSectionSub:    { fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 19 },

//   // Customer cards grid
//   customerGrid:     { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 10 },
//   customerCard:     { width: CARD_W, borderRadius: 16, overflow: 'hidden', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 }, android: { elevation: 3 } }) },
//   customerCardInner:{ padding: 14 },
//   customerTop:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
//   customerIconBox:  { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
//   customerTag:      { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 20 },
//   customerTagTxt:   { fontSize: 8, fontWeight: '700', letterSpacing: 0.3 },
//   customerLabel:    { fontSize: 14, fontWeight: '700', marginBottom: 3, letterSpacing: -0.2 },
//   customerSub:      { fontSize: 11, color: '#64748b', lineHeight: 15 },
//   customerAccentLine:{ height: 2, borderRadius: 2, marginTop: 12 },

//   // CTA strip at bottom of serve section
//   serveCta:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 14, marginTop: 16, backgroundColor: GREEN, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 },
//   serveCtaLeft:   { flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 },
//   serveCtaTxt:    { fontSize: 11, color: '#fff', fontWeight: '500', flex: 1, lineHeight: 16 },
//   serveCtaBtn:    { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: MINT, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
//   serveCtaBtnTxt: { fontSize: 12, fontWeight: '700', color: DARK },

//   // Highlights
//   highlightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
//   highlightCard: { width: '47%', borderRadius: 14, padding: 14, gap: 8 },
//   highlightIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
//   highlightLabel:{ fontSize: 13, fontWeight: '700' },
//   highlightSub:  { fontSize: 11, lineHeight: 16 },

//   // Map
//   mapCard:       { borderRadius: 14, overflow: 'hidden', height: 200, backgroundColor: '#f1f5f9', marginBottom: 10 },
//   map:           { width: '100%', height: '100%' },
//   mapLoader:     { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 8 },
//   mapLoaderTxt:  { fontSize: 12, color: '#9ca3af' },
//   directionsBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#EBF7EE', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, alignSelf: 'flex-start', borderWidth: 1, borderColor: '#dcfce7' },
//   directionsTxt: { fontSize: 13, color: GREEN, fontWeight: '600' },

//   // Contact
//   contactCard:      { borderRadius: 14, overflow: 'hidden', borderWidth: 0.5, borderColor: '#e5e7eb', marginTop: 4 },
//   contactRow:       { flexDirection: 'row', alignItems: 'center', padding: 13, gap: 12, backgroundColor: '#fff' },
//   contactRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#f1f5f9' },
//   contactIcon:      { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
//   contactText:      { flex: 1 },
//   contactLabel:     { fontSize: 11, color: '#9ca3af', fontWeight: '500', marginBottom: 2 },
//   contactValue:     { fontSize: 13, fontWeight: '600', color: '#1e293b' },

//   // Form
//   formCard:    { backgroundColor: '#f8fafc', borderRadius: 14, padding: 14, marginTop: 14, borderWidth: 0.5, borderColor: '#e5e7eb' },
//   fieldWrap:   { marginBottom: 14 },
//   fieldLabel:  { fontSize: 12, fontWeight: '600', color: '#374151', marginBottom: 6 },
//   inputRow:    { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', paddingHorizontal: 12, height: 48 },
//   textAreaRow: { height: 110, alignItems: 'flex-start', paddingTop: 12 },
//   input:       { flex: 1, fontSize: 14, color: '#0f172a', padding: 0 },
//   textArea:    { height: 80, textAlignVertical: 'top' },
//   sendBtn:     { backgroundColor: '#25D366', borderRadius: 13, height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 },
//   sendTxt:     { color: '#fff', fontSize: 15, fontWeight: '700' },
//   formNote:    { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 10 },
//   formNoteTxt: { flex: 1, fontSize: 11, color: '#9ca3af', lineHeight: 16 },

//   // Social
//   socialSection: { alignItems: 'center', paddingVertical: 20 },
//   socialTitle:   { fontSize: 13, fontWeight: '600', color: '#64748b', marginBottom: 12 },
//   socialRow:     { flexDirection: 'row', gap: 12 },
//   socialBtn:     { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },

//   // Footer
//   footerNote:    { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#f0fdf4', borderRadius: 12, padding: 13, marginHorizontal: 14, borderWidth: 1, borderColor: '#dcfce7' },
//   footerNoteTxt: { flex: 1, fontSize: 12, color: '#15803d', lineHeight: 18 },
//   version:       { textAlign: 'center', fontSize: 11, color: '#d1d5db', marginTop: 16 },
// });


import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Linking, Platform, StatusBar, TextInput, Alert,
  ActivityIndicator, Animated, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const GREEN  = '#1B7A4E';
const DARK   = '#0D3D2A';
const MINT   = '#A8EEC8';

const STATS = [
  { number: '100+',  label: 'Brands' },
  { number: '2000+', label: 'Products' },
  { number: '40+',   label: 'Years' },
  { number: 'PAN',   label: 'India' },
];

const HIGHLIGHTS = [
  { icon: 'leaf-outline',             color: '#15803d', bg: '#f0fdf4', label: 'Eco-Certified',   sub: 'Biodegradable range' },
  { icon: 'shield-checkmark-outline', color: '#0369a1', bg: '#eff6ff', label: 'Quality Assured', sub: 'Verified brands only' },
  { icon: 'people-outline',           color: '#7c3aed', bg: '#f5f3ff', label: '100+ Brands',     sub: 'Curated catalogue' },
  { icon: 'car-outline',              color: '#b45309', bg: '#fef3c7', label: 'Pan India',        sub: 'Fast delivery' },
];

const CUSTOMERS = [
  { icon: 'restaurant-outline',   label: 'Restaurants',    sub: 'Fine dining to QSRs',        color: '#be185d', bg: '#fdf2f8', accent: '#fce7f3', tag: 'Dine-in & Takeaway' },
  { icon: 'storefront-outline',   label: 'Caterers',       sub: 'Bulk supply, fast delivery', color: '#7c3aed', bg: '#f5f3ff', accent: '#ede9fe', tag: 'Events & Functions' },
  { icon: 'business-outline',     label: 'Hotels',         sub: 'Premium eco-range',          color: '#0369a1', bg: '#eff6ff', accent: '#dbeafe', tag: 'Banquets & Buffets' },
  { icon: 'calendar-outline',     label: 'Event Planners', sub: 'Wedding, corporate events',  color: '#b45309', bg: '#fef3c7', accent: '#fde68a', tag: 'All Event Types' },
  { icon: 'home-outline',         label: 'Home Customers', sub: 'Parties & get-togethers',   color: '#15803d', bg: '#f0fdf4', accent: '#dcfce7', tag: 'Min. ₹999 order' },
  { icon: 'medkit-outline',       label: 'Hospitals',      sub: 'Hygienic disposables',      color: '#dc2626', bg: '#fff1f2', accent: '#fee2e2', tag: 'Hygiene Certified' },
  { icon: 'airplane-outline',     label: 'Cloud Kitchens', sub: 'Delivery-ready packaging',  color: '#0891b2', bg: '#ecfeff', accent: '#cffafe', tag: 'Zomato · Swiggy' },
  { icon: 'people-circle-outline',label: 'Distributors',   sub: 'District-level wholesale',  color: '#374151', bg: '#f9fafb', accent: '#f3f4f6', tag: 'Reseller Welcome' },
];

const CONTACT_ITEMS = [
  { icon: 'call-outline',     color: '#7c3aed', bg: '#ede9fe', label: 'Call Us',        value: '+91 93918 59517',          action: () => Linking.openURL('tel:+919391859517') },
  { icon: 'logo-whatsapp',    color: '#25D366', bg: '#dcfce7', label: 'WhatsApp',       value: 'Chat with us',             action: () => Linking.openURL('https://wa.me/919391859517') },
  { icon: 'mail-outline',     color: '#0369a1', bg: '#dbeafe', label: 'Email',          value: 'support@bhadracottage.in', action: () => Linking.openURL('mailto:support@bhadracottage.in') },
  { icon: 'location-outline', color: GREEN,     bg: '#EBF7EE', label: 'Address',        value: 'Afzal Gunj, Hyderabad, Telangana', action: () => Linking.openURL('https://www.google.com/maps/search/?api=1&query=Bhadra+Cottage+Industries+Afzal+Gunj+Hyderabad') },
  { icon: 'time-outline',     color: '#b45309', bg: '#fef3c7', label: 'Business Hours', value: 'Mon–Sat: 9am – 6pm',      action: null },
  { icon: 'cube-outline',     color: '#374151', bg: '#f1f5f9', label: 'Min. Order',     value: '₹999 per order',           action: null },
];

const SD = Platform.select({
  ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
  android: { elevation: 2 },
});

const CARD_W = (width - 14 * 2 - 10) / 2;

// ── Customer Card ─────────────────────────────────────────────────────────────
function CustomerCard({ item }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const onPressIn  = () => Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(scaleAnim, { toValue: 1,    useNativeDriver: true }).start();
  return (
    <Animated.View style={[s.customerCard, { backgroundColor: item.bg, transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity activeOpacity={1} onPressIn={onPressIn} onPressOut={onPressOut} style={s.customerCardInner}>
        <View style={s.customerTop}>
          <View style={[s.customerIconBox, { backgroundColor: item.color + '18' }]}>
            <Ionicons name={item.icon} size={22} color={item.color} />
          </View>
          <View style={[s.customerTag, { backgroundColor: item.accent }]}>
            <Text style={[s.customerTagTxt, { color: item.color }]}>{item.tag}</Text>
          </View>
        </View>
        <Text style={[s.customerLabel, { color: item.color }]}>{item.label}</Text>
        <Text style={s.customerSub}>{item.sub}</Text>
        <View style={[s.customerAccentLine, { backgroundColor: item.color + '40' }]} />
      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AboutScreen2() {
  const [form, setForm]       = useState({ name: '', phone: '', message: '' });
  const [sending, setSending] = useState(false);
  const scaleAnim             = useRef(new Animated.Value(1)).current;
  const set = k => v => setForm(f => ({ ...f, [k]: v }));

  const handleSend = async () => {
    const { name, phone, message } = form;
    if (!name.trim() || !phone.trim() || !message.trim()) {
      Alert.alert('Missing fields', 'Please fill in all fields before sending.'); return;
    }
    if (phone.trim().length < 10) {
      Alert.alert('Invalid phone', 'Please enter a valid phone number.'); return;
    }
    setSending(true);
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1,    duration: 100, useNativeDriver: true }),
    ]).start();
    try {
      const msg = `New enquiry from app:%0AName: ${name}%0APhone: ${phone}%0AMessage: ${message}`;
      await Linking.openURL(`https://wa.me/919391859517?text=${msg}`);
      setForm({ name: '', phone: '', message: '' });
      Alert.alert('Message sent!', 'We will get back to you shortly.');
    } catch {
      Alert.alert('Error', 'Could not send message. Please try calling us directly.');
    } finally {
      setSending(false);
    }
  };

  const openMaps = () => {
    const query = encodeURIComponent('Bhadra Cottage Industries Afzal Gunj Hyderabad');
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* ── HERO ── */}
        <View style={s.hero}>
          <View style={s.logoRing}>
            <View style={s.logoBox}>
              <Ionicons name="leaf" size={28} color={MINT} />
            </View>
          </View>
          <Text style={s.heroTitle}>Bhadra Cottage{'\n'}Industries</Text>
          <Text style={s.heroSub}>India's Trusted Wholesale Eco-Disposables Supplier</Text>
          <View style={s.statsRow}>
            {STATS.map(({ number, label }) => (
              <View key={label} style={s.statCard}>
                <Text style={s.statNum}>{number}</Text>
                <Text style={s.statLbl}>{label}</Text>
              </View>
            ))}
          </View>
          <View style={s.pillRow}>
            {['Est. 1983', 'COD Available', 'Eco-Certified'].map(p => (
              <View key={p} style={s.pill}><Text style={s.pillTxt}>{p}</Text></View>
            ))}
          </View>
        </View>

        {/* ── ABOUT TEXT ── */}
        <View style={s.section}>
          <View style={s.sectionLabelRow}><View style={s.sectionDot} /><Text style={s.sectionLabel}>WHO WE ARE</Text></View>
          <Text style={s.sectionTitle}>About Us</Text>
          <Text style={s.body}>
            Bhadra Cottage Industries is a leading wholesale supplier of eco-friendly and
            conventional disposable products, proudly serving businesses across India since 1983.
          </Text>
          <Text style={[s.body, { marginTop: 10 }]}>
            We stock over 2,000 products across 100+ brands — from biodegradable palm-leaf
            plates and bamboo cutlery to premium paper cups, aluminum trays, and plastic
            containers — delivered fast, anywhere in India.
          </Text>
        </View>

        {/* ── WHO WE SERVE ── */}
        <View style={s.serveSection}>
          <View style={s.serveSectionHeader}>
            <View style={s.sectionLabelRow}>
              <View style={[s.sectionDot, { backgroundColor: MINT }]} />
              <Text style={[s.sectionLabel, { color: MINT }]}>OUR CUSTOMERS</Text>
            </View>
            <Text style={s.serveSectionTitle}>Who We Supply To</Text>
            <Text style={s.serveSectionSub}>
              Trusted by 500+ businesses across India — from street-side caterers to five-star hotels
            </Text>
          </View>
          <View style={s.customerGrid}>
            {CUSTOMERS.map(item => <CustomerCard key={item.label} item={item} />)}
          </View>
          <View style={s.serveCta}>
            <View style={s.serveCtaLeft}>
              <Ionicons name="checkmark-circle" size={16} color={MINT} />
              <Text style={s.serveCtaTxt}>Any business type welcome · Min. order ₹999</Text>
            </View>
            <TouchableOpacity
              style={s.serveCtaBtn}
              onPress={() => Linking.openURL('https://wa.me/919391859517?text=Hi, I want to place a bulk order')}
            >
              <Text style={s.serveCtaBtnTxt}>Order Now</Text>
              <Ionicons name="arrow-forward" size={13} color={DARK} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── HIGHLIGHTS ── */}
        <View style={s.section}>
          <View style={s.sectionLabelRow}><View style={s.sectionDot} /><Text style={s.sectionLabel}>WHY CHOOSE US</Text></View>
          <Text style={s.sectionTitle}>Our Strengths</Text>
          <View style={s.highlightGrid}>
            {HIGHLIGHTS.map(h => (
              <View key={h.label} style={[s.highlightCard, { backgroundColor: h.bg }, SD]}>
                <View style={[s.highlightIcon, { backgroundColor: h.color + '22' }]}>
                  <Ionicons name={h.icon} size={22} color={h.color} />
                </View>
                <Text style={[s.highlightLabel, { color: h.color }]}>{h.label}</Text>
                <Text style={[s.highlightSub, { color: h.color + 'aa' }]}>{h.sub}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── MAP — no API key needed, pure React Native ── */}
        <View style={s.section}>
          <View style={s.sectionLabelRow}><View style={s.sectionDot} /><Text style={s.sectionLabel}>FIND US</Text></View>
          <Text style={s.sectionTitle}>Our Location</Text>

          <TouchableOpacity style={s.mapCard} activeOpacity={0.88} onPress={openMaps}>
            {/* Decorative map background */}
            <View style={s.mapBg}>
              {/* Road lines */}
              <View style={s.mapRoadH} />
              <View style={s.mapRoadV} />
              <View style={s.mapRoadH2} />
              <View style={s.mapRoadV2} />
              {/* Grid */}
              <View style={s.mapGrid1} />
              <View style={s.mapGrid2} />
              <View style={s.mapGrid3} />
              <View style={s.mapGrid4} />
              {/* Pin */}
              <View style={s.mapPinWrap}>
                <View style={s.mapPulse} />
                <View style={s.mapPinOuter}>
                  <View style={s.mapPinInner}>
                    <Ionicons name="location" size={20} color="#fff" />
                  </View>
                </View>
                <View style={s.mapPinTip} />
              </View>
              {/* Label card */}
              <View style={s.mapLabelCard}>
                <Ionicons name="leaf" size={11} color={GREEN} />
                <View>
                  <Text style={s.mapLabelName}>Bhadra Cottage Industries</Text>
                  <Text style={s.mapLabelAddr}>Afzal Gunj, Hyderabad</Text>
                </View>
              </View>
              {/* Open maps pill */}
              <View style={s.mapOpenPill}>
                <Ionicons name="map-outline" size={11} color="#fff" />
                <Text style={s.mapOpenTxt}>Open in Google Maps</Text>
              </View>
            </View>
          </TouchableOpacity>

          <View style={s.mapBtns}>
            <TouchableOpacity style={s.mapBtn} onPress={openMaps}>
              <Ionicons name="navigate-outline" size={15} color={GREEN} />
              <Text style={s.mapBtnTxt}>Get Directions</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.mapBtnWhatsapp}
              onPress={() => Linking.openURL('https://wa.me/919391859517?text=Hi, please share your exact location')}>
              <Ionicons name="logo-whatsapp" size={15} color="#25D366" />
              <Text style={s.mapBtnWhatsappTxt}>Ask on WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── CONTACT INFO ── */}
        <View style={s.section}>
          <View style={s.sectionLabelRow}><View style={s.sectionDot} /><Text style={s.sectionLabel}>REACH US</Text></View>
          <Text style={s.sectionTitle}>Contact Information</Text>
          <View style={s.contactCard}>
            {CONTACT_ITEMS.map((item, idx) => (
              <TouchableOpacity
                key={item.label}
                style={[s.contactRow, idx < CONTACT_ITEMS.length - 1 && s.contactRowBorder]}
                onPress={item.action || undefined}
                activeOpacity={item.action ? 0.7 : 1}
              >
                <View style={[s.contactIcon, { backgroundColor: item.bg }]}>
                  <Ionicons name={item.icon} size={18} color={item.color} />
                </View>
                <View style={s.contactText}>
                  <Text style={s.contactLabel}>{item.label}</Text>
                  <Text style={[s.contactValue, item.action && { color: GREEN }]}>{item.value}</Text>
                </View>
                {item.action && <Ionicons name="chevron-forward" size={14} color="#d1d5db" />}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── MESSAGE FORM ── */}
        <View style={s.section}>
          <View style={s.sectionLabelRow}><View style={s.sectionDot} /><Text style={s.sectionLabel}>GET IN TOUCH</Text></View>
          <Text style={s.sectionTitle}>Send us a Message</Text>
          <Text style={s.body}>Have a bulk order query or need product information? We'll get back to you within 24 hours.</Text>
          <View style={s.formCard}>
            {/* Name */}
            <View style={s.fieldWrap}>
              <Text style={s.fieldLabel}>Your Name *</Text>
              <View style={s.inputRow}>
                <Ionicons name="person-outline" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
                <TextInput style={s.input} placeholder="e.g. Rahul Sharma" placeholderTextColor="#9ca3af" value={form.name} onChangeText={set('name')} autoCorrect={false} />
              </View>
            </View>
            {/* Phone */}
            <View style={s.fieldWrap}>
              <Text style={s.fieldLabel}>Phone Number *</Text>
              <View style={s.inputRow}>
                <Ionicons name="call-outline" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
                <TextInput style={s.input} placeholder="10-digit mobile number" placeholderTextColor="#9ca3af" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
              </View>
            </View>
            {/* Message */}
            <View style={s.fieldWrap}>
              <Text style={s.fieldLabel}>Message *</Text>
              <View style={[s.inputRow, s.textAreaRow]}>
                <TextInput style={[s.input, s.textArea]} placeholder="Tell us about your requirement…" placeholderTextColor="#9ca3af" value={form.message} onChangeText={set('message')} multiline numberOfLines={4} textAlignVertical="top" />
              </View>
            </View>
            {/* Submit */}
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <TouchableOpacity style={[s.sendBtn, sending && { opacity: 0.7 }]} onPress={handleSend} disabled={sending} activeOpacity={0.88}>
                {sending
                  ? <ActivityIndicator color="#fff" />
                  : <><Ionicons name="logo-whatsapp" size={18} color="#fff" /><Text style={s.sendTxt}>Send via WhatsApp</Text></>
                }
              </TouchableOpacity>
            </Animated.View>
            <View style={s.formNote}>
              <Ionicons name="information-circle-outline" size={13} color="#9ca3af" />
              <Text style={s.formNoteTxt}>Opens WhatsApp with your message pre-filled. We respond within 24 hours.</Text>
            </View>
          </View>
        </View>

        {/* ── SOCIAL ── */}
        <View style={s.socialSection}>
          <Text style={s.socialTitle}>Follow Us</Text>
          <View style={s.socialRow}>
            {[
              { icon: 'logo-instagram', color: '#E1306C', action: () => Alert.alert('Coming Soon', 'Instagram page coming soon!') },
              { icon: 'logo-facebook',  color: '#1877F2', action: () => Alert.alert('Coming Soon', 'Facebook page coming soon!') },
              { icon: 'logo-youtube',   color: '#FF0000', action: () => Alert.alert('Coming Soon', 'YouTube channel coming soon!') },
            ].map(({ icon, color, action }) => (
              <TouchableOpacity key={icon} style={[s.socialBtn, { backgroundColor: color + '15', borderColor: color + '30' }]} onPress={action}>
                <Ionicons name={icon} size={22} color={color} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── FOOTER NOTE ── */}
        <View style={s.footerNote}>
          <Ionicons name="shield-checkmark-outline" size={14} color={GREEN} />
          <Text style={s.footerNoteTxt}>Min. order ₹999 · Pan India delivery · Cash on Delivery available · Est. 1983</Text>
        </View>
        <Text style={s.version}>Bhadra Cottage Industries · v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f8fafc' },

  // Hero
  hero:      { backgroundColor: DARK, paddingTop: Platform.OS === 'ios' ? 20 : 20, paddingBottom: 28, alignItems: 'center', paddingHorizontal: 20 },
  logoRing:  { width: 76, height: 76, borderRadius: 38, borderWidth: 2, borderColor: 'rgba(168,238,200,0.3)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  logoBox:   { width: 60, height: 60, borderRadius: 20, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { color: '#fff', fontSize: 24, fontWeight: '700', letterSpacing: -0.5, marginBottom: 6, textAlign: 'center', lineHeight: 32 },
  heroSub:   { color: 'rgba(255,255,255,0.6)', fontSize: 13, textAlign: 'center', lineHeight: 19, marginBottom: 20 },
  statsRow:  { flexDirection: 'row', gap: 8, marginBottom: 16, width: '100%' },
  statCard:  { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 10, alignItems: 'center' },
  statNum:   { color: MINT, fontSize: 18, fontWeight: '700', letterSpacing: -0.5 },
  statLbl:   { color: 'rgba(255,255,255,0.55)', fontSize: 10, marginTop: 2 },
  pillRow:   { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  pill:      { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  pillTxt:   { color: '#fff', fontSize: 11, fontWeight: '600' },

  // Section
  section:        { backgroundColor: '#fff', margin: 14, marginBottom: 0, borderRadius: 18, padding: 18, borderWidth: 0.5, borderColor: '#e5e7eb', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6 }, android: { elevation: 1 } }) },
  sectionLabelRow:{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  sectionDot:     { width: 6, height: 6, borderRadius: 3, backgroundColor: GREEN },
  sectionLabel:   { fontSize: 10, fontWeight: '700', color: GREEN, letterSpacing: 1 },
  sectionTitle:   { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 12, letterSpacing: -0.3 },
  body:           { fontSize: 14, color: '#475569', lineHeight: 22 },

  // Serve section
  serveSection:       { backgroundColor: DARK, marginTop: 14, paddingBottom: 20 },
  serveSectionHeader: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 14 },
  serveSectionTitle:  { fontSize: 20, fontWeight: '700', color: '#fff', letterSpacing: -0.4, marginBottom: 5 },
  serveSectionSub:    { fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 19 },
  customerGrid:       { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 10 },
  customerCard:       { width: CARD_W, borderRadius: 16, overflow: 'hidden', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 }, android: { elevation: 3 } }) },
  customerCardInner:  { padding: 14 },
  customerTop:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  customerIconBox:    { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  customerTag:        { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 20 },
  customerTagTxt:     { fontSize: 8, fontWeight: '700', letterSpacing: 0.3 },
  customerLabel:      { fontSize: 14, fontWeight: '700', marginBottom: 3, letterSpacing: -0.2 },
  customerSub:        { fontSize: 11, color: '#64748b', lineHeight: 15 },
  customerAccentLine: { height: 2, borderRadius: 2, marginTop: 12 },
  serveCta:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 14, marginTop: 16, backgroundColor: GREEN, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 },
  serveCtaLeft:       { flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 },
  serveCtaTxt:        { fontSize: 11, color: '#fff', fontWeight: '500', flex: 1, lineHeight: 16 },
  serveCtaBtn:        { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: MINT, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  serveCtaBtnTxt:     { fontSize: 12, fontWeight: '700', color: DARK },

  // Highlights
  highlightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  highlightCard: { width: '47%', borderRadius: 14, padding: 14, gap: 8 },
  highlightIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  highlightLabel:{ fontSize: 13, fontWeight: '700' },
  highlightSub:  { fontSize: 11, lineHeight: 16 },

  // Map — pure RN, no native module
  mapCard:       { borderRadius: 14, overflow: 'hidden', marginBottom: 12, ...SD },
  mapBg:         { height: 200, backgroundColor: '#e8f5ee', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  mapRoadH:      { position: 'absolute', left: 0, right: 0, top: '48%', height: 10, backgroundColor: '#fff', opacity: 0.8 },
  mapRoadV:      { position: 'absolute', top: 0, bottom: 0, left: '48%', width: 10, backgroundColor: '#fff', opacity: 0.8 },
  mapRoadH2:     { position: 'absolute', left: 0, right: 0, top: '72%', height: 5, backgroundColor: '#fff', opacity: 0.5 },
  mapRoadV2:     { position: 'absolute', top: 0, bottom: 0, left: '25%', width: 5, backgroundColor: '#fff', opacity: 0.5 },
  mapGrid1:      { position: 'absolute', left: 0, right: 0, top: '25%', height: 1, backgroundColor: '#c8e6d8' },
  mapGrid2:      { position: 'absolute', left: 0, right: 0, top: '75%', height: 1, backgroundColor: '#c8e6d8' },
  mapGrid3:      { position: 'absolute', top: 0, bottom: 0, left: '70%', width: 1, backgroundColor: '#c8e6d8' },
  mapGrid4:      { position: 'absolute', top: 0, bottom: 0, left: '10%', width: 1, backgroundColor: '#c8e6d8' },
  mapPinWrap:    { alignItems: 'center', zIndex: 10 },
  mapPulse:      { position: 'absolute', width: 56, height: 56, borderRadius: 28, backgroundColor: GREEN + '22', top: -8 },
  mapPinOuter:   { width: 44, height: 44, borderRadius: 22, backgroundColor: GREEN + '33', alignItems: 'center', justifyContent: 'center' },
  mapPinInner:   { width: 34, height: 34, borderRadius: 17, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' },
  mapPinTip:     { width: 8, height: 8, backgroundColor: GREEN, borderRadius: 4, marginTop: -4, transform: [{ rotate: '45deg' }] },
  mapLabelCard:  { position: 'absolute', bottom: 36, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7, borderWidth: 0.5, borderColor: '#e5e7eb', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6 }, android: { elevation: 4 } }) },
  mapLabelName:  { fontSize: 11, fontWeight: '700', color: DARK },
  mapLabelAddr:  { fontSize: 10, color: '#64748b' },
  mapOpenPill:   { position: 'absolute', bottom: 8, right: 8, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(13,61,42,0.75)', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4 },
  mapOpenTxt:    { color: '#fff', fontSize: 10, fontWeight: '600' },
  mapBtns:       { flexDirection: 'row', gap: 10 },
  mapBtn:        { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#EBF7EE', borderRadius: 10, paddingVertical: 10, borderWidth: 1, borderColor: '#dcfce7' },
  mapBtnTxt:     { fontSize: 12, color: GREEN, fontWeight: '600' },
  mapBtnWhatsapp:{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#f0fdf4', borderRadius: 10, paddingVertical: 10, borderWidth: 1, borderColor: '#dcfce7' },
  mapBtnWhatsappTxt:{ fontSize: 12, color: '#25D366', fontWeight: '600' },

  // Contact
  contactCard:      { borderRadius: 14, overflow: 'hidden', borderWidth: 0.5, borderColor: '#e5e7eb', marginTop: 4 },
  contactRow:       { flexDirection: 'row', alignItems: 'center', padding: 13, gap: 12, backgroundColor: '#fff' },
  contactRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#f1f5f9' },
  contactIcon:      { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  contactText:      { flex: 1 },
  contactLabel:     { fontSize: 11, color: '#9ca3af', fontWeight: '500', marginBottom: 2 },
  contactValue:     { fontSize: 13, fontWeight: '600', color: '#1e293b' },

  // Form
  formCard:    { backgroundColor: '#f8fafc', borderRadius: 14, padding: 14, marginTop: 14, borderWidth: 0.5, borderColor: '#e5e7eb' },
  fieldWrap:   { marginBottom: 14 },
  fieldLabel:  { fontSize: 12, fontWeight: '600', color: '#374151', marginBottom: 6 },
  inputRow:    { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', paddingHorizontal: 12, height: 48 },
  textAreaRow: { height: 110, alignItems: 'flex-start', paddingTop: 12 },
  input:       { flex: 1, fontSize: 14, color: '#0f172a', padding: 0 },
  textArea:    { height: 80, textAlignVertical: 'top' },
  sendBtn:     { backgroundColor: '#25D366', borderRadius: 13, height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 },
  sendTxt:     { color: '#fff', fontSize: 15, fontWeight: '700' },
  formNote:    { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 10 },
  formNoteTxt: { flex: 1, fontSize: 11, color: '#9ca3af', lineHeight: 16 },

  // Social
  socialSection: { alignItems: 'center', paddingVertical: 20 },
  socialTitle:   { fontSize: 13, fontWeight: '600', color: '#64748b', marginBottom: 12 },
  socialRow:     { flexDirection: 'row', gap: 12 },
  socialBtn:     { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },

  // Footer
  footerNote:    { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#f0fdf4', borderRadius: 12, padding: 13, marginHorizontal: 14, borderWidth: 1, borderColor: '#dcfce7' },
  footerNoteTxt: { flex: 1, fontSize: 12, color: '#15803d', lineHeight: 18 },
  version:       { textAlign: 'center', fontSize: 11, color: '#d1d5db', marginTop: 16 },
});