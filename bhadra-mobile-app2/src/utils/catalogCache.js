import { api } from './api';

const TTL_MS = 2 * 60 * 1000;
let cachedProducts = null;
let cachedAt = 0;
let inflight = null;

export function getCachedProducts() {
  return cachedProducts;
}

export async function fetchCatalogProducts({ force = false } = {}) {
  const now = Date.now();
  if (!force && Array.isArray(cachedProducts) && now - cachedAt < TTL_MS) {
    return cachedProducts;
  }
  if (!force && inflight) {
    return inflight;
  }
  inflight = api('/shop/products/get?sortBy=price-lowtohigh')
    .then(response => {
      const list = Array.isArray(response?.data) ? response.data : [];
      cachedProducts = list;
      cachedAt = Date.now();
      return list;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export function clearCatalogCache() {
  cachedProducts = null;
  cachedAt = 0;
  inflight = null;
}
