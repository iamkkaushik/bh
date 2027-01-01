import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { api } from '../utils/api';
import { cartTotal, quantityValue } from '../utils/commerce';

const CartContext = createContext(null);
const GUEST_KEY = 'apna-mobile-guest-cart-v1';
const FAVORITES_KEY = 'apna-mobile-guest-favorites-v1';
const MERGE_KEY = 'apna-mobile-guest-merge-v1';

function readCart(data) {
  if (!Array.isArray(data.data?.items)) throw new Error('Invalid cart response.');
  return data.data.items.map(item => ({ ...item, _id: String(item.productId) }));
}

function cartKey(product) {
  return `${product._id || product.productId}:${product.variantId || ''}`;
}

export function CartProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cartItems, setItems] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mergeRecovery, setMergeRecovery] = useState(false);
  const owner = useRef(null);
  const locked = useRef(false);
  const accountReady = useRef(false);
  const initializationOk = useRef(false);
  const readyState = useRef(false);
  const cartDirty = useRef(false);

  async function synchronize(account) {
    accountReady.current = false;
    const id = String(account.id);
    let saved = JSON.parse(await AsyncStorage.getItem(GUEST_KEY) || '[]');
    let merge = JSON.parse(await AsyncStorage.getItem(MERGE_KEY) || 'null');
    if (merge && merge.ownerId !== id) throw new Error('Sign in to the account used for your pending cart merge first.');
    if (merge?.acknowledged) {
      await AsyncStorage.removeItem(GUEST_KEY);
      await AsyncStorage.removeItem(MERGE_KEY);
      saved = [];
      merge = null;
    }
    if (!merge && saved.length) {
      merge = { ownerId: id, mergeId: Crypto.randomUUID(), items: saved.map(item =>
        ({ productId: item._id, quantity: item.quantity, ...(item.variantId ? { variantId: item.variantId } : {}) })) };
      await AsyncStorage.setItem(MERGE_KEY, JSON.stringify(merge));
    }
    let response;
    try {
      response = merge
        ? await api('/shop/cart/merge', { method: 'POST', body: { mergeId: merge.mergeId, items: merge.items } })
        : await api(`/shop/cart/get/${id}`);
    } catch (failure) {
      if (!merge && failure.status === 404 && failure.message === 'Cart not found!') {
        response = { data: { items: [] } };
      } else {
        if (merge && (failure.status === 400 || failure.status === 404)) setMergeRecovery(true);
        throw failure;
      }
    }
    const items = readCart(response);
    if (owner.current !== id) return;
    if (merge) {
      await AsyncStorage.setItem(MERGE_KEY, JSON.stringify({ ...merge, acknowledged: true }));
      await AsyncStorage.removeItem(GUEST_KEY);
      await AsyncStorage.removeItem(MERGE_KEY);
    }
    setItems(items);
    cartDirty.current = false;
    const guestFavorites = JSON.parse(await AsyncStorage.getItem(FAVORITES_KEY) || '[]');
    const wishlist = guestFavorites.length
      ? await api('/shop/wishlist/merge', { method: 'POST', body: { productIds: guestFavorites } })
      : await api('/shop/wishlist');
    if (!Array.isArray(wishlist.productIds)) throw new Error('Invalid favorites response.');
    if (owner.current !== id) return;
    if (guestFavorites.length && (!Array.isArray(wishlist.unavailableIds) ||
        guestFavorites.some(productId => !wishlist.productIds.includes(productId) &&
          !wishlist.unavailableIds.includes(productId)))) {
      throw new Error('Favorites sync was incomplete. Refresh to retry.');
    }
    if (guestFavorites.length) {
      const unavailable = wishlist.unavailableIds || [];
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(guestFavorites.filter(productId =>
        unavailable.includes(productId))));
    }
    setFavorites([...new Set([...wishlist.productIds, ...guestFavorites.filter(productId =>
      (wishlist.unavailableIds || []).includes(productId))])]);
    accountReady.current = true;
    setMergeRecovery(false);
  }

  async function restoreSession() {
    let account;
    try {
      account = (await api('/auth/check-auth')).user;
    } catch (failure) {
      if (failure.status !== 401) throw failure;
      account = null;
    }
    if (account && !account.id) throw new Error('The server returned an invalid session.');
    owner.current = account?.id ? String(account.id) : null;
    setUser(account);
    if (account) {
      setItems([]);
      setFavorites([]);
      await synchronize(account);
    } else {
      accountReady.current = false;
      const items = JSON.parse(await AsyncStorage.getItem(GUEST_KEY) || '[]');
      const ids = JSON.parse(await AsyncStorage.getItem(FAVORITES_KEY) || '[]');
      if (!Array.isArray(items) || !Array.isArray(ids)) throw new Error('Invalid saved shopping data.');
      setItems(items);
      setFavorites(ids);
    }
    initializationOk.current = true;
  }

  async function run(action) {
    if (locked.current) throw new Error('Please wait for the current operation to finish.');
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      return await action();
    } catch (failure) {
      if (failure.status === 401) {
        owner.current = null;
        accountReady.current = false;
        setUser(null);
        setItems([]);
        setFavorites([]);
      }
      setError(failure.message);
      if (cartDirty.current && owner.current) accountReady.current = false;
      if (!readyState.current) initializationOk.current = false;
      Alert.alert('Please check', failure.message);
      throw failure;
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    run(restoreSession).then(() => { initializationOk.current = true; }).catch(() => {})
      .finally(() => { readyState.current = true; setReady(true); });
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active' && readyState.current && !locked.current) run(restoreSession).catch(() => {});
    });
    return () => subscription.remove();
  }, []);

  function requireAccountReady() {
    if (!accountReady.current) throw new Error('Refresh to finish syncing your cart before making changes.');
  }

  const authenticate = account => run(async () => {
    owner.current = String(account.id);
    setUser(account);
    setItems([]);
    setFavorites([]);
    await synchronize(account);
    initializationOk.current = true;
  });

  const discardUnavailableGuestCart = () => run(async () => {
    const pending = JSON.parse(await AsyncStorage.getItem(MERGE_KEY) || 'null');
    if (!pending || pending.ownerId !== String(user?.id) || !mergeRecovery) {
      throw new Error('Refresh your cart before removing saved guest items.');
    }
    await AsyncStorage.removeItem(GUEST_KEY);
    await AsyncStorage.removeItem(MERGE_KEY);
    setMergeRecovery(false);
    await synchronize(user);
  });

  const login = (email, password) => run(async () => {
    const result = await api('/auth/login', { method: 'POST', body: { email, password } });
    owner.current = String(result.user.id);
    setUser(result.user);
    setItems([]);
    setFavorites([]);
    await synchronize(result.user);
    initializationOk.current = true;
  });

  const logout = () => run(async () => {
    await api('/auth/logout', { method: 'POST' });
    owner.current = null;
    accountReady.current = false;
    setUser(null);
    setItems(JSON.parse(await AsyncStorage.getItem(GUEST_KEY) || '[]'));
    setFavorites(JSON.parse(await AsyncStorage.getItem(FAVORITES_KEY) || '[]'));
    await AsyncStorage.multiRemove(['userData', 'userToken']);
    initializationOk.current = true;
  });

  async function saveGuest(items) {
    await AsyncStorage.setItem(GUEST_KEY, JSON.stringify(items));
    setItems(items);
  }

  const addToCart = (product, amount = 1) => run(async () => {
    if (!initializationOk.current) throw new Error('Refresh your session before changing the cart.');
    if (user) {
      requireAccountReady();
      cartDirty.current = true;
      const response = await api('/shop/cart/add', { method: 'POST', body: {
        productId: product._id,
        quantity: amount,
        ...(product.selectedVariant ? { variantId: product.selectedVariant.id } : {}),
      } });
      setItems(readCart(response));
      cartDirty.current = false;
    } else {
      const variant = product.selectedVariant;
      const variantId = variant?.id || '';
      const stock = variant?.stock ?? product.totalStock;
      const existing = cartItems.find(item => cartKey(item) === cartKey({ ...product, variantId }));
      const quantity = quantityValue(String((existing?.quantity || 0) + amount), stock);
      const cartProduct = variant ? {
        ...product,
        variantId,
        variantLabel: variant.label,
        variantSku: variant.sku || '',
        image: variant.image || product.image,
        price: variant.price ?? product.price,
        salePrice: variant.salePrice ?? product.salePrice,
        totalStock: stock,
      } : product;
      await saveGuest(existing ? cartItems.map(item => cartKey(item) === cartKey(cartProduct) ? { ...item, quantity } : item) :
        [...cartItems, { ...cartProduct, quantity }]);
    }
  });

  const removeFromCart = (id, variantId = '') => run(async () => {
    const key = `${id}:${variantId}`;
    if (!initializationOk.current) throw new Error('Refresh your session before changing the cart.');
    if (user) {
      requireAccountReady();
      cartDirty.current = true;
      setItems(readCart(await api(`/shop/cart/${user.id}/${id}?variantId=${encodeURIComponent(variantId)}`, { method: 'DELETE' })));
      cartDirty.current = false;
    } else await saveGuest(cartItems.filter(item => cartKey(item) !== key));
  });

  const updateQuantityDirect = (id, value, variantId = '') => run(async () => {
    if (!initializationOk.current) throw new Error('Refresh your session before changing the cart.');
    const item = cartItems.find(product => cartKey(product) === `${id}:${variantId}`);
    if (!item) throw new Error('This cart item is unavailable. Refresh your cart.');
    const quantity = quantityValue(String(value), item.totalStock);
    if (user) {
      requireAccountReady();
      cartDirty.current = true;
      setItems(readCart(await api('/shop/cart/update-cart', { method: 'PUT', body: { productId: id, quantity, variantId } })));
      cartDirty.current = false;
    } else await saveGuest(cartItems.map(product => cartKey(product) === `${id}:${variantId}` ? { ...product, quantity } : product));
  });

  const updateQuantity = (id, action, variantId = '') => {
    const quantity = (cartItems.find(item => cartKey(item) === `${id}:${variantId}`)?.quantity || 0) + (action === 'plus' ? 1 : -1);
    return quantity <= 0 ? removeFromCart(id, variantId) : updateQuantityDirect(id, quantity, variantId);
  };

  const toggleFavorite = id => run(async () => {
    if (!initializationOk.current) throw new Error('Refresh your session before changing favorites.');
    if (user) {
      requireAccountReady();
      const retained = JSON.parse(await AsyncStorage.getItem(FAVORITES_KEY) || '[]');
      if (retained.includes(id)) {
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(retained.filter(productId => productId !== id)));
        setFavorites(favorites.filter(productId => productId !== id));
        return;
      }
      const response = await api(`/shop/wishlist/${id}`, { method: favorites.includes(id) ? 'DELETE' : 'PUT', body: {} });
      if (!Array.isArray(response.productIds)) throw new Error('Invalid favorites response.');
      setFavorites([...new Set([...response.productIds, ...retained])]);
    } else {
      const next = favorites.includes(id) ? favorites.filter(value => value !== id) : [...favorites, id];
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      setFavorites(next);
    }
  });

  return <CartContext.Provider value={{
    user, ready, busy, error, mergeRecovery, cartItems, favorites, login, authenticate, logout, discardUnavailableGuestCart,
    refresh: () => run(async () => { await restoreSession(); initializationOk.current = true; }), addToCart, removeFromCart, updateQuantity, updateQuantityDirect,
    toggleFavorite, getCartTotal: () => cartTotal(cartItems),
    getCartCount: () => cartItems.reduce((count, item) => count + item.quantity, 0),
  }}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
