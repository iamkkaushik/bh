import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function Footer() {
  // This hook lets us navigate from inside a component!
  const navigation = useNavigation();

  // Function to open the phone dialer
  const handleCall = () => {
    Linking.openURL('tel:+919391859517').catch(() => {
      Alert.alert('Error', 'Could not open the dialer.');
    });
  };

  // Function to open the default email app
  const handleEmail = () => {
    Linking.openURL('mailto:support@bhadracottage.in').catch(() => {
      Alert.alert('Error', 'Could not open the email app.');
    });
  };

  // Placeholder for screens we haven't built yet
  const handleComingSoon = (featureName) => {
    Alert.alert('Coming Soon', `The ${featureName} page is currently under construction!`);
  };

  return (
    <View style={styles.footer}>
      <View style={styles.footerHeader}>
        <View style={styles.footerLogoBox}>
          <Ionicons name="leaf" size={18} color="#0D3D2A" />
        </View>
        <Text style={styles.footerBrand}>Bhadra Cottage</Text>
      </View>
      
      <Text style={styles.footerDesc}>
        India's trusted wholesale supplier of premium eco-friendly disposables. Sustainable solutions for a greener tomorrow.
      </Text>

      <View style={styles.footerLinksRow}>
        {/* Quick Links Column */}
        <View style={styles.footerCol}>
          <Text style={styles.footerColTitle}>Quick Links</Text>
          <TouchableOpacity onPress={() => handleComingSoon('About Us')}>
            <Text style={styles.footerLink}>About Us</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleComingSoon('Bulk Orders')}>
            <Text style={styles.footerLink}>Bulk Orders</Text>
          </TouchableOpacity>
          
          {/* Example of linking to a screen we DID build! */}
          <TouchableOpacity onPress={() => navigation.navigate('MyOrders')}>
            <Text style={styles.footerLink}>Track Order</Text>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={() => handleComingSoon('Privacy Policy')}>
            <Text style={styles.footerLink}>Privacy Policy</Text>
          </TouchableOpacity>
        </View>
        
        {/* Contact Us Column */}
        <View style={styles.footerCol}>
          <Text style={styles.footerColTitle}>Contact Us</Text>
          
          {/* Triggers the phone dialer */}
          <TouchableOpacity style={styles.footerContactRow} onPress={handleCall}>
            <Ionicons name="call-outline" size={14} color="#9FE1CB" />
            <Text style={styles.footerLink}>+91 93918 59517</Text>
          </TouchableOpacity>
          
          {/* Triggers the email app */}
          <TouchableOpacity style={styles.footerContactRow} onPress={handleEmail}>
            <Ionicons name="mail-outline" size={14} color="#9FE1CB" />
            <Text style={styles.footerLink}>support@bhadracottage.in</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.footerContactRow} onPress={() => handleComingSoon('Map')}>
            <Ionicons name="location-outline" size={14} color="#9FE1CB" />
            <Text style={styles.footerLink}>Hyderabad, Telangana</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footerSocialRow}>
        <TouchableOpacity style={styles.socialIconWrap} onPress={() => handleComingSoon('Instagram')}>
          <Ionicons name="logo-instagram" size={18} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialIconWrap} onPress={() => handleComingSoon('Facebook')}>
          <Ionicons name="logo-facebook" size={18} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialIconWrap} onPress={() => handleComingSoon('Twitter')}>
          <Ionicons name="logo-twitter" size={18} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialIconWrap} onPress={() => handleComingSoon('LinkedIn')}>
          <Ionicons name="logo-linkedin" size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.footerBottom}>
        <Text style={styles.footerCopy}>© 2026 Bhadra Cottage Industries. All rights reserved.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer:         { backgroundColor: '#0D3D2A', padding: 24, paddingBottom: 40, marginTop: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  footerHeader:   { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  footerLogoBox:  { width: 32, height: 32, borderRadius: 10, backgroundColor: '#A8EEC8', alignItems: 'center', justifyContent: 'center' },
  footerBrand:    { color: '#fff', fontSize: 18, fontWeight: '700' },
  footerDesc:     { color: '#9FE1CB', fontSize: 12, lineHeight: 18, marginBottom: 24, paddingRight: 20 },
  footerLinksRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  footerCol:      { flex: 1 },
  footerColTitle: { color: '#fff', fontSize: 14, fontWeight: '700', marginBottom: 12 },
  footerLink:     { color: '#A8EEC8', fontSize: 12, marginBottom: 10 },
  footerContactRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerSocialRow:{ flexDirection: 'row', gap: 12, marginBottom: 24 },
  socialIconWrap: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  footerBottom:   { borderTopWidth: 1, borderColor: 'rgba(168,238,200,0.15)', paddingTop: 16, alignItems: 'center' },
  footerCopy:     { color: 'rgba(168,238,200,0.5)', fontSize: 11 },
});