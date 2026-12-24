import { Product } from '../types/product';

export const BUSINESS_CONTACT = {
  email: 'cardinalohamsltd@gmail.com',
  whatsappPhone: '2347047173723',
  whatsappDisplay: '+234 704 717 3723',
  callPhone: '+2347081248351',
  callDisplay: '+234 708 124 8351',
  mainBranch: '44 Docemu Street, Idumota, Lagos Island',
  subBranch: '92 Nnamdi Azikiwe Street, Lagos Island',
  instagram: 'https://instagram.com/cardinalohams1',
  facebook: 'https://facebook.com/cardinalohams',
};

const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '2XL', '3XL', '4XL'];

export function sortSizes(sizes: string[]): string[] {
  if (!Array.isArray(sizes)) return [];
  return [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a.trim().toUpperCase());
    const ib = SIZE_ORDER.indexOf(b.trim().toUpperCase());
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}

export function getSizeRangeLabel(sizes: string[]): string {
  const sorted = sortSizes(sizes);
  if (sorted.length === 0) return '';
  if (sorted.length === 1) return `Size ${sorted[0]}`;
  return `${sorted[0]}–${sorted[sorted.length - 1]}`;
}

export function getPackLabel(name: string): string | null {
  const match = name.match(/\b(\d+)\s*in\s*1\b/i);
  if (!match) return null;
  return `${match[1]}-Pack`;
}

/**
 * Adds lightweight Cloudinary delivery transforms (WebP/AVIF, auto quality, width cap)
 * without altering the source database URL. Non-Cloudinary URLs are returned unchanged.
 */
export function optimizeCloudinaryUrl(url: string | undefined | null, width = 800): string {
  if (!url) return '';
  const marker = '/image/upload/';
  if (!url.includes('res.cloudinary.com') || !url.includes(marker)) return url;

  const idx = url.indexOf(marker) + marker.length;
  const rest = url.slice(idx);
  // Skip if a transform segment already sits directly after /upload/ (e.g. a_-90/)
  const firstSegment = rest.split('/')[0] || '';
  if (/^(f_|q_|w_|c_|a_|e_|g_|h_|ar_)/.test(firstSegment) && !firstSegment.startsWith('v')) {
    return url;
  }
  return `${url.slice(0, idx)}f_auto,q_auto:good,w_${width},c_limit/${rest}`;
}

export interface ProductDisplayImages {
  leadUrl: string;
  leadIsOnModel: boolean;
  altUrl: string | null;
  altIsOnModel: boolean;
  gallery: Array<{ url: string; rawUrl: string; label: string; isOnModel: boolean }>;
}

/**
 * Uses the product's real studio on-model photograph (`secondary_image_url`) as the cohesive
 * storefront lead image when available, with the real flat-lay (`image_url`) on hover and in the gallery.
 * Never substitutes unrelated imagery.
 */
export function getProductDisplayImages(product: Product, width = 800): ProductDisplayImages {
  const hasSecondary = Boolean(product.secondary_image_url && product.secondary_image_url.trim());
  const leadRaw = hasSecondary ? (product.secondary_image_url as string) : product.image_url;
  const altRaw = hasSecondary ? product.image_url : null;

  const gallery: ProductDisplayImages['gallery'] = [];
  if (hasSecondary && product.secondary_image_url) {
    gallery.push({
      url: optimizeCloudinaryUrl(product.secondary_image_url, width),
      rawUrl: product.secondary_image_url,
      label: 'On Model',
      isOnModel: true,
    });
  }
  if (product.image_url) {
    gallery.push({
      url: optimizeCloudinaryUrl(product.image_url, width),
      rawUrl: product.image_url,
      label: 'Product View',
      isOnModel: false,
    });
  }

  return {
    leadUrl: optimizeCloudinaryUrl(leadRaw, width),
    leadIsOnModel: hasSecondary,
    altUrl: altRaw ? optimizeCloudinaryUrl(altRaw, width) : null,
    altIsOnModel: false,
    gallery,
  };
}

export function parsePrice(price: string): number {
  const numeric = parseFloat(price.replace(/[^0-9.]/g, ''));
  return Number.isFinite(numeric) ? numeric : 0;
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNairaCompact(amount: number): string {
  return `₦${amount.toLocaleString('en-NG', {
    maximumFractionDigits: 0,
  })}`;
}

const KNOWN_COLOR_MAP: Record<string, { label: string; hex: string }> = {
  black: { label: 'Black', hex: '#171717' },
  red: { label: 'Red', hex: '#7A2326' },
  violet: { label: 'Violet', hex: '#54456E' },
  blue: { label: 'Blue', hex: '#2A4365' },
  navy: { label: 'Navy', hex: '#1E2A3A' },
  white: { label: 'White', hex: '#FFFFFF' },
  grey: { label: 'Grey', hex: '#8A8782' },
  gray: { label: 'Grey', hex: '#8A8782' },
  ash: { label: 'Ash', hex: '#9E9B95' },
  brown: { label: 'Espresso', hex: '#563B35' },
  espresso: { label: 'Espresso', hex: '#563B35' },
  beige: { label: 'Warm Ivory', hex: '#EAE6DF' },
  ivory: { label: 'Warm Ivory', hex: '#EAE6DF' },
  green: { label: 'Green', hex: '#2F483E' },
};

export function detectProductColor(name: string): { label: string; hex: string } | null {
  const lower = name.toLowerCase();
  for (const [token, info] of Object.entries(KNOWN_COLOR_MAP)) {
    const regex = new RegExp(`\\b${token}\\b`, 'i');
    if (regex.test(lower)) {
      return info;
    }
  }
  return null;
}

export interface ProductFamilyVariant {
  product: Product;
  color: { label: string; hex: string };
}

/**
 * Finds real sibling color variants that share the same product base name
 * in the live catalog (never invents fake color options).
 */
export function getRealColorVariants(product: Product, allProducts: Product[]): ProductFamilyVariant[] {
  const color = detectProductColor(product.name);
  if (!color) return [];

  const stripColor = (name: string) => {
    let cleaned = name.toLowerCase();
    for (const token of Object.keys(KNOWN_COLOR_MAP)) {
      cleaned = cleaned.replace(new RegExp(`\\b${token}\\b`, 'gi'), '');
    }
    return cleaned.replace(/\s+/g, ' ').trim();
  };

  const baseName = stripColor(product.name);
  const matches = allProducts
    .filter((p) => stripColor(p.name) === baseName)
    .map((p) => {
      const c = detectProductColor(p.name);
      return c ? { product: p, color: c } : null;
    })
    .filter((v): v is ProductFamilyVariant => v !== null);

  return matches.length > 1 ? matches : [];
}

/**
 * Curates a balanced homepage selection drawn strictly from real catalog items,
 * prioritizing distinct on-model imagery across all active categories.
 */
export function selectHomepageProducts(products: Product[], limit = 8): Product[] {
  if (products.length <= limit) return products;

  const byCategory = new Map<string, Product[]>();
  products.forEach((p) => {
    const list = byCategory.get(p.category) || [];
    list.push(p);
    byCategory.set(p.category, list);
  });

  const preferredOrder = ['Boxers', 'Vests', 'T-Shirts', 'Polo'];
  const categories = [
    ...preferredOrder.filter((c) => byCategory.has(c)),
    ...Array.from(byCategory.keys()).filter((c) => !preferredOrder.includes(c)),
  ];

  const picked: Product[] = [];
  const usedIds = new Set<string>();
  const usedImages = new Set<string>();

  // Round-robin pass 1: prefer unique secondary_image_url for maximum visual variety
  let added = true;
  while (picked.length < limit && added) {
    added = false;
    for (const cat of categories) {
      if (picked.length >= limit) break;
      const list = byCategory.get(cat) || [];
      const candidate = list.find(
        (p) =>
          !usedIds.has(p.id) &&
          !usedImages.has(p.secondary_image_url || p.image_url)
      );
      if (candidate) {
        picked.push(candidate);
        usedIds.add(candidate.id);
        usedImages.add(candidate.secondary_image_url || candidate.image_url);
        added = true;
      }
    }
  }

  // Fallback fill if fewer unique photos than limit
  for (const p of products) {
    if (picked.length >= limit) break;
    if (!usedIds.has(p.id)) {
      picked.push(p);
      usedIds.add(p.id);
    }
  }

  return picked;
}

export function getCategoryDescription(category: string): string {
  const map: Record<string, string> = {
    Boxers: 'Structured everyday boxers tailored for clean support and lasting softness.',
    Briefs: 'Refined silhouettes crafted for quiet confidence beneath every outfit.',
    Vests: 'Breathable first-layer vests cut to sit smoothly under daily shirting.',
    Polo: 'Composed cotton polos uniting effortless drape with quiet structure.',
    'T-Shirts': 'Clean crew-neck essentials proportioned for solo or layered wear.',
    Essentials: 'Core wardrobe pieces grounded in comfort and understated form.',
  };
  return map[category] || `Explore our ${category.toLowerCase()} collection.`;
}

export function parseFabricDetails(fabric: string): string[] {
  if (!fabric) return [];
  return fabric
    .replace(/\bEyelete\b/gi, 'Eyelet')
    .replace(/GSM(\d+)/g, 'GSM $1')
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function getWhatsAppOrderLink(orderNumber: string): string {
  const message = `Hello, my order ID is ${orderNumber}`;
  return `https://wa.me/${BUSINESS_CONTACT.whatsappPhone}?text=${encodeURIComponent(message)}`;
}
