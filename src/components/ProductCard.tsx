import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus } from 'lucide-react';
import { Product } from '../types/product';
import { useCart } from '../contexts/CartContext';
import {
  detectProductColor,
  getPackLabel,
  getProductDisplayImages,
  getSizeRangeLabel,
  sortSizes,
} from '../utils/product';

interface ProductCardProps {
  product: Product;
  colorDots?: Array<{ label: string; hex: string; active: boolean }>;
}

export default function ProductCard({ product, colorDots }: ProductCardProps) {
  const { addToCart } = useCart();
  const sortedSizes = useMemo(() => sortSizes(product.sizes), [product.sizes]);
  const [selectedSize, setSelectedSize] = useState<string>(sortedSizes[0] || '');
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [showQuickSizes, setShowQuickSizes] = useState(false);

  const images = useMemo(() => getProductDisplayImages(product, 800), [product]);
  const packLabel = getPackLabel(product.name);
  const sizeRange = getSizeRangeLabel(product.sizes);

  const detectedColor = detectProductColor(product.name);
  const dots =
    colorDots && colorDots.length > 0
      ? colorDots
      : detectedColor
      ? [{ label: detectedColor.label, hex: detectedColor.hex, active: true }]
      : [];

  const handleQuickAdd = async (sizeToUse: string) => {
    if (!sizeToUse || adding) return;
    setAdding(true);
    const ok = await addToCart({
      product_id: product.id,
      product_name: product.name,
      product_price: product.price,
      product_image_url: product.secondary_image_url || product.image_url,
      size: sizeToUse,
      quantity: 1,
    });
    setAdding(false);

    if (ok) {
      setAdded(true);
      setShowQuickSizes(false);
      setTimeout(() => setAdded(false), 1800);
    }
  };

  return (
    <article className="group flex flex-col h-full">
      {/* Image Frame — consistent 3:4 editorial portrait ratio */}
      <div
        className="relative aspect-[3/4] w-full bg-soft overflow-hidden"
        onMouseLeave={() => setShowQuickSizes(false)}
      >
        <Link
          to={`/product/${product.id}`}
          className="block w-full h-full"
          aria-label={`View ${product.name}`}
        >
          <img
            src={images.leadUrl}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full transition-all duration-500 ease-out ${
              images.leadIsOnModel
                ? 'object-cover object-top'
                : 'object-contain bg-white p-4'
            } ${
              images.altUrl
                ? 'group-hover:opacity-0 group-hover:scale-[1.02]'
                : 'group-hover:scale-[1.03]'
            }`}
          />

          {images.altUrl && (
            <img
              src={images.altUrl}
              alt={`${product.name} product view`}
              loading="lazy"
              className={`absolute inset-0 w-full h-full transition-all duration-500 ease-out opacity-0 group-hover:opacity-100 group-hover:scale-[1.02] ${
                images.altIsOnModel
                  ? 'object-cover object-top'
                  : 'object-contain bg-white p-4 sm:p-6'
              }`}
            />
          )}
        </Link>

        {/* Subtle Multipack Label (only when real pack count is in the product name) */}
        {packLabel && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 sm:top-3 sm:left-3 bg-white/92 backdrop-blur-[2px] text-obsidian px-2 py-1 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.14em]">
            {packLabel}
          </span>
        )}

        {/* Quick-Add Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-2 sm:p-3">
          {showQuickSizes && sortedSizes.length > 0 ? (
            <div className="bg-white/95 backdrop-blur-sm border border-obsidian/15 p-2.5 animate-fadeIn">
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-stone text-center mb-2">
                Select Size
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {sortedSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    disabled={adding}
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedSize(size);
                      handleQuickAdd(size);
                    }}
                    className={`min-w-[34px] min-h-[32px] px-2 text-[10px] font-medium uppercase tracking-[0.08em] border transition-colors ${
                      selectedSize === size
                        ? 'border-obsidian bg-obsidian text-white'
                        : 'border-obsidian/20 bg-white text-obsidian hover:border-obsidian hover:bg-obsidian hover:text-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                if (sortedSizes.length > 1) {
                  setShowQuickSizes(true);
                } else {
                  handleQuickAdd(selectedSize);
                }
              }}
              disabled={adding}
              className={`w-full min-h-[38px] sm:min-h-[40px] px-3 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.15em] flex items-center justify-center gap-1.5 transition-all duration-300 ${
                added
                  ? 'bg-espresso text-white border border-espresso opacity-100'
                  : 'bg-white/94 backdrop-blur-[2px] text-obsidian border border-obsidian/15 hover:bg-obsidian hover:text-white hover:border-obsidian sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 focus:opacity-100 focus:translate-y-0'
              }`}
              aria-label={`Quick add ${product.name} to bag`}
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Added
                </>
              ) : adding ? (
                'Adding...'
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Quick Add
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Details — balanced rhythm and clear hierarchy */}
      <div className="pt-3.5 sm:pt-4 flex flex-col flex-1 gap-1.5">
        <div className="flex items-start justify-between gap-2.5 sm:gap-4">
          <Link
            to={`/product/${product.id}`}
            className="text-[12.5px] sm:text-[13.5px] font-medium text-obsidian leading-snug line-clamp-2 hover:text-espresso transition-colors"
          >
            {product.name}
          </Link>
          <span className="text-[12.5px] sm:text-[13.5px] font-medium text-obsidian whitespace-nowrap tabular-nums">
            {product.price}
          </span>
        </div>

        <div className="mt-auto pt-1 flex items-center justify-between gap-2 min-h-[18px]">
          <p className="text-[11px] text-stone line-clamp-1">
            {product.category}
            {sizeRange && <span className="hidden xs:inline"> · {sizeRange}</span>}
          </p>

          {dots.length > 0 && (
            <div className="flex items-center gap-1.5 flex-shrink-0" aria-label="Available colour">
              {dots.map((dot) => (
                <span
                  key={dot.label}
                  title={dot.label}
                  className={`w-2.5 h-2.5 rounded-full border ${
                    dot.active
                      ? 'border-obsidian ring-1 ring-obsidian ring-offset-1'
                      : 'border-obsidian/25'
                  }`}
                  style={{ backgroundColor: dot.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
