import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus } from 'lucide-react';
import { Product } from '../types/product';
import { useCart } from '../contexts/CartContext';
import { detectProductColor } from '../utils/product';

interface ProductCardProps {
  product: Product;
  colorDots?: Array<{ label: string; hex: string; active: boolean }>;
}

export default function ProductCard({ product, colorDots }: ProductCardProps) {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || '');
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [showQuickSizes, setShowQuickSizes] = useState(false);

  const detectedColor = detectProductColor(product.name);
  const dots = colorDots && colorDots.length > 0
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
      product_image_url: product.image_url,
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
    <article className="group flex flex-col">
      {/* Image Frame */}
      <div
        className="relative aspect-[4/5] w-full bg-soft overflow-hidden"
        onMouseLeave={() => setShowQuickSizes(false)}
      >
        <Link
          to={`/product/${product.id}`}
          className="block w-full h-full p-4 sm:p-6"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-contain transition-all duration-500 ease-out ${
              product.secondary_image_url
                ? 'group-hover:opacity-0 group-hover:scale-[1.03]'
                : 'group-hover:scale-[1.04]'
            }`}
          />
          {product.secondary_image_url && (
            <img
              src={product.secondary_image_url}
              alt={`${product.name} alternate view`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-contain p-4 sm:p-6 opacity-0 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500 ease-out"
            />
          )}
        </Link>

        {/* Quick-Add Action */}
        <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3">
          {showQuickSizes && product.sizes.length > 0 ? (
            <div className="bg-white/95 backdrop-blur-sm border border-obsidian/10 p-2.5 animate-fadeIn">
              <p className="text-[10px] uppercase tracking-[0.14em] text-stone text-center mb-2">
                Select Size
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    disabled={adding}
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedSize(size);
                      handleQuickAdd(size);
                    }}
                    className={`min-w-[34px] px-2 py-1.5 text-[10px] font-medium uppercase tracking-[0.08em] border transition-colors ${
                      selectedSize === size
                        ? 'border-obsidian bg-obsidian text-white'
                        : 'border-obsidian/20 text-obsidian hover:border-obsidian hover:bg-obsidian hover:text-white'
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
                if (product.sizes.length > 1) {
                  setShowQuickSizes(true);
                } else {
                  handleQuickAdd(selectedSize);
                }
              }}
              disabled={adding}
              className={`w-full py-2.5 px-3 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.15em] flex items-center justify-center gap-1.5 transition-all duration-300 ${
                added
                  ? 'bg-espresso text-white opacity-100'
                  : 'bg-white/95 text-obsidian border border-obsidian/15 hover:bg-obsidian hover:text-white hover:border-obsidian sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 focus:opacity-100 focus:translate-y-0'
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

      {/* Details */}
      <div className="pt-3.5 sm:pt-4 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-3">
          <Link
            to={`/product/${product.id}`}
            className="text-xs sm:text-[13px] font-medium text-obsidian leading-snug line-clamp-2 hover:text-espresso transition-colors"
          >
            {product.name}
          </Link>
          <span className="text-xs sm:text-[13px] font-normal text-obsidian whitespace-nowrap tabular-nums">
            {product.price}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 min-h-[18px]">
          <p className="text-[11px] text-stone line-clamp-1">{product.category}</p>
          {dots.length > 0 && (
            <div className="flex items-center gap-1.5" aria-label="Available colour">
              {dots.map((dot) => (
                <span
                  key={dot.label}
                  title={dot.label}
                  className={`w-2.5 h-2.5 rounded-full border ${
                    dot.active ? 'border-obsidian ring-1 ring-obsidian ring-offset-1' : 'border-obsidian/20'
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
