import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, ActivityIndicator, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const GREEN = '#1B7A4E';
const DARK  = '#0D3D2A';
const STORE_KEY = 'savedAddresses';

const EMPTY_FORM = { label: '', fullName: '', phone: '', street: '', city: '', state: '', pincode: '' };

export default function SavedAddressesScreen() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [adding, setAdding]       = useState(false);
  const [form, setForm]           = useState(EMPTY_FORM);

  useEffect(() => {
    AsyncStorage.getItem(STORE_KEY)
      .then(v => { if (v) setAddresses(JSON.parse(v)); })
      .finally(() => setLoading(false));
  }, []);

  const save = async (list) => {
    setAddresses(list);
    await AsyncStorage.setItem(STORE_KEY, JSON.stringify(list));
  };

  const handleAdd = async () => {
    const { fullName, phone, street, city, pincode } = form;
    if (!fullName || !phone || !street || !city || !pincode) {
      Alert.alert('Missing fields', 'Please fill all required fields.'); return;
    }
    const newAddr = { ...form, id: Date.now().toString() };
    await save([...addresses, newAddr]);
    setForm(EMPTY_FORM);
    setAdding(false);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete address', 'Remove this address?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => save(addresses.filter(a => a.id !== id)) },
    ]);
  };

  const set = k => v => setForm(f => ({ ...f, [k]: v }));

  if (loading) return <View style={s.center}><ActivityIndicator color={GREEN} /></View>;

  return (
    <View style={s.root}>
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }}>

        {addresses.length === 0 && !adding && (
          <View style={s.empty}>
            <Ionicons name="location-outline" size={44} color="#d1d5db" />
            <Text style={s.emptyTitle}>No saved addresses</Text>
            <Text style={s.emptySub}>Add a delivery address to speed up checkout.</Text>
          </View>
        )}

        {addresses.map(addr => (
          <View key={addr.id} style={s.card}>
            <View style={s.cardHead}>
              <View style={s.labelBadge}>
                <Ionicons name="location" size={12} color={GREEN} />
                <Text style={s.labelTxt}>{addr.label || 'Home'}</Text>
              </View>
              <TouchableOpacity onPress={() => handleDelete(addr.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="trash-outline" size={17} color="#ef4444" />
              </TouchableOpacity>
            </View>
            <Text style={s.addrName}>{addr.fullName}</Text>
            <Text style={s.addrLine}>{addr.street}</Text>
            <Text style={s.addrLine}>{[addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}</Text>
            <Text style={s.addrPhone}>{addr.phone}</Text>
          </View>
        ))}

        {adding ? (
          <View style={s.formCard}>
            <Text style={s.formTitle}>New address</Text>
            {[
              { key: 'label',    label: 'Label (e.g. Home, Office)', placeholder: 'Home' },
              { key: 'fullName', label: 'Full Name *',               placeholder: 'John Doe' },
              { key: 'phone',    label: 'Phone *',                   placeholder: '10-digit number', kb: 'phone-pad' },
              { key: 'street',   label: 'Street *',                  placeholder: 'House, Area' },
              { key: 'city',     label: 'City *',                    placeholder: 'Hyderabad' },
              { key: 'state',    label: 'State',                     placeholder: 'Telangana' },
              { key: 'pincode',  label: 'Pincode *',                 placeholder: '500001', kb: 'numeric' },
            ].map(f => (
              <View key={f.key} style={s.fieldWrap}>
                <Text style={s.fieldLabel}>{f.label}</Text>
                <View style={s.inputWrap}>
                  <Text
                    style={s.input}
                    onPress={() => {}}
                  />
                  {/* Using TextInput properly */}
                  <TextInputField value={form[f.key]} onChange={set(f.key)} placeholder={f.placeholder} kb={f.kb} />
                </View>
              </View>
            ))}
            <View style={s.formBtns}>
              <TouchableOpacity style={s.cancelBtn} onPress={() => { setAdding(false); setForm(EMPTY_FORM); }}>
                <Text style={s.cancelTxt}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.saveBtn} onPress={handleAdd}>
                <Text style={s.saveTxt}>Save address</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity style={s.addBtn} onPress={() => setAdding(true)}>
            <Ionicons name="add-circle-outline" size={20} color={GREEN} />
            <Text style={s.addTxt}>Add new address</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

import { TextInput } from 'react-native';
function TextInputField({ value, onChange, placeholder, kb }) {
  return (
    <TextInput
      style={{ flex: 1, fontSize: 14, color: '#0f172a', padding: 0 }}
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor="#9ca3af"
      keyboardType={kb || 'default'}
      autoCorrect={false}
    />
  );
}

const s = StyleSheet.create({
  root:        { flex: 1, backgroundColor: '#f8fafc' },
  center:      { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty:       { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyTitle:  { fontSize: 17, fontWeight: '700', color: '#1f2937' },
  emptySub:    { fontSize: 13, color: '#9ca3af', textAlign: 'center' },
  card:        { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 0.5, borderColor: '#e5e7eb' },
  cardHead:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  labelBadge:  { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EBF7EE', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  labelTxt:    { fontSize: 11, color: GREEN, fontWeight: '700' },
  addrName:    { fontSize: 14, fontWeight: '600', color: '#1e293b', marginBottom: 3 },
  addrLine:    { fontSize: 13, color: '#64748b', lineHeight: 19 },
  addrPhone:   { fontSize: 12, color: '#94a3b8', marginTop: 4 },
  formCard:    { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 0.5, borderColor: '#e5e7eb', marginBottom: 10 },
  formTitle:   { fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 14 },
  fieldWrap:   { marginBottom: 12 },
  fieldLabel:  { fontSize: 12, fontWeight: '600', color: '#374151', marginBottom: 5 },
  inputWrap:   { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', paddingHorizontal: 12, height: 46 },
  input:       { flex: 1, fontSize: 14, color: '#0f172a', padding: 0 },
  formBtns:    { flexDirection: 'row', gap: 10, marginTop: 6 },
  cancelBtn:   { flex: 1, height: 46, borderRadius: 12, borderWidth: 1.5, borderColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center' },
  cancelTxt:   { fontSize: 14, fontWeight: '600', color: '#64748b' },
  saveBtn:     { flex: 2, height: 46, borderRadius: 12, backgroundColor: GREEN, justifyContent: 'center', alignItems: 'center' },
  saveTxt:     { fontSize: 14, fontWeight: '700', color: '#fff' },
  addBtn:      { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1.5, borderColor: '#dcfce7', padding: 14, justifyContent: 'center', marginTop: 4 },
  addTxt:      { fontSize: 14, fontWeight: '600', color: GREEN },
});