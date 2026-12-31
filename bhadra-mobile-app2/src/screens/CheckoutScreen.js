import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { getProductImage } from '../utils/imageUtils';

const GREEN = '#1B7A4E';
const DARK  = '#0D3D2A';

function Field({ label, placeholder, value, onChangeText, keyboardType, icon }) {
  return (
    <View style={s.fieldWrap}>
      <Text style={s.fieldLabel}>{label}</Text>
      <View style={s.inputRow}>
        {icon && <Ionicons name={icon} size={16} color="#9ca3af" style={{ marginRight: 8 }} />}
        <TextInput
          style={s.input}
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType || 'default'}
          autoCorrect={false}
        />
      </View>
    </View>
  );
}

export default function CheckoutScreen({ navigation }) {
  const { getCartTotal, cartItems, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    fullName: '', phone: '', street: '', city: '', state: '', pincode: '',
  });

  const total       = getCartTotal();
  const shippingFee = total > 500 ? 0 : 50;
  const finalTotal  = total + shippingFee;

  const set = (field) => (val) => setAddress((prev) => ({ ...prev, [field]: val }));

  const handlePlaceOrder = async () => {
    const { fullName, phone, street, city, pincode } = address;
    if (!fullName || !phone || !street || !city || !pincode) {
      Alert.alert('Missing Details', 'Please fill out all required shipping address fields.');
      return;
    }
    if (phone.length < 10) {
      Alert.alert('Invalid Phone', 'Please enter a valid 10-digit phone number.');
      return;
    }

    setLoading(true);
    try {
      const userDataStr = await AsyncStorage.getItem('userData');
      if (!userDataStr) {
        Alert.alert('Not Logged In', 'Please log in to place an order.');
        setLoading(false);
        return;
      }
      const user = JSON.parse(userDataStr);
      const userId = user._id || user.id;

      const orderData = {
        userId,
        cartItems: cartItems.map(item => ({
          productId: item._id,
          title    : item.title,
          price    : parseFloat(item.salePrice > 0 ? item.salePrice : item.price),
          quantity : item.quantity,
          image    : getProductImage(item) || '',
        })),
        addressInfo  : address,
        totalAmount  : finalTotal,
        orderStatus  : 'pending',
        paymentMethod: 'COD',
      };

      const res  = await fetch('https://api.bhadracottage.in/api/shop/order/create', {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify(orderData),
      });
      const data = await res.json();

      if (data?.success) {
        clearCart(); // ✅ clear cart after successful order
        Alert.alert(
          '🎉 Order Placed!',
          `Your order of ₹${finalTotal.toFixed(2)} has been placed successfully.\n\nWe'll deliver to ${city}.`,
          [{ text: 'View Orders', onPress: () => navigation.navigate('MyOrders') }]
        );
      } else {
        Alert.alert('Error', data?.message || 'Could not place order. Please try again.');
      }
    } catch (err) {
      console.error('Order error:', err);
      Alert.alert('Network Error', 'Could not connect to server. Please check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={s.container}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

        {/* Order summary */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Order Summary</Text>
          {cartItems.map((item) => {
            const price = parseFloat(item.salePrice > 0 ? item.salePrice : item.price) || 0;
            return (
              <View key={item._id} style={s.orderItem}>
                <Text style={s.orderItemName} numberOfLines={1}>{item.title} × {item.quantity}</Text>
                <Text style={s.orderItemPrice}>₹{(price * item.quantity).toFixed(2)}</Text>
              </View>
            );
          })}
          <View style={s.divider} />
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Subtotal</Text>
            <Text style={s.summaryValue}>₹{total.toFixed(2)}</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Shipping</Text>
            <Text style={[s.summaryValue, shippingFee === 0 && { color: GREEN }]}>
              {shippingFee === 0 ? 'FREE' : `₹${shippingFee.toFixed(2)}`}
            </Text>
          </View>
          <View style={s.divider} />
          <View style={s.summaryRow}>
            <Text style={s.totalLabel}>Total to Pay</Text>
            <Text style={s.totalValue}>₹{finalTotal.toFixed(2)}</Text>
          </View>
        </View>

        {/* Shipping address */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Delivery Address</Text>
          <Field label="Full Name *"     placeholder="John Doe"               value={address.fullName} onChangeText={set('fullName')} icon="person-outline" />
          <Field label="Phone Number *"  placeholder="10-digit mobile number" value={address.phone}    onChangeText={set('phone')}    keyboardType="phone-pad" icon="call-outline" />
          <Field label="Street Address *"placeholder="House No, Building, Area" value={address.street} onChangeText={set('street')}  icon="location-outline" />
          <View style={s.rowFields}>
            <View style={{ flex: 1 }}>
              <Field label="City *"    placeholder="Hyderabad" value={address.city}    onChangeText={set('city')} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Field label="Pincode *" placeholder="500001"    value={address.pincode} onChangeText={set('pincode')} keyboardType="numeric" />
            </View>
          </View>
          <Field label="State" placeholder="Telangana" value={address.state} onChangeText={set('state')} />
        </View>

        {/* Payment method */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Payment Method</Text>
          <View style={s.paymentRow}>
            <View style={s.paymentIcon}>
              <Ionicons name="cash-outline" size={20} color={GREEN} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.paymentLabel}>Cash on Delivery</Text>
              <Text style={s.paymentSub}>Pay when your order arrives</Text>
            </View>
            <View style={s.paymentCheck}>
              <Ionicons name="checkmark-circle" size={20} color={GREEN} />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sticky bottom */}
      <View style={s.bottomBar}>
        <TouchableOpacity
          style={[s.placeBtn, loading && { opacity: 0.7 }]}
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : (
              <>
                <Text style={s.placeBtnTxt}>Confirm & Place Order · ₹{finalTotal.toFixed(2)}</Text>
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
              </>
            )
          }
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#f8fafc' },
  section:        { backgroundColor: '#fff', padding: 18, marginBottom: 8, borderBottomWidth: 0.5, borderTopWidth: 0.5, borderColor: '#e5e7eb' },
  sectionTitle:   { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 14 },
  orderItem:      { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  orderItemName:  { flex: 1, fontSize: 13, color: '#6b7280', paddingRight: 8 },
  orderItemPrice: { fontSize: 13, color: '#1f2937', fontWeight: '500' },
  divider:        { height: 0.5, backgroundColor: '#e5e7eb', marginVertical: 10 },
  summaryRow:     { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  summaryLabel:   { fontSize: 13, color: '#6b7280' },
  summaryValue:   { fontSize: 13, color: '#1f2937', fontWeight: '500' },
  totalLabel:     { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  totalValue:     { fontSize: 18, fontWeight: '700', color: GREEN },
  fieldWrap:      { marginBottom: 14 },
  fieldLabel:     { fontSize: 12, fontWeight: '600', color: '#374151', marginBottom: 6 },
  inputRow:       { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', paddingHorizontal: 12, height: 48 },
  input:          { flex: 1, fontSize: 14, color: '#0f172a', padding: 0 },
  rowFields:      { flexDirection: 'row' },
  paymentRow:     { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#EBF7EE', borderRadius: 14, padding: 14 },
  paymentIcon:    { width: 42, height: 42, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  paymentLabel:   { fontSize: 14, fontWeight: '600', color: DARK },
  paymentSub:     { fontSize: 12, color: '#6b7280', marginTop: 2 },
  paymentCheck:   { marginLeft: 'auto' },
  bottomBar:      { backgroundColor: '#fff', padding: 16, borderTopWidth: 0.5, borderColor: '#e5e7eb', paddingBottom: Platform.OS === 'ios' ? 30 : 16 },
  placeBtn:       { backgroundColor: GREEN, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 54, borderRadius: 14, elevation: 2 },
  placeBtnTxt:    { color: '#fff', fontSize: 15, fontWeight: '700' },
});

