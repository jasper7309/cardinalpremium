import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShoppingBag, CheckCircle, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from '../components/AuthModal';
import CheckoutForm from '../components/CheckoutForm';
import PaymentSuccessModal from '../components/PaymentSuccessModal';
import CartItem from '../components/CartItem';
import CheckoutSummary from '../components/CheckoutSummary';
import { createOrder, getUserProfile, getOrderById } from '../services/orders';
import { initializePayment, verifyPayment } from '../services/paystack';
import { clearCart } from '../services/cart';
import { parsePrice } from '../utils/product';
import { CheckoutFormData, OrderWithItems } from '../types/order';

export default function Cart() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, itemCount, loading, updateQuantity, removeItem, refreshCart } = useCart();
  const { user } = useAuth();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [checkoutFormData, setCheckoutFormData] = useState<CheckoutFormData | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [paymentMessage, setPaymentMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successOrder, setSuccessOrder] = useState<OrderWithItems | null>(null);

  useEffect(() => {
    const handlePaymentReturn = async () => {
      const paymentStatus = searchParams.get('payment');
      const reference = searchParams.get('reference');
      const orderId = searchParams.get('order_id');

      if (paymentStatus === 'success' && reference && orderId) {
        setCheckoutLoading(true);
        setPaymentMessage(null);

        try {
          // Server-side edge function verifies with Paystack and updates order status via service role
          const verified = await verifyPayment(reference);

          if (verified) {
            await clearCart();
            await refreshCart();

            const orderData = await getOrderById(orderId);
            if (orderData) {
              setSuccessOrder(orderData);
              setShowSuccessModal(true);
            } else {
              setPaymentMessage({
                type: 'success',
                text: 'Payment verified successfully. You can view your order in your account.',
              });
            }
          } else {
            setPaymentMessage({
              type: 'error',
              text: 'Payment verification could not be confirmed. If you were charged, please contact support with your reference.',
            });
          }
        } catch (error) {
          console.error('Payment verification error:', error);
          setPaymentMessage({
            type: 'error',
            text: 'Error verifying payment. Please contact support with your reference.',
          });
        } finally {
          const next = new URLSearchParams(searchParams);
          next.delete('payment');
          next.delete('reference');
          next.delete('order_id');
          setSearchParams(next, { replace: true });
          setCheckoutLoading(false);
        }
      }
    };

    if (user) {
      handlePaymentReturn();
    }
  }, [searchParams, user, refreshCart, setSearchParams]);

  const handleQuantityChange = async (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) return;
    setBusyItemId(itemId);
    await updateQuantity(itemId, newQuantity);
    setBusyItemId(null);
  };

  const handleRemoveItem = async (itemId: string) => {
    setBusyItemId(itemId);
    await removeItem(itemId);
    setBusyItemId(null);
  };

  const handleOpenCheckout = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const profile = await getUserProfile(user.id);
    const initialFormData: Partial<CheckoutFormData> = {
      fullName: profile?.full_name || '',
      email: user.email || '',
      phone: profile?.phone || '',
      streetAddress: profile?.shipping_address || '',
      country: 'Nigeria',
    };

    setCheckoutFormData(initialFormData as CheckoutFormData);
    setShowCheckoutForm(true);
  };

  const subtotal = items.reduce((sum, item) => sum + parsePrice(item.product_price) * item.quantity, 0);
  const tax = subtotal * 0.075;
  const total = subtotal + tax;

  const handleCheckoutFormSubmit = async (formData: CheckoutFormData) => {
    if (!user) return;

    setCheckoutLoading(true);
    setPaymentMessage(null);

    try {
      const orderItems = items.map((item) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        product_price: item.product_price,
        product_image_url: item.product_image_url,
        size: item.size,
        quantity: item.quantity,
      }));

      const fullAddress = `${formData.streetAddress}, ${formData.city}, ${formData.state} ${formData.postalCode}, ${formData.country}`;

      const order = await createOrder({
        user_id: user.id,
        subtotal,
        tax,
        total,
        shipping_address: fullAddress,
        customer_full_name: formData.fullName,
        customer_email: formData.email,
        customer_phone: formData.phone,
        customer_alternative_phone: formData.alternativePhone || '',
        shipping_street_address: formData.streetAddress,
        shipping_city: formData.city,
        shipping_state: formData.state,
        shipping_postal_code: formData.postalCode,
        shipping_country: formData.country,
        special_instructions: formData.specialInstructions || '',
        items: orderItems,
      });

      if (!order) {
        throw new Error('Failed to create order. Please try again.');
      }

      const paymentData = await initializePayment({
        email: formData.email,
        amount: total,
        orderId: order.id,
        metadata: {
          order_number: order.order_number,
          user_id: user.id,
          customer_name: formData.fullName,
          customer_phone: formData.phone,
        },
      });

      window.location.href = paymentData.data.authorization_url;
    } catch (error) {
      console.error('Checkout error:', error);
      setPaymentMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to initiate payment. Please try again.',
      });
      setCheckoutLoading(false);
      setShowCheckoutForm(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pt-24 sm:pt-28 pb-20 lg:pb-28">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <header className="py-10 sm:py-12 border-b border-ivory flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="label-uppercase text-stone mb-2">Your Selection</p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-obsidian">
              Shopping Bag
            </h1>
          </div>
          {!loading && items.length > 0 && (
            <p className="label-uppercase text-stone tabular-nums">
              {itemCount} {itemCount === 1 ? 'Item' : 'Items'}
            </p>
          )}
        </header>

        {paymentMessage && (
          <div
            role="status"
            className={`mt-8 p-4 border flex items-start gap-3 ${
              paymentMessage.type === 'success'
                ? 'bg-soft border-espresso/40 text-obsidian'
                : 'bg-red-50/70 border-red-300 text-red-900'
            }`}
          >
            {paymentMessage.type === 'success' ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0 text-espresso mt-0.5" strokeWidth={1.5} />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-700 mt-0.5" strokeWidth={1.5} />
            )}
            <p className="text-sm">{paymentMessage.text}</p>
          </div>
        )}

        {checkoutLoading && !showCheckoutForm && (
          <div className="mt-8 p-4 bg-soft border border-obsidian/15 flex items-center gap-3 text-obsidian">
            <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
            <p className="text-sm">Verifying your payment securely...</p>
          </div>
        )}

        {loading ? (
          <div className="py-20 grid lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 space-y-6">
              {[0, 1].map((i) => (
                <div key={i} className="h-36 bg-soft animate-pulse" />
              ))}
            </div>
            <div className="lg:col-span-4 h-80 bg-soft animate-pulse" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-24 text-center max-w-md mx-auto space-y-5">
            <ShoppingBag className="w-10 h-10 text-stone/60 mx-auto" strokeWidth={1.25} />
            <h2 className="font-display text-3xl font-medium text-obsidian">
              Your bag is empty.
            </h2>
            <p className="text-sm text-stone leading-relaxed">
              Explore our everyday essentials to find your next foundation layer.
            </p>
            <div className="pt-3">
              <Link to="/shop" className="btn-primary">
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-7 xl:col-span-8">
              <div className="border-t border-ivory">
                {items.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    busy={busyItemId === item.id}
                    onQuantityChange={handleQuantityChange}
                    onRemove={handleRemoveItem}
                  />
                ))}
              </div>

              <div className="pt-8">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian border-b border-obsidian pb-1 hover:text-espresso hover:border-espresso transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Continue Shopping
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 xl:col-span-4">
              <CheckoutSummary
                subtotal={subtotal}
                tax={tax}
                total={total}
                itemCount={itemCount}
                loading={checkoutLoading}
                onCheckout={handleOpenCheckout}
                isSignedIn={Boolean(user)}
              />
            </div>
          </div>
        )}
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => setShowAuthModal(false)}
        initialMode="login"
      />

      {showCheckoutForm && checkoutFormData && (
        <CheckoutForm
          onSubmit={handleCheckoutFormSubmit}
          onCancel={() => setShowCheckoutForm(false)}
          initialData={checkoutFormData}
          loading={checkoutLoading}
          orderSummary={{ itemCount, subtotal, tax, total }}
        />
      )}

      {showSuccessModal && successOrder && (
        <PaymentSuccessModal
          order={successOrder}
          onClose={() => setShowSuccessModal(false)}
        />
      )}
    </div>
  );
}
