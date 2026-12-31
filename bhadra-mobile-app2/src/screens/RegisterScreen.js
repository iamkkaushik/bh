import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
  ActivityIndicator, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const GREEN = '#065f46';
const DARK  = '#052e1c';
const SD    = Platform.select({ ios:{shadowColor:'#000',shadowOffset:{width:0,height:3},shadowOpacity:0.07,shadowRadius:10}, android:{elevation:3} });

function Field({ label, placeholder, value, onChangeText, keyboardType, secure, right }) {
  return (
    <View style={r.fieldWrap}>
      <Text style={r.label}>{label}</Text>
      <View style={r.inputWrap}>
        <TextInput
          style={r.input}
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType || 'default'}
          secureTextEntry={!!secure}
          autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
          autoCorrect={false}
        />
        {right}
      </View>
    </View>
  );
}

export default function RegisterScreen({ navigation }) {
  const [form, setForm]       = useState({ userName:'', email:'', password:'', confirm:'' });
  const [showPass, setShowPass] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [loading, setLoading]   = useState(false);

  const set = key => val => setForm(f => ({ ...f, [key]: val }));

  const handleRegister = async () => {
    const { userName, email, password, confirm } = form;
    if (!userName.trim() || !email.trim() || !password || !confirm) {
      Alert.alert('Missing fields', 'Please fill in all fields.'); return;
    }
    if (password !== confirm) {
      Alert.alert('Password mismatch', 'Passwords do not match.'); return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.'); return;
    }

    setLoading(true);
    try {
      const res  = await fetch('https://api.bhadracottage.in/api/auth/register', {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ userName: userName.trim(), email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();

      if (data?.success) {
        // Auto-login after register if token returned
        if (data.token || data.user) {
          const user  = data.user  || data.data || { userName, email };
          const token = data.token || '';
          await AsyncStorage.setItem('userData', JSON.stringify(user));
          if (token) await AsyncStorage.setItem('userToken', token);
        }
        Alert.alert(
          '✅ Account created!',
          'Your account has been created successfully. Please sign in.',
          [{ text: 'Sign in', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('Registration failed', data?.message || 'Please try again.');
      }
    } catch {
      Alert.alert('Network error', 'Could not connect to the server. Please check your internet connection.');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={r.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="light-content" backgroundColor={DARK}/>

      {/* Top strip */}
      <View style={r.topStrip}>
        <View style={r.logoWrap}><Ionicons name="leaf" size={22} color={GREEN}/></View>
        <Text style={r.heading}>Create account</Text>
        <Text style={r.sub}>Join Bhadra Cottage today</Text>
      </View>

      <ScrollView style={r.scroll} contentContainerStyle={r.scrollContent}
        keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        <View style={r.card}>
          <Field
            label="Full Name *"
            placeholder="e.g. Rahul Mehta"
            value={form.userName}
            onChangeText={set('userName')}
          />
          <Field
            label="Email address *"
            placeholder="you@example.com"
            value={form.email}
            onChangeText={set('email')}
            keyboardType="email-address"
          />
          <Field
            label="Password *"
            placeholder="At least 6 characters"
            value={form.password}
            onChangeText={set('password')}
            secure={!showPass}
            right={
              <TouchableOpacity onPress={() => setShowPass(v => !v)}
                hitSlop={{ top:8, bottom:8, left:8, right:8 }}>
                <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={17} color="#94a3b8"/>
              </TouchableOpacity>
            }
          />
          <Field
            label="Confirm password *"
            placeholder="Re-enter your password"
            value={form.confirm}
            onChangeText={set('confirm')}
            secure={!showConf}
            right={
              <TouchableOpacity onPress={() => setShowConf(v => !v)}
                hitSlop={{ top:8, bottom:8, left:8, right:8 }}>
                <Ionicons name={showConf ? 'eye-off-outline' : 'eye-outline'} size={17} color="#94a3b8"/>
              </TouchableOpacity>
            }
          />

          <TouchableOpacity
            style={[r.submitBtn, loading && r.submitBtnDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.88}
          >
            {loading
              ? <ActivityIndicator color="#fff"/>
              : <><Text style={r.submitTxt}>Create account</Text><Ionicons name="arrow-forward" size={18} color="#fff"/></>}
          </TouchableOpacity>

          <View style={r.loginRow}>
            <Text style={r.loginTxt}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={r.loginLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Terms notice */}
        <View style={r.termsCard}>
          <Ionicons name="shield-checkmark-outline" size={14} color={GREEN}/>
          <Text style={r.termsTxt}>
            By creating an account you agree to our Terms of Service and Privacy Policy. Min. order ₹999 applies on purchases.
          </Text>
        </View>

        <View style={{ height: 30 }}/>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const r = StyleSheet.create({
  root    : { flex:1, backgroundColor:'#F1F5F9' },
  topStrip: { backgroundColor:DARK, paddingTop:Platform.OS==='ios'?54:36, paddingBottom:28, alignItems:'center' },
  logoWrap: { width:56, height:56, backgroundColor:'#fff', borderRadius:18, justifyContent:'center', alignItems:'center', marginBottom:12 },
  heading : { color:'#fff', fontSize:22, fontWeight:'700', letterSpacing:-0.4, marginBottom:4 },
  sub     : { color:'rgba(255,255,255,0.62)', fontSize:14 },

  scroll       : { flex:1 },
  scrollContent: { padding:18, paddingBottom:36 },

  card    : { backgroundColor:'#fff', borderRadius:22, padding:20, marginBottom:14, ...SD },
  fieldWrap: { marginBottom:16 },
  label   : { fontSize:13, fontWeight:'600', color:'#334155', marginBottom:7 },
  inputWrap: { flexDirection:'row', alignItems:'center', backgroundColor:'#F8FAFC', borderWidth:1, borderColor:'#E2E8F0', borderRadius:14, paddingHorizontal:14, height:50 },
  input   : { flex:1, fontSize:15, color:'#0f172a', padding:0 },

  submitBtn        : { backgroundColor:GREEN, borderRadius:14, height:52, flexDirection:'row', alignItems:'center', justifyContent:'center', gap:8, marginTop:4 },
  submitBtnDisabled: { backgroundColor:'#94a3b8' },
  submitTxt        : { color:'#fff', fontSize:16, fontWeight:'700' },
  loginRow  : { flexDirection:'row', justifyContent:'center', marginTop:18 },
  loginTxt  : { fontSize:13, color:'#64748b' },
  loginLink : { fontSize:13, color:GREEN, fontWeight:'700' },

  termsCard: { flexDirection:'row', alignItems:'flex-start', gap:8, backgroundColor:'#f0fdf4', borderRadius:12, padding:13 },
  termsTxt : { flex:1, fontSize:11, color:'#15803d', lineHeight:17 },
});