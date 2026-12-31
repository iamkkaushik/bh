function validPrice(value) {
  if (value == null || (typeof value === 'string' && !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

export function pricing(product, quantity = 1) {
  if (!Number.isInteger(quantity) || quantity < 1) return { price: null, label: '' };
  if (product.quantityPricing?.length) {
    const tier = product.quantityPricing.find(t => quantity >= Number(t.minQuantity) &&
      (t.maxQuantity == null || quantity <= Number(t.maxQuantity)));
    return { price: tier ? validPrice(tier.unitPrice) : null, label: tier?.label || '' };
  }
  const sale = validPrice(product.salePrice);
  return { price: sale > 0 ? sale : validPrice(product.price), label: '' };
}

export function itemPrice(item) {
  return Object.prototype.hasOwnProperty.call(item, 'effectivePrice')
    ? validPrice(item.effectivePrice) : pricing(item, item.quantity).price;
}

export function quantityValue(text, stock) {
  if (!/^[1-9]\d*$/.test(text)) throw new Error('Enter a positive whole-number quantity.');
  const quantity = Number(text);
  if (!Number.isSafeInteger(quantity) || quantity > Number(stock)) {
    throw new Error(`Only ${stock} units are available.`);
  }
  return quantity;
}

export function cartTotal(items) {
  return items.reduce((total, item) => {
    const price = itemPrice(item);
    if (price === null) throw new Error(`${item.title} has unavailable pricing. Refresh your cart.`);
    return total + price * item.quantity;
  }, 0);
}

export function filterProducts(products, { search = '', category = '', brand = '', material = '', sort = 'price-lowtohigh' }) {
  const query = search.trim().toLowerCase();
  const cat = String(category || '').trim().toLowerCase();
  const br = String(brand || '').trim().toLowerCase();
  const mat = String(material || '').trim().toLowerCase();
  const filtered = products.filter(product =>
    (!cat || String(product.category || '').trim().toLowerCase() === cat) &&
    (!br || String(product.brand || '').trim().toLowerCase() === br) &&
    (!mat || String(product.material || '').trim().toLowerCase() === mat) &&
    (!query || [product.title, product.description, product.brand, product.category, product.material]
      .some(value => String(value || '').toLowerCase().includes(query))));
  const price = product => pricing(product).price ?? Number.POSITIVE_INFINITY;
  return filtered.sort((a, b) => {
    if (sort === 'title-atoz') return a.title.localeCompare(b.title);
    if (sort === 'title-ztoa') return b.title.localeCompare(a.title);
    if (pricing(a).price === null) return pricing(b).price === null ? 0 : 1;
    if (pricing(b).price === null) return -1;
    return sort === 'price-hightolow' ? price(b) - price(a) : price(a) - price(b);
  });
}

export function paymentLabel(order) {
  if (order.paymentMethod === 'cash on delivery') {
    if (order.paymentStatus === 'paid') return 'Payment received';
    if (order.orderStatus === 'cancelled' || order.orderStatus === 'rejected') return 'No payment taken';
    return order.orderStatus === 'delivered' ? 'Payment not confirmed' : 'Pay on delivery';
  }
  if (order.paymentStatus === 'paid' && order.refund?.status) return `Payment successful · Refund ${order.refund.status}`;
  return { paid: 'Payment successful', failed: 'Payment failed', review: 'Payment needs review' }[order.paymentStatus] ||
    'Payment not confirmed';
}

export function validDeliveryQuote(order, now = Date.now()) {
  const quote = order?.deliveryQuote;
  const subtotal = order?.totalAmount;
  const expiry = Date.parse(quote?.expiresAt);
  return Boolean(quote && typeof subtotal === 'number' && Number.isFinite(subtotal) &&
    Number.isSafeInteger(quote.deliveryPaise) && quote.deliveryPaise >= 0 &&
    Number.isSafeInteger(quote.totalPaise) && quote.totalPaise > 0 &&
    quote.totalPaise === Math.round(subtotal * 100) + quote.deliveryPaise &&
    Number.isFinite(expiry) && expiry > now);
}

export const statusLabels = {
  pending: 'Pending', confirmed: 'Confirmed', inProcess: 'In Process', inShipping: 'In Shipping',
  delivered: 'Delivered', rejected: 'Rejected', cancelled: 'Cancelled',
};
