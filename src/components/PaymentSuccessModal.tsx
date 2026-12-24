import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Copy, MessageCircle, X } from 'lucide-react';
import { OrderWithItems } from '../types/order';
import { getWhatsAppOrderLink } from '../utils/product';

interface PaymentSuccessModalProps {
  order: OrderWithItems;
  onClose: () => void;
}

export default function PaymentSuccessModal({ order, onClose }: PaymentSuccessModalProps) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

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

  return (
    <div
      className="fixed inset-0 bg-obsidian/60 backdrop-blur-[2px] flex items-center justify-center z-[70] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Payment confirmation"
    >
      <div className="bg-white border border-obsidian/15 max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-fadeIn">
        <div className="sticky top-0 bg-white border-b border-ivory px-6 py-4 flex justify-between items-center">
          <span className="label-uppercase text-stone">Order Confirmed</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 -mr-2 text-obsidian hover:text-espresso"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 sm:p-10 space-y-8">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-obsidian text-ivory flex items-center justify-center">
              <Check className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <h3 className="font-display text-3xl sm:text-4xl font-medium text-obsidian">
              Thank You for Your Order
            </h3>
            <p className="text-sm text-stone max-w-md mx-auto">
              Your payment has been verified. Our team will reach out shortly via WhatsApp or email to confirm delivery details.
            </p>
          </div>

          <div className="bg-soft p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-obsidian/10">
            <div>
              <p className="label-uppercase text-stone mb-1">Order Number</p>
              <p className="text-xl sm:text-2xl font-medium text-obsidian tracking-wide tabular-nums">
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
              Share Order ID on WhatsApp
            </a>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/profile');
                }}
                className="btn-secondary w-full"
              >
                View Order Details
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/shop');
                }}
                className="btn-secondary w-full"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
