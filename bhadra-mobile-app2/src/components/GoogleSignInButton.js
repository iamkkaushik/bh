import React, { useState } from 'react';
import { Alert, Modal, Platform, View } from 'react-native';
import { api } from '../utils/api';
import { Button, Card, Field, Heading, Note, report } from './CommerceUI';

const webClientId = '126449696600-tk0v3s6qem3cdq7m13lfb6qadk7dspoq.apps.googleusercontent.com';

export default function GoogleSignInButton({ onAuthenticated }) {
  const [credential, setCredential] = useState(null);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function complete(idToken, accountPassword) {
    try {
      const response = await api('/auth/google/native', {
        method: 'POST', body: { credential: idToken, ...(accountPassword && { password: accountPassword }) },
      });
      setCredential(null); setPassword('');
      await onAuthenticated(response.user);
    } catch (error) {
      if (error.code === 'GOOGLE_LINK_REQUIRED' || error.code === 'GOOGLE_LINK_PASSWORD_INVALID') {
        setCredential(idToken);
        if (error.code === 'GOOGLE_LINK_PASSWORD_INVALID') report(error);
      } else report(error);
    }
  }

  async function signIn() {
    setBusy(true);
    try {
      const { GoogleSignin, isSuccessResponse, statusCodes } = require('@react-native-google-signin/google-signin');
      GoogleSignin.configure({ webClientId });
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      let result;
      try { result = await GoogleSignin.signIn(); }
      catch (error) {
        if (error.code === statusCodes.SIGN_IN_CANCELLED) return;
        throw error;
      }
      if (isSuccessResponse(result)) {
        if (!result.data.idToken) throw new Error('Google did not return an ID token. Check Android OAuth configuration.');
        await complete(result.data.idToken);
      }
    } catch (error) {
      Alert.alert('Google sign-in unavailable', `${error.message}\nGoogle sign-in requires a native Android build and an OAuth client matching its signing certificate. Use email and password meanwhile.`);
    } finally { setBusy(false); }
  }

  return <>
    {Platform.OS === 'android' && <Button secondary title="Continue with Google" disabled={busy} onPress={signIn} />}
    <Modal visible={!!credential} transparent animationType="fade" onRequestClose={() => { setCredential(null); setPassword(''); }}>
      <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#0008' }}><Card>
        <Heading>Link your existing account</Heading>
        <Note>Enter your store password once to keep the same account, orders and cart.</Note>
        <Field label="Store password" secureTextEntry value={password} onChangeText={setPassword} />
        <Button title="Link Google account" disabled={busy || !password} onPress={async () => {
          setBusy(true);
          try { await complete(credential, password); } finally { setBusy(false); }
        }} />
        <Button secondary title="Cancel" disabled={busy} onPress={() => { setCredential(null); setPassword(''); }} />
      </Card></View>
    </Modal>
  </>;
}
