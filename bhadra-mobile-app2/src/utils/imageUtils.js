export function fixImageUrl(url, width) {
  if (!url || typeof url !== 'string') return null;
  const httpsUrl = url.replace(/^http:\/\//i, 'https://');
  if (width && httpsUrl.includes('res.cloudinary.com/') && httpsUrl.includes('/image/upload/') && !httpsUrl.includes('/image/upload/f_auto')) {
    return httpsUrl.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width},c_limit/`);
  }
  return httpsUrl;
}

export function getProductImage(item, width) {
  if (!item) return null;
  const raw = Array.isArray(item.images) && item.images.length > 0
    ? item.images[0]
    : item.image || null;
  return fixImageUrl(raw, width);
}

export function getProductImages(item, width) {
  if (!item) return [];
  const raw = Array.isArray(item.images) && item.images.length > 0
    ? item.images
    : item.image ? [item.image] : [];
  return raw.map(u => fixImageUrl(u, width)).filter(Boolean);
}