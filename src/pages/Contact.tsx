import { useState } from 'react';
import { Check, AlertCircle } from 'lucide-react';
import WhatsAppButton from '../components/WhatsAppButton';
import { submitContactForm, type ContactFormData } from '../services/contact';
import { BUSINESS_CONTACT } from '../utils/product';

const FAQS = [
  {
    question: 'Do you deliver nationwide?',
    answer: 'Yes, we ship anywhere in Nigeria.',
  },
  {
    question: 'Do you offer bulk or wholesale pricing?',
    answer: 'Yes, contact us directly for distributor and wholesale rates.',
  },
  {
    question: 'How long does delivery take?',
    answer: '1–3 business days depending on your location.',
  },
];

export default function Contact() {
  const [formData, setFormData] = useState<ContactFormData>({
    full_name: '',
    email: '',
    phone: '',
    inquiry_type: 'product_inquiry',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');

    const result = await submitContactForm(formData);

    if (result.success) {
      setSubmitStatus('success');
      setFormData({
        full_name: '',
        email: '',
        phone: '',
        inquiry_type: 'product_inquiry',
        message: '',
      });
    } else {
      setSubmitStatus('error');
      setErrorMessage(result.error || 'Failed to submit form. Please try again.');
    }

    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-white pt-24 sm:pt-28 pb-20 lg:pb-28">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <header className="py-10 sm:py-14 border-b border-ivory mb-14 lg:mb-16">
          <p className="label-uppercase text-stone mb-3">Client Care</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-medium text-obsidian leading-[1.05]">
              Contact Us
            </h1>
            <p className="text-sm text-stone max-w-md leading-relaxed">
              Questions regarding sizing, delivery, orders, or wholesale inquiries. We typically respond within 24 hours.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-start">
          {/* Form */}
          <div className="lg:col-span-7">
            <h2 className="label-uppercase text-obsidian pb-3 border-b border-ivory mb-8">
              Send a Message
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="full_name" className="block text-xs font-medium text-obsidian mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="full_name"
                    name="full_name"
                    autoComplete="name"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                    className="input-editorial"
                    placeholder="Your full name"
                  />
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
                    required
                    className="input-editorial"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="phone" className="block text-xs font-medium text-obsidian mb-1.5">
                    Phone Number <span className="text-stone font-normal">(Optional)</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    className="input-editorial"
                    placeholder="+234 800 000 0000"
                  />
                </div>

                <div>
                  <label htmlFor="inquiry_type" className="block text-xs font-medium text-obsidian mb-1.5">
                    Inquiry Type *
                  </label>
                  <select
                    id="inquiry_type"
                    name="inquiry_type"
                    value={formData.inquiry_type}
                    onChange={handleChange}
                    required
                    className="input-editorial bg-white"
                  >
                    <option value="product_inquiry">Product Inquiry</option>
                    <option value="order_issue">Order Issue</option>
                    <option value="wholesale">Wholesale / Bulk Order</option>
                    <option value="return_exchange">Return / Exchange</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-medium text-obsidian mb-1.5">
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="input-editorial resize-none"
                  placeholder="How can we assist you?"
                />
              </div>

              {submitStatus === 'success' && (
                <div role="status" className="flex items-start gap-2.5 p-4 bg-soft border border-espresso/40 text-obsidian">
                  <Check className="w-4 h-4 text-espresso flex-shrink-0 mt-0.5" strokeWidth={1.75} />
                  <p className="text-sm">
                    Thank you. Your message has been sent and our team will respond within 24 hours.
                  </p>
                </div>
              )}

              {submitStatus === 'error' && (
                <div role="alert" className="flex items-start gap-2.5 p-4 bg-red-50/70 border border-red-300 text-red-900">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                  <p className="text-sm">{errorMessage}</p>
                </div>
              )}

              <button type="submit" disabled={isSubmitting} className="btn-primary py-4 px-10">
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Direct Details & FAQs */}
          <aside className="lg:col-span-5 space-y-10">
            <div className="bg-soft p-6 sm:p-8 space-y-6">
              <h2 className="label-uppercase text-obsidian border-b border-obsidian/10 pb-3">
                Direct Contact
              </h2>

              <dl className="space-y-5 text-sm">
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-stone mb-1">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${BUSINESS_CONTACT.email}`}
                      className="text-obsidian hover:text-espresso transition-colors"
                    >
                      {BUSINESS_CONTACT.email}
                    </a>
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-stone mb-1">WhatsApp &amp; Phone</dt>
                  <dd className="space-y-1">
                    <a
                      href={`https://wa.me/${BUSINESS_CONTACT.whatsappPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-obsidian hover:text-espresso transition-colors"
                    >
                      {BUSINESS_CONTACT.whatsappDisplay} (WhatsApp)
                    </a>
                    <a
                      href={`tel:${BUSINESS_CONTACT.callPhone}`}
                      className="block text-obsidian hover:text-espresso transition-colors"
                    >
                      {BUSINESS_CONTACT.callDisplay} (Direct Calls)
                    </a>
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-stone mb-1">Lagos Locations</dt>
                  <dd className="text-obsidian/85 leading-relaxed space-y-2">
                    <p>
                      <span className="font-medium text-obsidian">Main Branch:</span> {BUSINESS_CONTACT.mainBranch}
                    </p>
                    <p>
                      <span className="font-medium text-obsidian">Sub Branch:</span> {BUSINESS_CONTACT.subBranch}
                    </p>
                  </dd>
                </div>
              </dl>

              <div className="pt-2">
                <WhatsAppButton variant="inline" className="w-full" />
              </div>
            </div>

            <div>
              <h2 className="label-uppercase text-obsidian pb-3 border-b border-ivory mb-4">
                Quick Answers
              </h2>
              <div className="divide-y divide-ivory">
                {FAQS.map((faq) => (
                  <div key={faq.question} className="py-4">
                    <h3 className="text-sm font-medium text-obsidian mb-1">{faq.question}</h3>
                    <p className="text-sm text-stone leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <WhatsAppButton variant="floating" />
    </div>
  );
}
