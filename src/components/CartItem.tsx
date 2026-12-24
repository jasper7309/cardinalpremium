import { Link } from 'react-router-dom';
import { Minus, Plus, X } from 'lucide-react';
import { CartItem as CartItemType } from '../types/cart';
import { parsePrice, formatNaira, optimizeCloudinaryUrl } from '../utils/product';

interface CartItemProps {
  item: CartItemType;
  onQuantityChange: (itemId: string, newQuantity: number) => void;
  onRemove: (itemId: string) => void;
  busy?: boolean;
}

export default function CartItem({ item, onQuantityChange, onRemove, busy }: CartItemProps) {
  const unitPrice = parsePrice(item.product_price);
  const lineTotal = unitPrice * item.quantity;
  const thumbUrl = optimizeCloudinaryUrl(item.product_image_url, 400);

  return (
    <article className="flex gap-4 sm:gap-6 py-6 border-b border-ivory">
      <Link
        to={`/product/${item.product_id}`}
        className="w-24 sm:w-28 aspect-[3/4] bg-soft flex-shrink-0 overflow-hidden"
      >
        <img
          src={thumbUrl}
          alt={item.product_name}
          className="w-full h-full object-cover object-top hover:scale-[1.03] transition-transform duration-300"
        />
      </Link>

      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <Link
              to={`/product/${item.product_id}`}
              className="text-sm sm:text-[15px] font-medium text-obsidian hover:text-espresso transition-colors line-clamp-2"
            >
              {item.product_name}
            </Link>
            <p className="text-xs text-stone uppercase tracking-[0.1em]">
              Size: {item.size}
            </p>
            <p className="text-xs text-stone tabular-nums sm:hidden pt-0.5">
              {item.product_price} each
            </p>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            disabled={busy}
            aria-label={`Remove ${item.product_name} from bag`}
            className="p-2 -mr-2 text-stone hover:text-obsidian transition-colors disabled:opacity-40"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex items-end justify-between gap-4 pt-4">
          <div className="inline-flex items-center border border-obsidian/20 bg-white">
            <button
              type="button"
              disabled={busy || item.quantity <= 1}
              onClick={() => onQuantityChange(item.id, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.product_name}`}
              className="w-10 h-10 flex items-center justify-center text-obsidian hover:bg-soft transition-colors disabled:opacity-35"
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
            <span className="w-10 text-center text-xs font-medium tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              disabled={busy}
              onClick={() => onQuantityChange(item.id, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.product_name}`}
              className="w-10 h-10 flex items-center justify-center text-obsidian hover:bg-soft transition-colors disabled:opacity-35"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="text-right">
            <p className="text-sm font-medium text-obsidian tabular-nums">
              {formatNaira(lineTotal)}
            </p>
            {item.quantity > 1 && (
              <p className="hidden sm:block text-[11px] text-stone tabular-nums mt-0.5">
                {item.product_price} each
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
