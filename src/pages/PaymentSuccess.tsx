import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { getOrderById } from '../services/orders';
import { Order } from '../types/order';
import { getWhatsAppOrderLink } from '../utils/product';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      const orderId = searchParams.get('order_id');
      if (!orderId) {
        setError('No order ID was provided.');
        setLoading(false);
        return;
      }

      try {
        const orderData = await getOrderById(orderId);
        if (orderData) {
          setOrder(orderData);
        } else {
          setError('Order not found.');
        }
      } catch (err) {
        console.error('Error fetching order:', err);
        setError('Failed to load order details.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [searchParams]);

  const handleCopyOrderId = async () => {
    if (!order?.order_number) return;
    try {
      await navigator.clipboard.writeText(order.order_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white pt-32 pb-20 px-5">
        <div className="max-w-xl mx-auto space-y-4">
          <div className="h-10 w-2/3 mx-auto bg-soft animate-pulse" />
          <div className="h-40 w-full bg-soft animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-white pt-32 pb-24 px-5">
        <div className="max-w-lg mx-auto text-center space-y-5">
          <p className="label-uppercase text-stone">Order Lookup</p>
          <h1 className="font-display text-4xl font-medium text-obsidian">Order Not Found</h1>
          <p className="text-sm text-stone">{error || 'Unable to load order details.'}</p>
          <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
            <Link to="/shop" className="btn-primary">Continue Shopping</Link>
            <Link to="/profile" className="btn-secondary">View Orders</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-soft pt-28 sm:pt-32 pb-24 px-5">
      <div className="max-w-2xl mx-auto bg-white border border-obsidian/10 p-8 sm:p-12 space-y-8">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-obsidian text-ivory flex items-center justify-center">
            <Check className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <p className="label-uppercase text-stone pt-2">Payment Verified</p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-obsidian">
            Thank You for Your Order
          </h1>
          <p className="text-sm text-stone max-w-md mx-auto leading-relaxed">
            Our team will contact you via WhatsApp or email to coordinate delivery. Share your order number below for the fastest follow-up.
          </p>
        </div>

        <div className="bg-soft p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-obsidian/10">
          <div>
            <p className="label-uppercase text-stone mb-1">Order Number</p>
            <p className="text-2xl font-medium text-obsidian tracking-wide tabular-nums">
              {order.order_number}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyOrderId}
            className="btn-secondary py-2.5 px-5 self-start sm:self-auto"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                Copy ID
              </>
            )}
          </button>
        </div>

        <div className="space-y-3">
          <a
            href={getWhatsAppOrderLink(order.order_number)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary w-full py-4"
          >
            <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
            Message Order ID on WhatsApp
          </a>

          <div className="grid sm:grid-cols-2 gap-3">
            <Link to="/profile" className="btn-secondary w-full">View Order History</Link>
            <Link to="/shop" className="btn-secondary w-full">Continue Shopping</Link>
          </div>
        </div>

        <div className="pt-6 border-t border-ivory space-y-2 text-xs text-stone">
          <p className="label-uppercase text-obsidian mb-3">What Happens Next</p>
          <p>— You will receive order confirmation updates via email.</p>
          <p>— Our team confirms delivery timing directly with you.</p>
          <p>— Track your order status anytime inside your account.</p>
        </div>
      </div>

      <p className="text-center text-xs text-stone mt-8">
        Need assistance?{' '}
        <Link to="/contact" className="text-obsidian underline underline-offset-4 hover:text-espresso">
          Contact Cardinal Premiums
        </Link>
      </p>
    </div>
  );
}
