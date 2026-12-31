const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'utils', 'commerce.js'), 'utf8');
const commerce = import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

test('quantity tiers apply inclusive boundaries without blank prices or fabricated discounts', async () => {
  const { pricing, cartTotal } = await commerce;
  const product = { title: 'Plate', quantityPricing: [
    { minQuantity: 1, maxQuantity: 9, unitPrice: 10, label: 'Retail' },
    { minQuantity: 10, maxQuantity: null, unitPrice: 8, label: 'Wholesale' },
  ] };
  assert.equal(pricing(product, 9).price, 10);
  assert.equal(pricing(product, 10).price, 8);
  assert.equal(cartTotal([{ ...product, quantity: 75 }]), 600);
  assert.equal(pricing({ price: '', salePrice: 0 }).price, null);
  assert.throws(() => cartTotal([{ title: 'Plate', quantity: 1, effectivePrice: null, price: 10 }]));
  assert.equal(pricing({ price: 10, salePrice: 0 }).price, 10);
});

test('quantity drafts may be cleared by the UI but commits require whole quantities within stock', async () => {
  const { quantityValue } = await commerce;
  assert.equal(quantityValue('75', 100), 75);
  for (const value of ['', '0', '-1', '1.5', '1e2', '9x', '101']) {
    assert.throws(() => quantityValue(value, 100));
  }
});

test('filters combine search, material, category and brand and sort zero-sale products by actual price', async () => {
  const { filterProducts } = await commerce;
  const products = [
    { _id: 'a', title: 'Paper plate', category: 'plates', brand: 'Dove', material: 'paper', price: 20, salePrice: 0 },
    { _id: 'b', title: 'Paper bowl', category: 'bowls', brand: 'Dove', material: 'paper', price: 10, salePrice: 0 },
    { _id: 'c', title: 'Wood plate', category: 'plates', brand: 'Other', material: 'wood', price: 5 },
  ];
  assert.deepEqual(filterProducts(products, { search: 'paper', brand: 'Dove', material: 'paper' }).map(p => p._id), ['b', 'a']);
  assert.deepEqual(filterProducts(products, { category: 'plates', sort: 'price-hightolow' }).map(p => p._id), ['a', 'c']);
  assert.equal(filterProducts(products, { search: 'nothing' }).length, 0);
});

test('payment labels distinguish successful online payment, unpaid COD and cancellation', async () => {
  const { paymentLabel, statusLabels } = await commerce;
  assert.equal(paymentLabel({ paymentMethod: 'paytm', paymentStatus: 'paid' }), 'Payment successful');
  assert.equal(paymentLabel({ paymentMethod: 'paytm', paymentStatus: 'paid', refund: { status: 'initiated' } }), 'Payment successful · Refund initiated');
  assert.equal(paymentLabel({ paymentMethod: 'cash on delivery', paymentStatus: 'pending' }), 'Pay on delivery');
  assert.equal(paymentLabel({ paymentMethod: 'cash on delivery', orderStatus: 'cancelled' }), 'No payment taken');
  assert.equal(paymentLabel({ paymentMethod: 'cash on delivery', orderStatus: 'delivered', paymentStatus: 'paid' }), 'Payment received');
  assert.equal(statusLabels.inProcess, 'In Process');
  assert.equal(statusLabels.inShipping, 'In Shipping');
});

test('delivery quote must match the product subtotal and remain unexpired', async () => {
  const { validDeliveryQuote } = await commerce;
  const order = { totalAmount: 10, deliveryQuote: { deliveryPaise: 500, totalPaise: 1500, expiresAt: '2030-01-01T00:00:00Z' } };
  assert.equal(validDeliveryQuote(order, Date.parse('2029-01-01')), true);
  assert.equal(validDeliveryQuote(order, Date.parse('2030-01-02')), false);
  assert.equal(validDeliveryQuote({ ...order, deliveryQuote: { ...order.deliveryQuote, totalPaise: 1200 } }), false);
  assert.equal(validDeliveryQuote({ ...order, deliveryQuote: { ...order.deliveryQuote, expiresAt: 'invalid' } }), false);
});
