const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const babel = require('@babel/core');
const React = require('react');
const ReactTestRenderer = require('react-test-renderer');

global.IS_REACT_ACT_ENVIRONMENT = true;
const { act } = ReactTestRenderer;
const root = path.join(__dirname, '..');

function harness(initial = {}, handler = async () => {}) {
  const storage = new Map(Object.entries(initial));
  const asyncStorage = {
    getItem: async key => storage.get(key) ?? null,
    setItem: async (key, value) => { storage.set(key, value); },
    removeItem: async key => { storage.delete(key); },
    multiRemove: async keys => keys.forEach(key => storage.delete(key)),
  };
  const calls = [];
  const api = async (endpoint, options) => { calls.push({ endpoint, options }); return handler(endpoint, options); };
  const commerce = {};
  const commerceSource = fs.readFileSync(path.join(root, 'src/utils/commerce.js'), 'utf8');
  const compiledCommerce = babel.transformSync(commerceSource, { plugins: ['@babel/plugin-transform-modules-commonjs'] }).code;
  vm.runInNewContext(compiledCommerce, { exports: commerce, require, Object, Number, Date, Error });
  const source = fs.readFileSync(path.join(root, 'src/context/CartContext.js'), 'utf8');
  const compiled = babel.transformSync(source, { plugins: ['@babel/plugin-transform-react-jsx', '@babel/plugin-transform-modules-commonjs'] }).code;
  const exports = {};
  const localRequire = name => {
    if (name === 'react') return React;
    if (name === 'react-native') return { Alert: { alert() {} }, AppState: { addEventListener: () => ({ remove() {} }) } };
    if (name === '@react-native-async-storage/async-storage') return { __esModule: true, default: asyncStorage };
    if (name === 'expo-crypto') return { randomUUID: () => '11111111-1111-4111-8111-111111111111' };
    if (name === '../utils/api') return { api };
    if (name === '../utils/commerce') return commerce;
    throw new Error(`Unexpected dependency ${name}`);
  };
  vm.runInNewContext(compiled, { exports, require: localRequire, console, Error, JSON, Set, String, Promise });
  let state;
  function Observer() { state = exports.useCart(); return null; }
  let renderer;
  return {
    calls, storage,
    get state() { return state; },
    async mount() {
      await act(async () => {
        renderer = ReactTestRenderer.create(React.createElement(exports.CartProvider, null, React.createElement(Observer)));
        await new Promise(resolve => setImmediate(resolve));
      });
    },
    async call(fn) { await act(async () => { await fn(); }); },
    async unmount() { await act(async () => renderer.unmount()); },
  };
}

const guestKey = 'apna-mobile-guest-cart-v1';
const mergeKey = 'apna-mobile-guest-merge-v1';
const product = { _id: '111111111111111111111111', title: 'Plate', price: 10, totalStock: 100 };
const account = { id: '222222222222222222222222', email: 'test@example.test' };
const missingSession = () => Object.assign(new Error('Unauthorised user!'), { status: 401 });

test('guest cart persists and a lost merge response retries the same operation without duplicating quantities', async () => {
  let mergeCalls = 0;
  const h = harness({}, async endpoint => {
    if (endpoint === '/auth/check-auth') throw missingSession();
    if (endpoint === '/auth/login') return { success: true, user: account };
    if (endpoint === '/shop/cart/merge') {
      mergeCalls++;
      if (mergeCalls === 1) throw new Error('Connection interrupted after server accepted merge.');
      return { data: { items: [{ productId: product._id, title: product.title, price: 10, totalStock: 100, quantity: 2, effectivePrice: 10 }] } };
    }
    if (endpoint === '/shop/wishlist') return { productIds: [] };
    throw new Error(`Unexpected ${endpoint}`);
  });
  await h.mount();
  await h.call(() => h.state.addToCart(product, 2));
  assert.equal(JSON.parse(h.storage.get(guestKey))[0].quantity, 2);
  await h.call(async () => { await assert.rejects(h.state.login('test@example.test', 'password')); });
  assert.ok(h.storage.has(guestKey));
  const first = h.calls.find(call => call.endpoint === '/shop/cart/merge');
  await h.call(() => h.state.authenticate(account));
  const second = h.calls.filter(call => call.endpoint === '/shop/cart/merge')[1];
  assert.equal(first.options.body.mergeId, second.options.body.mergeId);
  assert.equal(first.options.body.items[0].quantity, second.options.body.items[0].quantity);
  assert.equal(h.state.cartItems[0].quantity, 2);
  assert.equal(h.storage.has(guestKey), false);
  assert.equal(h.storage.has(mergeKey), false);
  await h.unmount();
});

test('an account with no server cart can sign in and add an item', async () => {
  const h = harness({}, async endpoint => {
    if (endpoint === '/auth/check-auth') throw missingSession();
    if (endpoint === '/auth/login') return { user: account };
    if (endpoint.startsWith('/shop/cart/get/')) throw Object.assign(new Error('Cart not found!'), { status: 404 });
    if (endpoint === '/shop/wishlist') return { productIds: [] };
    if (endpoint === '/shop/cart/add') return { data: { items: [{ productId: product._id, ...product, quantity: 1 }] } };
    throw new Error(`Unexpected ${endpoint}`);
  });
  await h.mount();
  await h.call(() => h.state.login('test@example.test', 'password'));
  assert.equal(h.state.cartItems.length, 0);
  await h.call(() => h.state.addToCart(product));
  assert.equal(h.state.cartItems[0].quantity, 1);
  await h.unmount();
});

test('an uncertain cart update blocks another mutation until the server cart is refreshed', async () => {
  let cartReads = 0;
  const serverCart = { data: { items: [{ productId: product._id, ...product, quantity: 1 }] } };
  const h = harness({}, async endpoint => {
    if (endpoint === '/auth/check-auth') return { user: account };
    if (endpoint.startsWith('/shop/cart/get/')) { cartReads++; return serverCart; }
    if (endpoint === '/shop/wishlist') return { productIds: [] };
    if (endpoint === '/shop/cart/add') throw new Error('Network failed after submission');
    throw new Error(`Unexpected ${endpoint}`);
  });
  await h.mount();
  await h.call(async () => { await assert.rejects(h.state.addToCart(product)); });
  await h.call(async () => { await assert.rejects(h.state.addToCart(product), /Refresh/); });
  assert.equal(h.calls.filter(call => call.endpoint === '/shop/cart/add').length, 1);
  await h.call(() => h.state.refresh());
  assert.equal(cartReads, 2);
  assert.equal(h.state.cartItems[0].quantity, 1);
  await h.unmount();
});

test('a failed initial session check cannot overwrite an existing guest cart', async () => {
  let online = false;
  const saved = JSON.stringify([{ ...product, quantity: 3 }]);
  const h = harness({ [guestKey]: saved }, async endpoint => {
    if (endpoint === '/auth/check-auth') {
      if (!online) throw new Error('Network unavailable');
      throw missingSession();
    }
    throw new Error(`Unexpected ${endpoint}`);
  });
  await h.mount();
  await h.call(async () => { await assert.rejects(h.state.addToCart(product), /Refresh/); });
  assert.equal(h.storage.get(guestKey), saved);
  online = true;
  await h.call(() => h.state.refresh());
  assert.equal(h.state.cartItems[0].quantity, 3);
  await h.unmount();
});

test('an acknowledged merge is not repeated after interrupted device storage cleanup', async () => {
  const merge = { ownerId: account.id, mergeId: '11111111-1111-4111-8111-111111111111',
    items: [{ productId: product._id, quantity: 3 }], acknowledged: true };
  const h = harness({ [guestKey]: JSON.stringify([{ ...product, quantity: 3 }]), [mergeKey]: JSON.stringify(merge) },
    async endpoint => {
      if (endpoint === '/auth/check-auth') return { user: account };
      if (endpoint.startsWith('/shop/cart/get/')) return { data: { items: [{ ...product, productId: product._id, quantity: 3 }] } };
      if (endpoint === '/shop/wishlist') return { productIds: [] };
      throw new Error(`Unexpected ${endpoint}`);
    });
  await h.mount();
  assert.equal(h.state.cartItems[0].quantity, 3);
  assert.equal(h.calls.filter(call => call.endpoint === '/shop/cart/merge').length, 0);
  assert.equal(h.storage.has(guestKey), false);
  assert.equal(h.storage.has(mergeKey), false);
  await h.unmount();
});
