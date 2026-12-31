import { Platform } from 'react-native';
import { API_BASE } from './api';

let cachedSdk;
function getPaytmSdk() {
  if (cachedSdk !== undefined) return cachedSdk;
  try {
    const mod = require('paytmpayments-allinone-react-native');
    cachedSdk = mod?.default || mod || null;
  } catch {
    cachedSdk = null;
  }
  return cachedSdk;
}

export function isNativePaytmAvailable() {
  if (Platform.OS !== 'android') return false;
  const sdk = getPaytmSdk();
  return typeof sdk?.startTransaction === 'function';
}

export async function startNativePaytmPayment({ mid, mode, orderId, txnToken, amount }) {
  if (!isNativePaytmAvailable()) {
    throw new Error('In-app Paytm is not included in this build. Install the latest Android build to pay with Paytm.');
  }
  if (!mid || !orderId || !txnToken || !amount) {
    throw new Error('Incomplete Paytm session details.');
  }
  const isStaging = mode === 'staging';
  const callbackUrl = isStaging ? '' : `${API_BASE}/shop/order/paytm/callback`;
  const urlScheme = `paytm${mid}`;
  const sdk = getPaytmSdk();
  return sdk.startTransaction(
    String(orderId),
    String(mid),
    String(txnToken),
    String(amount),
    callbackUrl,
    isStaging,
    false,
    urlScheme
  );
}
