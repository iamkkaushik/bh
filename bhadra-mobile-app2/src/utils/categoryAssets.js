export const BRAND_LOGO = require('../../assets/categories/apna-disposables-logo.png');

export const CATEGORY_CATALOG = [
  { id: 'buffet plates', label: 'Plates', sub: 'Buffet & dinner', image: require('../../assets/categories/platesimg.png'), bg: '#EBF7EE' },
  { id: 'wine glass', label: 'Glasses', sub: 'Party & water', image: require('../../assets/categories/glassesimg.png'), bg: '#E1F5EE' },
  { id: 'paper cups', label: 'Cups', sub: 'Paper & foam', image: require('../../assets/categories/cupsimg.png'), bg: '#EAF3DE' },
  { id: 'bio spoons', label: 'Cutlery', sub: 'Spoons & forks', image: require('../../assets/categories/cutleryimg.png'), bg: '#FAEEDA' },
  { id: 'bio bowls', label: 'Bowls', sub: 'Bio & plastic', image: require('../../assets/categories/bowlsimg.png'), bg: '#EEEDFE' },
  { id: 'meal tray', label: 'Boxes', sub: 'Carry-out', image: require('../../assets/categories/container2img.png'), bg: '#FCEBEB' },
  { id: 'plastic container', label: 'Containers', sub: 'Dine-in & takeaway', image: require('../../assets/categories/containerimg.png'), bg: '#E6F1FB' },
  { id: 'meal tray', label: 'Trays', sub: 'Compartment', image: require('../../assets/categories/trayimg.png'), bg: '#F1EFE8' },
  { id: 'tissues', label: 'Tissues', sub: 'Napkins & C-fold', image: require('../../assets/categories/tissuesimg.png'), bg: '#FBEAF0' },
];

export const MATERIAL_CATALOG = [
  { id: 'biodegradable', label: 'Bio-Degradable', sub: 'Eco-friendly range', icon: 'leaf-outline', bg: '#ECFDF5', text: '#15803D', border: '#BBF7D0' },
  { id: 'conventionalplastic', label: 'Plastics', sub: 'Durable & clear', icon: 'layers-outline', bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
  { id: 'wood', label: 'Wood', sub: 'Natural cutlery', icon: 'git-branch-outline', bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
  { id: 'aluminum', label: 'Aluminum', sub: 'Foil & trays', icon: 'cube-outline', bg: '#F1F5F9', text: '#334155', border: '#CBD5E1' },
  { id: 'palmleaf', label: 'Palm Leaf', sub: '100% natural', icon: 'flower-outline', bg: '#F7FEE7', text: '#3F6212', border: '#D9F99D' },
  { id: 'foam', label: 'Foam', sub: 'Insulated range', icon: 'cloud-outline', bg: '#F0F9FF', text: '#0369A1', border: '#BAE6FD' },
];

export function findCategoryImage(name) {
  const lower = String(name || '').toLowerCase();
  if (!lower) return null;
  const exact = CATEGORY_CATALOG.find(c => c.id === lower || c.label.toLowerCase() === lower);
  if (exact) return exact;
  if (lower.includes('plate')) return CATEGORY_CATALOG[0];
  if (lower.includes('glass')) return CATEGORY_CATALOG[1];
  if (lower.includes('cup')) return CATEGORY_CATALOG[2];
  if (lower.includes('spoon') || lower.includes('cutlery')) return CATEGORY_CATALOG[3];
  if (lower.includes('bowl')) return CATEGORY_CATALOG[4];
  if (lower.includes('box')) return CATEGORY_CATALOG[5];
  if (lower.includes('container')) return CATEGORY_CATALOG[6];
  if (lower.includes('tray')) return CATEGORY_CATALOG[7];
  if (lower.includes('tissue')) return CATEGORY_CATALOG[8];
  return null;
}
