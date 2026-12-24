import { Loader2, Lock } from 'lucide-react';
import { formatNaira } from '../utils/product';

interface CheckoutSummaryProps {
  subtotal: number;
  tax: number;
  total: number;
  itemCount: number;
  loading?: boolean;
  onCheckout: () => void;
  isSignedIn: boolean;
}

export default function CheckoutSummary({
  subtotal,
  tax,
  total,
  itemCount,
  loading = false,
  onCheckout,
  isSignedIn,
}: CheckoutSummaryProps) {
  const freeShippingThreshold = 50000;
  const qualifiesForFreeShipping = subtotal >= freeShippingThreshold;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <aside className="bg-soft p-6 sm:p-8 lg:sticky lg:top-28">
      <h2 className="label-uppercase text-obsidian pb-4 border-b border-obsidian/15 mb-6">
        Order Summary
      </h2>

      <dl className="space-y-3.5 text-sm">
        <div className="flex justify-between text-obsidian/80">
          <dt>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</dt>
          <dd className="tabular-nums">{formatNaira(subtotal)}</dd>
        </div>

        <div className="flex justify-between text-obsidian/80">
          <dt>Delivery</dt>
          <dd className="text-stone">
            {qualifiesForFreeShipping ? 'Free' : 'Calculated upon confirmation'}
          </dd>
        </div>

        <div className="flex justify-between text-obsidian/80">
          <dt>VAT (7.5%)</dt>
          <dd className="tabular-nums">{formatNaira(tax)}</dd>
        </div>

        <div className="pt-4 mt-4 border-t border-obsidian/15 flex justify-between items-baseline">
          <dt className="text-xs font-medium uppercase tracking-[0.14em] text-obsidian">Total</dt>
          <dd className="text-lg font-medium text-obsidian tabular-nums">{formatNaira(total)}</dd>
        </div>
      </dl>

      {!qualifiesForFreeShipping && (
        <p className="mt-5 text-xs text-stone leading-relaxed border-l border-espresso pl-3">
          Add {formatNaira(remaining)} more to qualify for free shipping.
        </p>
      )}

      <button
        type="button"
        onClick={onCheckout}
        disabled={loading}
        className="mt-7 w-full btn-primary py-4"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Processing...
          </>
        ) : isSignedIn ? (
          'Proceed to Checkout'
        ) : (
          'Sign In to Checkout'
        )}
      </button>

      {!isSignedIn && (
        <p className="mt-3 text-[11px] text-stone leading-relaxed text-center">
          An account is required to securely store and track your order.
        </p>
      )}

      <div className="mt-6 pt-5 border-t border-obsidian/10 space-y-2.5 text-xs text-stone">
        <p className="flex items-center gap-2 text-obsidian/80">
          <Lock className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.5} />
          Secure payment powered by Paystack
        </p>
        <p>— Nationwide delivery across Nigeria (1–3 business days).</p>
        <p>— Free shipping on orders over ₦50,000.</p>
        <p>— 30-day return policy on eligible items.</p>
      </div>
    </aside>
  );
}
