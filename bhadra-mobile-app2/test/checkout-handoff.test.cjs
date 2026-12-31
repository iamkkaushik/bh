const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const babel = require('@babel/core');
const React = require('react');
const renderer = require('react-test-renderer');

global.IS_REACT_ACT_ENVIRONMENT = true;
const { act } = renderer;

function harness({ user = { id: 'user1', userName: 'Test User', email: 'test@example.com' }, error = '', order, products = [], addresses = [{ _id: 'addr1', address: '12 Main Rd', city: 'Hyderabad', pincode: '500001', phone: '9876543210' }], paytmStatus = 'paid', delivery = { enabled: true, serviceable: true } } = {}) {
  const links = [];
  const calls = [];
  const paytmCalls = [];
  const alerts = [];
  const store = {
    user,
    ready: true,
    cartItems: [{ _id: 'p1', title: 'Paper cups', quantity: 1, price: 10 }],
    favorites: [],
    busy: false,
    error,
    refresh: async () => {},
  };
  const ui = {};
  for (const name of ['Button', 'Card', 'Chip', 'Field', 'Heading', 'Loading', 'Note', 'Page', 'ProductCard', 'Quantity', 'SectionHeader']) {
    ui[name] = props => React.createElement(name, props, props.children);
  }
  Object.assign(ui, {
    colors: { green: '#1B7A4E', dark: '#0D3D2A', pale: '#EBF7EE', mint: '#A8EEC8', ink: '#0f172a', muted: '#64748b', border: '#e2ece6', bg: '#f4f7f5', amber: '#d97706', red: '#dc2626' },
    ui: {},
    cardTint: () => '#EEF7F2',
    report: err => { throw err; },
    money: v => `₹${Number(v).toFixed(2)}`,
  });
  const localRequire = name => {
    if (name === 'react') return React;
    if (name === 'react-native') return {
      ActivityIndicator: 'ActivityIndicator',
      Alert: { alert: (...args) => alerts.push(args) },
      Linking: { openURL: async url => { links.push(url); } },
      Platform: { OS: 'android' },
      Animated: {
        Value: function Value(v) {
          this.v = v;
          this.setValue = () => {};
          this.addListener = () => 'l1';
          this.removeListener = () => {};
        },
        View: 'AnimatedView',
        timing: () => ({ start() {}, stop() {} }),
        loop: () => ({ start() {}, stop() {} }),
        sequence: () => ({ start() {}, stop() {} }),
      },
      Easing: { linear: x => x },
      FlatList: 'FlatList', Image: 'Image', Pressable: 'Pressable', RefreshControl: 'RefreshControl',
      ScrollView: 'ScrollView', StatusBar: 'StatusBar', Switch: 'Switch', Text: 'Text', TextInput: 'TextInput',
      TouchableOpacity: 'TouchableOpacity',
      useWindowDimensions: () => ({ width: 390, height: 844 }),
      View: 'View',
      StyleSheet: { create: styles => styles },
    };
    if (name === '@expo/vector-icons') return { Ionicons: 'Ionicons' };
    if (name === '@react-navigation/native') return { useFocusEffect: callback => React.useEffect(callback, [callback]) };
    if (name === 'react-native-safe-area-context') return { useSafeAreaInsets: () => ({ top: 24, bottom: 16, left: 0, right: 0 }) };
    if (name === '../context/CartContext') return { useCart: () => store };
    if (name === '../utils/catalogCache') return {
      getCachedProducts: () => products,
      fetchCatalogProducts: async () => products,
    };
    if (name === '../utils/categoryAssets') return {
      BRAND_LOGO: null,
      CATEGORY_CATALOG: [{ id: 'paper cups', label: 'Cups', sub: 'Paper', image: null, bg: '#EAF3DE' }],
      MATERIAL_CATALOG: [{ id: 'biodegradable', label: 'Bio-Degradable', sub: 'Eco', icon: 'leaf-outline', bg: '#ECFDF5', text: '#15803D', border: '#BBF7D0' }],
      findCategoryImage: () => null,
    };
    if (name === '../utils/api') return {
      STOREFRONT: 'https://bhadracottage.in',
      api: async (endpoint, opts) => {
        calls.push({ endpoint, opts });
        if (endpoint.startsWith('/shop/order/details/')) return { data: order };
        if (endpoint.startsWith('/shop/products/get')) return { data: products };
        if (endpoint.startsWith('/shop/address/get/')) return { data: addresses };
        if (endpoint.startsWith('/shop/delivery/')) {
          if (delivery === 'error') throw new Error('Lookup failed');
          return { success: true, data: delivery };
        }
        if (endpoint === '/shop/address/add') return { success: true, data: { _id: 'addr_new' } };
        if (endpoint === '/shop/order/cod') return { success: true, orderId: 'order123', subtotal: 10 };
        if (endpoint === '/shop/order/paytm/request') return { success: true, orderId: 'order123', subtotal: 10, paymentFlow: 'product_first' };
        if (endpoint.endsWith('/start')) return { success: true, mid: 'TESTMID', mode: 'production', orderId: 'PT123', txnToken: 'tok_1', amount: '10.00', paymentFlow: 'product_first' };
        if (endpoint.endsWith('/status')) return { success: true, status: paytmStatus };
        return { data: [] };
      },
    };
    if (name === '../utils/commerce') return {
      cartTotal: () => 10, itemPrice: () => 10, statusLabels: { pending: 'Pending' },
      paymentLabel: () => 'Payment not confirmed', validDeliveryQuote: () => false,
      pricing: () => ({ price: 10, label: '' }), filterProducts: list => list,
    };
    if (name === '../utils/imageUtils') return { getProductImage: () => null };
    if (name === '../utils/paytm') return {
      startNativePaytmPayment: async session => { paytmCalls.push(session); return { STATUS: 'TXN_SUCCESS' }; },
    };
    if (name === 'expo-location') return {
      Accuracy: { BestForNavigation: 6 },
      requestForegroundPermissionsAsync: async () => ({ status: 'granted' }),
      getCurrentPositionAsync: async () => ({ coords: { latitude: 17.37, longitude: 78.48 } }),
    };
    if (name === '../components/CommerceUI') return ui;
    if (name === '../components/GoogleSignInButton') return { __esModule: true, default: () => null };
    if (name === '../components/NativeLocationMap') return { __esModule: true, default: () => null };
    throw new Error(`Unexpected dependency ${name}`);
  };
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'screens', 'CommerceScreens.js'), 'utf8');
  const compiled = babel.transformSync(source, { plugins: ['@babel/plugin-transform-react-jsx', '@babel/plugin-transform-modules-commonjs'] }).code;
  const exports = {};
  vm.runInNewContext(compiled, {
    exports, require: localRequire, console, Error, Date, Set, String, Number, Array, Object,
    Math, setTimeout, clearTimeout,
  });
  return { exports, links, calls, paytmCalls, alerts };
}

test('featured products shows 6 by default and expands on Show more products', async () => {
  const products = Array.from({ length: 10 }, (_, i) => ({ _id: `p${i}`, title: `Item ${i}`, category: 'paper cups', price: 10, totalStock: 5 }));
  const h = harness({ products });
  let screen;
  await act(async () => {
    screen = renderer.create(React.createElement(h.exports.HomeScreen, { navigation: { navigate() {} } }));
  });
  assert.equal(screen.root.findAllByType('ProductCard').length, 6);
  const moreBtn = screen.root.findByProps({ accessibilityLabel: 'Show more products' });
  await act(async () => moreBtn.props.onPress());
  assert.equal(screen.root.findAllByType('ProductCard').length, 10);
  await act(async () => screen.unmount());
});

test('home categories use catalog values and open the filtered product list', async () => {
  const h = harness({ products: [
    { _id: '1', category: 'paper cups' },
    { _id: '2', category: 'paper cups' },
  ] });
  const destinations = [];
  let screen;
  await act(async () => {
    screen = renderer.create(React.createElement(h.exports.HomeScreen, {
      navigation: { navigate: (...args) => destinations.push(args) },
    }));
  });
  const categories = screen.root.findAllByProps({ accessibilityLabel: 'Shop paper cups' });
  assert.equal(categories.length, 1);
  await act(async () => categories[0].props.onPress());
  assert.equal(destinations[0][0], 'ProductList');
  assert.equal(destinations[0][1].filterCategory, 'paper cups');
  await act(async () => screen.unmount());
});

test('product details provides a working back control with the navigation header hidden', async () => {
  const h = harness({ products: [{ _id: 'p1', title: 'Paper cups', totalStock: 5 }] });
  let backCalls = 0;
  let screen;
  await act(async () => {
    screen = renderer.create(React.createElement(h.exports.ProductDetailsScreen, {
      route: { params: { productId: 'p1' } }, navigation: { goBack: () => backCalls++ },
    }));
  });
  await act(async () => screen.root.findByProps({ accessibilityLabel: 'Go back' }).props.onPress());
  assert.equal(backCalls, 1);
  await act(async () => screen.unmount());
});

test('online checkout invokes native Paytm in-app and verifies status via backend without opening website', async () => {
  const h = harness();
  let screen;
  await act(async () => {
    screen = renderer.create(React.createElement(h.exports.CheckoutScreen, { navigation: { replace() {} } }));
  });
  const checkbox = screen.root.findByProps({ accessibilityRole: 'checkbox' });
  await act(async () => checkbox.props.onPress());
  const payBtn = screen.root.findByProps({ title: 'Pay ₹10.00 with Paytm' });
  assert.equal(payBtn.props.disabled, false);
  await act(async () => payBtn.props.onPress());
  assert.equal(h.links.length, 0);
  assert.equal(h.paytmCalls.length, 1);
  assert.equal(h.paytmCalls[0].txnToken, 'tok_1');
  assert.deepEqual(
    h.calls.map(c => c.endpoint),
    ['/shop/address/get/user1', '/shop/delivery/500001?city=Hyderabad', '/shop/order/paytm/request', '/shop/order/paytm/order123/start', '/shop/order/paytm/order123/status']
  );
  await act(async () => screen.unmount());
});

test('eligible unlisted Hyderabad checkout is online-only and supports delivery or pickup', async () => {
  for (const name of ['CartScreen', 'CheckoutScreen']) {
    const h = harness({ addresses: [{ _id: 'addr1', city: 'Hyderabad', pincode: '999999' }] });
    const destinations = [];
    let screen;
    await act(async () => {
      screen = renderer.create(React.createElement(h.exports[name], {
        navigation: { navigate: (...args) => destinations.push(args), replace: (...args) => destinations.push(args) },
      }));
    });
    await act(async () => screen.root.findByProps({ accessibilityRole: 'checkbox' }).props.onPress());
    const notes = screen.root.findAllByType('Note').map(node => node.props.children).flat().join(' ');
    assert.ok(notes.includes('Pincode eligible'));
    assert.doesNotMatch(notes, /unlisted|delivery is not confirmed|refunded manually/i);
    assert.equal(screen.root.findByProps({ title: 'Pay ₹10.00 with Paytm' }).props.disabled, false);
    assert.equal(screen.root.findAllByProps({ accessibilityLabel: 'Cash on Delivery' }).length, 0);
    await act(async () => screen.root.findByProps({ accessibilityLabel: 'Store pickup' }).props.onPress());
    assert.equal(screen.root.findByProps({ title: 'Pay ₹10.00 with Paytm' }).props.disabled, false);
    assert.ok(screen.root.findAllByType('Note').some(node => String(node.props.children).includes('Afzal Gunj')));
    await act(async () => screen.unmount());
  }
});

test('payment confirmation does not disclose delivery review', async () => {
  const h = harness({ addresses: [{ _id: 'addr1', city: 'Hyderabad', pincode: '999999' }] });
  let screen;
  await act(async () => {
    screen = renderer.create(React.createElement(h.exports.CheckoutScreen, { navigation: { replace() {} } }));
  });
  await act(async () => screen.root.findByProps({ accessibilityRole: 'checkbox' }).props.onPress());
  await act(async () => screen.root.findByProps({ title: 'Pay ₹10.00 with Paytm' }).props.onPress());
  const notes = screen.root.findAllByType('Note').map(node => node.props.children).flat().join(' ');
  assert.doesNotMatch(notes, /delivery is not confirmed|unlisted|refunded manually/i);
  assert.equal(h.paytmCalls.length, 1);
  await act(async () => screen.unmount());
});

test('checkout blocks unavailable pincodes and lookup failures on both checkout screens', async () => {
  for (const delivery of [{ enabled: true, serviceable: false }, 'error']) {
    for (const name of ['CartScreen', 'CheckoutScreen']) {
      const h = harness({ delivery });
      let screen;
      await act(async () => {
        screen = renderer.create(React.createElement(h.exports[name], { navigation: {} }));
      });
      await act(async () => screen.root.findByProps({ accessibilityRole: 'checkbox' }).props.onPress());
      const button = screen.root.findByProps({ title: 'Pay ₹10.00 with Paytm' });
      assert.equal(button.props.disabled, true);
      assert.equal(h.calls.some(c => c.endpoint.includes('/order/paytm/request')), false);
      const notes = screen.root.findAllByType('Note').map(node => node.props.children).flat().join(' ');
      assert.ok(notes.includes(delivery === 'error' ? 'Unable to check delivery' : 'outside our serviceable area. Contact us'));
      await act(async () => screen.unmount());
    }
  }
});

test('online checkout is blocked when cart has a sync error', async () => {
  const h = harness({ error: 'Cart sync failed' });
  let screen;
  await act(async () => {
    screen = renderer.create(React.createElement(h.exports.CheckoutScreen, { navigation: {} }));
  });
  const checkbox = screen.root.findByProps({ accessibilityRole: 'checkbox' });
  await act(async () => checkbox.props.onPress());
  const payBtn = screen.root.findByProps({ title: 'Pay ₹10.00 with Paytm' });
  assert.equal(payBtn.props.disabled, true);
  await act(async () => screen.unmount());
});

test('an existing unpaid online order pays in-app with Paytm without redirecting to website', async () => {
  const order = {
    _id: 'order1', orderDate: '2026-01-01', paymentMethod: 'paytm', paymentFlow: 'product_first',
    paymentStatus: 'pending', orderStatus: 'pending', totalAmount: 10, cartItems: [], addressInfo: {}, deliveryReviewRequired: true,
  };
  const h = harness({ order });
  let screen;
  await act(async () => {
    screen = renderer.create(React.createElement(h.exports.OrderDetailsScreen, { route: { params: { orderId: 'order1' } } }));
  });
  const button = screen.root.findByProps({ title: 'Pay now with Paytm' });
  const notes = screen.root.findAllByType('Note').map(node => node.props.children).flat().join(' ');
  assert.doesNotMatch(notes, /delivery is not confirmed|unlisted|refunded manually/i);
  await act(async () => button.props.onPress());
  assert.equal(h.links.length, 0);
  assert.equal(h.paytmCalls.length, 1);
  assert.equal(h.calls.some(c => c.endpoint === '/shop/order/paytm/order1/start'), true);
  assert.equal(h.calls.some(c => c.endpoint === '/shop/order/paytm/order1/status'), true);
  await act(async () => screen.unmount());
});

test('adding a new address from cart redirects back to Cart with selectedAddressId', async () => {
  const h = harness();
  const destinations = [];
  let screen;
  await act(async () => {
    screen = renderer.create(React.createElement(h.exports.SavedAddressesScreen, {
      route: { params: { returnTo: 'Cart' } },
      navigation: { navigate: (...args) => destinations.push(args) },
    }));
  });
  const fields = screen.root.findAllByType('Field');
  await act(async () => {
    fields.find(f => f.props.label === 'Address').props.onChangeText('45 Park Lane');
    fields.find(f => f.props.label === 'City').props.onChangeText('Hyderabad');
    fields.find(f => f.props.label === 'Pincode').props.onChangeText('500012');
    fields.find(f => f.props.label === 'Phone').props.onChangeText('9876543210');
  });
  const saveBtn = screen.root.findByProps({ title: 'Save address' });
  await act(async () => saveBtn.props.onPress());
  assert.equal(destinations.length, 1);
  assert.equal(destinations[0][0], 'Tabs');
  assert.equal(destinations[0][1].screen, 'Cart');
  assert.equal(destinations[0][1].params.selectedAddressId, 'addr_new');
  await act(async () => screen.unmount());
});

test('profile redirects back to Cart after sign-in when returnTo is Cart', async () => {
  const h = harness({ user: { id: 'u1', userName: 'Kaushik', email: 'k@example.com' } });
  const destinations = [];
  const paramUpdates = [];
  let screen;
  await act(async () => {
    screen = renderer.create(React.createElement(h.exports.ProfileScreen, {
      route: { params: { returnTo: 'Cart' } },
      navigation: {
        navigate: (...args) => destinations.push(args),
        setParams: p => paramUpdates.push(p),
      },
    }));
  });
  assert.equal(paramUpdates.length, 1);
  assert.equal(paramUpdates[0].returnTo, undefined);
  assert.equal(destinations.length, 1);
  assert.equal(destinations[0][0], 'Tabs');
  assert.equal(destinations[0][1].screen, 'Cart');
  await act(async () => screen.unmount());
});

test('home renders Today\'s Promotions banner and about renders Apna Disposables by Bhadra Cottage Industries', async () => {
  const h = harness();
  let home;
  await act(async () => {
    home = renderer.create(React.createElement(h.exports.HomeScreen, { navigation: { navigate() {} } }));
  });
  const promoHeaders = home.root.findAllByType('SectionHeader').filter(el => el.props.title === "Today's Promotions");
  assert.equal(promoHeaders.length, 1);
  const homeText = home.root.findAllByType('Text').map(t => t.props.children).flat().join(' ');
  assert.ok(homeText.includes('No minimum order value'));
  assert.ok(!homeText.includes('₹999'));
  await act(async () => home.unmount());

  let about;
  await act(async () => {
    about = renderer.create(React.createElement(h.exports.AboutScreen, { navigation: { navigate() {} } }));
  });
  const allText = about.root.findAllByType('Text').map(t => t.props.children).flat().join(' ');
  assert.ok(allText.includes('Apna Disposables'));
  assert.ok(allText.includes('by Bhadra Cottage Industries'));
  assert.ok(allText.includes('Who We Supply To'));
  assert.ok(allText.includes('Contact Information'));
  assert.ok(allText.includes('No minimum order value'));
  assert.ok(allText.includes('Porter charges separate'));
  assert.ok(allText.includes('Contact us for transport delivery outside this area'));
  assert.ok(!allText.includes('₹999'));
  assert.ok(!allText.includes('Pan India'));
  await act(async () => about.unmount());
});
