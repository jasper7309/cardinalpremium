import { X, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types/product';
import { useCart } from '../contexts/CartContext';
import { getProductDisplayImages, sortSizes } from '../utils/product';
import SizeSelector from './SizeSelector';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  const sortedSizes = sortSizes(product.sizes);
  const display = getProductDisplayImages(product, 800);
  const [selectedSize, setSelectedSize] = useState(sortedSizes[0] || '');
  const [adding, setAdding] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-obsidian/60 backdrop-blur-[2px] z-[65] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="bg-white max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-obsidian/15 animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-ivory px-6 py-4 flex justify-between items-center z-10">
          <span className="label-uppercase text-stone">Quick View</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="p-2 -mr-2 text-obsidian hover:text-espresso transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 sm:p-8 grid md:grid-cols-2 gap-8 items-start">
          <div className="aspect-[3/4] bg-soft overflow-hidden">
            <img
              src={display.leadUrl}
              alt={product.name}
              className={`w-full h-full ${
                display.leadIsOnModel
                  ? 'object-cover object-top'
                  : 'object-contain bg-white p-6'
              }`}
            />
          </div>

          <div className="space-y-6">
            <div>
              <p className="label-uppercase text-stone mb-2">{product.category}</p>
              <h2 className="font-display text-3xl font-medium text-obsidian">{product.name}</h2>
              <p className="text-xl text-obsidian mt-2 tabular-nums">{product.price}</p>
            </div>

            {product.fabric && (
              <p className="text-sm text-stone">{product.fabric}</p>
            )}

            {product.sizes.length > 0 && (
              <SizeSelector
                sizes={product.sizes}
                selectedSize={selectedSize}
                onSelect={setSelectedSize}
              />
            )}

            <button
              type="button"
              onClick={async () => {
                setAdding(true);
                await addToCart({
                  product_id: product.id,
                  product_name: product.name,
                  product_price: product.price,
                  product_image_url: product.secondary_image_url || product.image_url,
                  size: selectedSize || 'Standard',
                  quantity: 1,
                });
                setAdding(false);
              }}
              disabled={adding}
              className="btn-primary w-full"
            >
              {adding ? 'Adding to Bag...' : 'Add to Bag'}
            </button>

            <Link
              to={`/product/${product.id}`}
              onClick={onClose}
              className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian border-b border-obsidian pb-1 hover:text-espresso hover:border-espresso transition-colors"
            >
              View Full Product Details
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
