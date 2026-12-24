import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Check, ChevronDown, ArrowRight } from 'lucide-react';
import { Product } from '../types/product';
import { useCart } from '../contexts/CartContext';
import {
  detectProductColor,
  getPackLabel,
  getRealColorVariants,
  parseFabricDetails,
  sortSizes,
} from '../utils/product';
import SizeSelector from './SizeSelector';

interface ProductDetailsProps {
  product: Product;
  allProducts: Product[];
}

export default function ProductDetails({ product, allProducts }: ProductDetailsProps) {
  const { addToCart } = useCart();
  const sortedSizes = useMemo(() => sortSizes(product.sizes), [product.sizes]);
  const [selectedSize, setSelectedSize] = useState('');
  const [sizeError, setSizeError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setSelectedSize(sortedSizes.length === 1 ? sortedSizes[0] : '');
    setSizeError('');
    setQuantity(1);
    setAdded(false);
  }, [product.id, sortedSizes]);

  const currentColor = detectProductColor(product.name);
  const colorVariants = getRealColorVariants(product, allProducts);
  const fabricParts = parseFabricDetails(product.fabric);
  const packLabel = getPackLabel(product.name);

  const handleAddToBag = async () => {
    if (sortedSizes.length > 0 && !selectedSize) {
      setSizeError('Please select a size before adding to your bag.');
      document.getElementById('product-size-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      return;
    }

    setSizeError('');
    setAdding(true);

    const ok = await addToCart({
      product_id: product.id,
      product_name: product.name,
      product_price: product.price,
      product_image_url: product.secondary_image_url || product.image_url,
      size: selectedSize || 'Standard',
      quantity,
    });

    setAdding(false);

    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 3200);
    }
  };

  return (
    <>
      <div className="lg:sticky lg:top-28 space-y-8">
        {/* Header Info */}
        <div className="space-y-3 border-b border-ivory pb-6">
          <div className="flex items-center gap-3">
            <p className="label-uppercase text-stone">{product.category}</p>
            {packLabel && (
              <span className="border border-obsidian/20 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-obsidian">
                {packLabel}
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-medium text-obsidian leading-[1.08]">
            {product.name}
          </h1>
          <p className="text-xl sm:text-2xl font-medium text-obsidian tabular-nums pt-1">
            {product.price}
          </p>
        </div>

        {/* Real Fabric Summary */}
        {fabricParts.length > 0 && (
          <p className="text-sm text-stone leading-relaxed">
            {fabricParts.join(' · ')} — designed for everyday comfort and dependable wear.
          </p>
        )}

        {/* Real Color Variant Links (only when sibling products exist in catalog) */}
        {colorVariants.length > 1 && currentColor && (
          <div>
            <p className="label-uppercase text-obsidian mb-3">
              Colour <span className="text-stone font-normal ml-1">— {currentColor.label}</span>
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {colorVariants.map(({ product: variant, color }) => {
                const isCurrent = variant.id === product.id;
                return (
                  <Link
                    key={variant.id}
                    to={`/product/${variant.id}`}
                    title={color.label}
                    aria-label={`Select colour ${color.label}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`w-9 h-9 rounded-full border p-0.5 transition-all ${
                      isCurrent
                        ? 'border-obsidian scale-105'
                        : 'border-obsidian/20 hover:border-obsidian/60'
                    }`}
                  >
                    <span
                      className="block w-full h-full rounded-full border border-obsidian/10"
                      style={{ backgroundColor: color.hex }}
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Size Selector */}
        {sortedSizes.length > 0 && (
          <div id="product-size-section">
            <SizeSelector
              sizes={sortedSizes}
              selectedSize={selectedSize}
              onSelect={(size) => {
                setSelectedSize(size);
                setSizeError('');
              }}
              error={sizeError}
            />
          </div>
        )}

        {/* Quantity & CTA */}
        <div className="space-y-3">
          <div className="flex items-stretch gap-3">
            <div className="inline-flex items-center border border-obsidian/20 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-11 h-12 flex items-center justify-center text-obsidian hover:bg-soft transition-colors"
              >
                <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
              <span className="w-10 text-center text-sm font-medium tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="w-11 h-12 flex items-center justify-center text-obsidian hover:bg-soft transition-colors"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToBag}
              disabled={adding}
              className={`flex-1 btn-primary py-3.5 ${
                added ? 'bg-espresso border-espresso' : ''
              }`}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={1.75} />
                  Added to Bag
                </>
              ) : adding ? (
                'Adding...'
              ) : (
                'Add to Bag'
              )}
            </button>
          </div>

          {added && (
            <Link to="/cart" className="w-full btn-secondary py-3 animate-fadeIn">
              View Shopping Bag
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          )}
        </div>

        {/* Expandable Details */}
        <div className="border-t border-ivory divide-y divide-ivory pt-2">
          <details open className="group py-4">
            <summary className="flex items-center justify-between cursor-pointer list-none label-uppercase text-obsidian">
              <span>Fabric &amp; Details</span>
              <ChevronDown
                className="w-4 h-4 text-stone transition-transform group-open:rotate-180"
                strokeWidth={1.5}
              />
            </summary>
            <div className="pt-3.5 text-sm text-stone leading-relaxed space-y-2">
              {fabricParts.length > 0 ? (
                <ul className="space-y-1.5">
                  {fabricParts.map((part) => (
                    <li key={part}>— {part}</li>
                  ))}
                </ul>
              ) : (
                <p>See product label for material details.</p>
              )}
              <p className="pt-1">Category: {product.category}</p>
              {sortedSizes.length > 0 && <p>Available sizes: {sortedSizes.join(', ')}</p>}
            </div>
          </details>

          <details className="group py-4">
            <summary className="flex items-center justify-between cursor-pointer list-none label-uppercase text-obsidian">
              <span>Care Instructions</span>
              <ChevronDown
                className="w-4 h-4 text-stone transition-transform group-open:rotate-180"
                strokeWidth={1.5}
              />
            </summary>
            <ul className="pt-3.5 text-sm text-stone leading-relaxed space-y-1.5">
              <li>— Machine wash cold with similar colours.</li>
              <li>— Use mild detergent; avoid bleach.</li>
              <li>— Line dry in shade to preserve fabric softness and fit.</li>
            </ul>
          </details>

          <details className="group py-4">
            <summary className="flex items-center justify-between cursor-pointer list-none label-uppercase text-obsidian">
              <span>Delivery &amp; Returns</span>
              <ChevronDown
                className="w-4 h-4 text-stone transition-transform group-open:rotate-180"
                strokeWidth={1.5}
              />
            </summary>
            <div className="pt-3.5 text-sm text-stone leading-relaxed space-y-2">
              <p>Nationwide delivery across Nigeria in 1–3 business days depending on location.</p>
              <p>Free shipping on orders over ₦50,000.</p>
              <p>
                See our{' '}
                <Link
                  to="/returns"
                  className="text-obsidian underline underline-offset-2 hover:text-espresso"
                >
                  Returns &amp; Exchanges
                </Link>{' '}
                policy for eligibility details.
              </p>
            </div>
          </details>
        </div>
      </div>

      {/* Mobile Sticky Add-to-Bag Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white/95 backdrop-blur-md border-t border-obsidian/15 px-5 py-3 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-obsidian truncate">{product.name}</p>
          <p className="text-xs text-stone tabular-nums mt-0.5">
            {product.price}
            {selectedSize ? ` · Size ${selectedSize}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddToBag}
          disabled={adding}
          className={`btn-primary py-3 px-5 whitespace-nowrap flex-shrink-0 ${
            added ? 'bg-espresso border-espresso' : ''
          }`}
        >
          {added ? 'Added' : adding ? 'Adding...' : 'Add to Bag'}
        </button>
      </div>
    </>
  );
}
