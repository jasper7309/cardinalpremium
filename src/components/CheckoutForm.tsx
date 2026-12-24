import { useState, useEffect } from 'react';
import { X, Lock } from 'lucide-react';
import { CheckoutFormData } from '../types/order';
import { formatNaira } from '../utils/product';

interface CheckoutFormProps {
  onSubmit: (data: CheckoutFormData) => void;
  onCancel: () => void;
  initialData?: Partial<CheckoutFormData>;
  loading?: boolean;
  orderSummary?: {
    itemCount: number;
    subtotal: number;
    tax: number;
    total: number;
  };
}

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT',
  'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi',
  'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo',
  'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

export default function CheckoutForm({
  onSubmit,
  onCancel,
  initialData,
  loading,
  orderSummary,
}: CheckoutFormProps) {
  const [formData, setFormData] = useState<CheckoutFormData>({
    fullName: initialData?.fullName || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    alternativePhone: initialData?.alternativePhone || '',
    streetAddress: initialData?.streetAddress || '',
    city: initialData?.city || '',
    state: initialData?.state || '',
    postalCode: initialData?.postalCode || '',
    country: initialData?.country || 'Nigeria',
    specialInstructions: initialData?.specialInstructions || '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof CheckoutFormData, boolean>>>({});

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [loading, onCancel]);

  const validateField = (name: keyof CheckoutFormData, value: string): string => {
    switch (name) {
      case 'fullName':
        if (!value.trim()) return 'Please enter your full name.';
        if (value.trim().length < 2) return 'Please enter at least 2 characters.';
        return '';
      case 'email':
        if (!value.trim()) return 'Please enter your email address.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
          return 'Enter an email address in the format you@example.com.';
        return '';
      case 'phone':
        if (!value.trim()) return 'Please enter your phone number.';
        if (!/^[0-9+\s()-]{10,}$/.test(value.trim())) return 'Please enter a valid phone number.';
        return '';
      case 'streetAddress':
        if (!value.trim()) return 'Please enter your street address.';
        return '';
      case 'city':
        if (!value.trim()) return 'Please enter your city.';
        return '';
      case 'state':
        if (!value.trim()) return 'Please select a state.';
        return '';
      case 'postalCode':
        if (!value.trim()) return 'Please enter your postal code.';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (touched[name as keyof CheckoutFormData]) {
      const error = validateField(name as keyof CheckoutFormData, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name as keyof CheckoutFormData, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Partial<Record<keyof CheckoutFormData, string>> = {};
    const requiredFields: (keyof CheckoutFormData)[] = [
      'fullName',
      'email',
      'phone',
      'streetAddress',
      'city',
      'state',
      'postalCode',
    ];

    requiredFields.forEach((field) => {
      const error = validateField(field, formData[field] as string);
      if (error) newErrors[field] = error;
    });

    setErrors(newErrors);
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      streetAddress: true,
      city: true,
      state: true,
      postalCode: true,
    });

    if (Object.keys(newErrors).length === 0) {
      onSubmit(formData);
    }
  };

  const fieldError = (name: keyof CheckoutFormData) =>
    touched[name] && errors[name] ? errors[name] : '';

  const inputClass = (name: keyof CheckoutFormData) =>
    `w-full bg-white border px-4 py-3 text-base sm:text-sm text-obsidian placeholder:text-stone/60 focus:outline-none transition-colors disabled:opacity-50 disabled:bg-soft ${
      fieldError(name)
        ? 'border-red-700 focus:border-red-700'
        : 'border-obsidian/20 focus:border-obsidian'
    }`;

  return (
    <div
      className="fixed inset-0 bg-obsidian/60 backdrop-blur-[2px] z-[70] flex items-start justify-center sm:items-center p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout details"
    >
      <div className="bg-white w-full max-w-2xl min-h-screen sm:min-h-0 sm:my-8 border-0 sm:border border-obsidian/15 flex flex-col animate-fadeIn">
        <div className="sticky top-0 bg-white border-b border-ivory px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between z-10">
          <div>
            <p className="label-uppercase text-stone mb-1">Checkout</p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-obsidian">
              Delivery Information
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close checkout"
            className="p-2 -mr-2 text-obsidian hover:text-espresso disabled:opacity-40"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex-1 px-5 sm:px-6 py-6 sm:py-8 space-y-8">
          {/* Compact Order Summary */}
          {orderSummary && (
            <div className="bg-soft p-4 sm:p-5 border border-obsidian/10 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-obsidian/80">
                <span>Subtotal ({orderSummary.itemCount} {orderSummary.itemCount === 1 ? 'item' : 'items'})</span>
                <span className="tabular-nums">{formatNaira(orderSummary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-obsidian/80">
                <span>VAT (7.5%)</span>
                <span className="tabular-nums">{formatNaira(orderSummary.tax)}</span>
              </div>
              <div className="pt-2 mt-2 border-t border-obsidian/10 flex justify-between font-medium text-obsidian">
                <span className="uppercase tracking-[0.12em] text-[11px]">Total Due</span>
                <span className="tabular-nums">{formatNaira(orderSummary.total)}</span>
              </div>
            </div>
          )}

          {/* Contact Information */}
          <fieldset className="space-y-4">
            <legend className="label-uppercase text-obsidian pb-2 border-b border-ivory w-full mb-2">
              Contact Information
            </legend>

            <div>
              <label htmlFor="fullName" className="block text-xs font-medium text-obsidian mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                autoComplete="name"
                value={formData.fullName}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={loading}
                required
                aria-invalid={Boolean(fieldError('fullName'))}
                aria-describedby={fieldError('fullName') ? 'fullName-error' : undefined}
                className={inputClass('fullName')}
                placeholder="Your full name"
              />
              {fieldError('fullName') && (
                <p id="fullName-error" role="alert" className="text-xs text-red-800 mt-1.5">
                  {fieldError('fullName')}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-medium text-obsidian mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={loading}
                required
                aria-invalid={Boolean(fieldError('email'))}
                aria-describedby={fieldError('email') ? 'email-error' : undefined}
                className={inputClass('email')}
                placeholder="you@example.com"
              />
              {fieldError('email') && (
                <p id="email-error" role="alert" className="text-xs text-red-800 mt-1.5">
                  {fieldError('email')}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="phone" className="block text-xs font-medium text-obsidian mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  autoComplete="tel"
                  inputMode="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={loading}
                  required
                  aria-invalid={Boolean(fieldError('phone'))}
                  aria-describedby={fieldError('phone') ? 'phone-error' : undefined}
                  className={inputClass('phone')}
                  placeholder="+234 800 000 0000"
                />
                {fieldError('phone') && (
                  <p id="phone-error" role="alert" className="text-xs text-red-800 mt-1.5">
                    {fieldError('phone')}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="alternativePhone" className="block text-xs font-medium text-obsidian mb-1.5">
                  Alternative Phone <span className="text-stone font-normal">(Optional)</span>
                </label>
                <input
                  type="tel"
                  id="alternativePhone"
                  name="alternativePhone"
                  inputMode="tel"
                  value={formData.alternativePhone}
                  onChange={handleChange}
                  disabled={loading}
                  className={inputClass('alternativePhone')}
                  placeholder="Optional"
                />
              </div>
            </div>
          </fieldset>

          {/* Shipping Address */}
          <fieldset className="space-y-4">
            <legend className="label-uppercase text-obsidian pb-2 border-b border-ivory w-full mb-2">
              Shipping Address
            </legend>

            <div>
              <label htmlFor="streetAddress" className="block text-xs font-medium text-obsidian mb-1.5">
                Street Address *
              </label>
              <textarea
                id="streetAddress"
                name="streetAddress"
                autoComplete="street-address"
                rows={2}
                value={formData.streetAddress}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={loading}
                required
                aria-invalid={Boolean(fieldError('streetAddress'))}
                aria-describedby={fieldError('streetAddress') ? 'streetAddress-error' : undefined}
                className={`${inputClass('streetAddress')} resize-none`}
                placeholder="House number, street name, apartment or landmark"
              />
              {fieldError('streetAddress') && (
                <p id="streetAddress-error" role="alert" className="text-xs text-red-800 mt-1.5">
                  {fieldError('streetAddress')}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="city" className="block text-xs font-medium text-obsidian mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  autoComplete="address-level2"
                  value={formData.city}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={loading}
                  required
                  aria-invalid={Boolean(fieldError('city'))}
                  aria-describedby={fieldError('city') ? 'city-error' : undefined}
                  className={inputClass('city')}
                  placeholder="e.g. Lagos"
                />
                {fieldError('city') && (
                  <p id="city-error" role="alert" className="text-xs text-red-800 mt-1.5">
                    {fieldError('city')}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="state" className="block text-xs font-medium text-obsidian mb-1.5">
                  State *
                </label>
                <select
                  id="state"
                  name="state"
                  autoComplete="address-level1"
                  value={formData.state}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={loading}
                  required
                  aria-invalid={Boolean(fieldError('state'))}
                  aria-describedby={fieldError('state') ? 'state-error' : undefined}
                  className={inputClass('state')}
                >
                  <option value="">Select state</option>
                  {NIGERIAN_STATES.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
                {fieldError('state') && (
                  <p id="state-error" role="alert" className="text-xs text-red-800 mt-1.5">
                    {fieldError('state')}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="postalCode" className="block text-xs font-medium text-obsidian mb-1.5">
                  Postal Code *
                </label>
                <input
                  type="text"
                  id="postalCode"
                  name="postalCode"
                  autoComplete="postal-code"
                  value={formData.postalCode}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={loading}
                  required
                  aria-invalid={Boolean(fieldError('postalCode'))}
                  aria-describedby={fieldError('postalCode') ? 'postalCode-error' : undefined}
                  className={inputClass('postalCode')}
                  placeholder="e.g. 100001"
                />
                {fieldError('postalCode') && (
                  <p id="postalCode-error" role="alert" className="text-xs text-red-800 mt-1.5">
                    {fieldError('postalCode')}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="country" className="block text-xs font-medium text-obsidian mb-1.5">
                  Country
                </label>
                <input
                  type="text"
                  id="country"
                  name="country"
                  autoComplete="country-name"
                  value={formData.country}
                  onChange={handleChange}
                  disabled={loading}
                  className={inputClass('country')}
                />
              </div>
            </div>

            <div>
              <label htmlFor="specialInstructions" className="block text-xs font-medium text-obsidian mb-1.5">
                Delivery Notes <span className="text-stone font-normal">(Optional)</span>
              </label>
              <textarea
                id="specialInstructions"
                name="specialInstructions"
                rows={2}
                value={formData.specialInstructions}
                onChange={handleChange}
                disabled={loading}
                className={`${inputClass('specialInstructions')} resize-none`}
                placeholder="Any special delivery instructions"
              />
            </div>
          </fieldset>

          <div className="pt-4 border-t border-ivory flex flex-col-reverse sm:flex-row gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="btn-secondary sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 py-4"
            >
              <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
              {loading ? 'Redirecting to Paystack...' : 'Proceed to Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
