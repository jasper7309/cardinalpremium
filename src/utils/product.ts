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

export function getCategoryDescription(category: string): string {
  const map: Record<string, string> = {
    Boxers: 'Everyday boxers cut for clean support, softness and lasting fit.',
    Briefs: 'Structured silhouettes built for quiet confidence beneath every outfit.',
    Vests: 'Breathable first-layer vests designed to sit smoothly under shirting.',
    Polo: 'Refined everyday polos crafted with structured cotton comfort.',
    'T-Shirts': 'Clean crew-neck essentials tailored for effortless daily wear.',
    Essentials: 'Core wardrobe pieces grounded in comfort and understated form.',
  };
  return map[category] || `Explore our ${category.toLowerCase()} collection.`;
}

export function parseFabricDetails(fabric: string): string[] {
  if (!fabric) return [];
  return fabric
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function getWhatsAppOrderLink(orderNumber: string): string {
  const message = `Hello, my order ID is ${orderNumber}`;
  return `https://wa.me/${BUSINESS_CONTACT.whatsappPhone}?text=${encodeURIComponent(message)}`;
}
