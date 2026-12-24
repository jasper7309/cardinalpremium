import { Link } from 'react-router-dom';
import { BUSINESS_CONTACT } from '../utils/product';

export type InfoPageType = 'faqs' | 'shipping' | 'returns' | 'size-guide' | 'privacy' | 'terms';

interface InfoSection {
  heading: string;
  body: string[];
}

const CONTENT: Record<InfoPageType, { eyebrow: string; title: string; intro: string; sections: InfoSection[] }> = {
  faqs: {
    eyebrow: 'Customer Care',
    title: 'Frequently Asked Questions',
    intro: 'Answers to common questions about ordering, sizing, delivery, and wholesale enquiries.',
    sections: [
      {
        heading: 'Do you deliver nationwide?',
        body: ['Yes. Cardinal Premiums delivers across Nigeria.'],
      },
      {
        heading: 'How long does delivery take?',
        body: ['Orders are typically delivered within 1–3 business days depending on your location. Our team confirms timing via WhatsApp or email once payment is verified.'],
      },
      {
        heading: 'Do you offer wholesale or bulk pricing?',
        body: [`Yes. Reach out through our Contact page or message us on WhatsApp (${BUSINESS_CONTACT.whatsappDisplay}) for distributor and bulk order details.`],
      },
      {
        heading: 'How are payments processed?',
        body: ['Online payments are processed and verified securely through Paystack.'],
      },
    ],
  },
  shipping: {
    eyebrow: 'Customer Care',
    title: 'Shipping & Delivery',
    intro: 'Straightforward nationwide delivery across Nigeria.',
    sections: [
      {
        heading: 'Delivery Timeframe',
        body: ['Orders typically arrive within 1–3 business days depending on destination.'],
      },
      {
        heading: 'Shipping Threshold',
        body: ['Orders over ₦50,000 qualify for free shipping. For orders below this threshold, delivery arrangements and applicable fees are confirmed with you directly by our team.'],
      },
      {
        heading: 'Order Confirmation',
        body: ['After payment is verified, our team contacts you via WhatsApp or email using the details provided at checkout to coordinate dispatch.'],
      },
    ],
  },
  returns: {
    eyebrow: 'Customer Care',
    title: 'Returns & Exchanges',
    intro: 'Guidance on returning or exchanging an order with Cardinal Premiums.',
    sections: [
      {
        heading: 'Return Window',
        body: ['Eligible orders may be raised for return or exchange within 30 days. For hygiene reasons, underwear items must be unworn, unwashed, and in original packaging.'],
      },
      {
        heading: 'How to Request Assistance',
        body: [`Please contact us at ${BUSINESS_CONTACT.email} or on WhatsApp at ${BUSINESS_CONTACT.whatsappDisplay} with your order number and the reason for your request.`],
      },
    ],
  },
  'size-guide': {
    eyebrow: 'Fit Reference',
    title: 'Size Guide',
    intro: 'General waist and hip guidance for selecting your everyday fit. If between sizes or preferring a relaxed feel, consider sizing up.',
    sections: [
      {
        heading: 'Size S',
        body: ['Waist: 28–30 in · Hip: 35–37 in'],
      },
      {
        heading: 'Size M',
        body: ['Waist: 31–33 in · Hip: 38–40 in'],
      },
      {
        heading: 'Size L',
        body: ['Waist: 34–36 in · Hip: 41–43 in'],
      },
      {
        heading: 'Size XL',
        body: ['Waist: 37–39 in · Hip: 44–46 in'],
      },
      {
        heading: 'Size XXL',
        body: ['Waist: 40–42 in · Hip: 47–49 in'],
      },
    ],
  },
  privacy: {
    eyebrow: 'Legal',
    title: 'Privacy Policy',
    intro: 'How Cardinal Premiums handles customer information provided through this website.',
    sections: [
      {
        heading: 'Information We Collect',
        body: ['When you create an account, place an order, or submit a contact inquiry, we collect the contact and delivery details you provide (such as your name, email address, phone number, and shipping address).'],
      },
      {
        heading: 'How Information Is Used',
        body: ['Your information is used strictly to manage your account, process and verify orders via Paystack, coordinate delivery, and respond to customer inquiries.'],
      },
      {
        heading: 'Questions About Your Data',
        body: [`For questions regarding your personal information, email ${BUSINESS_CONTACT.email}.`],
      },
    ],
  },
  terms: {
    eyebrow: 'Legal',
    title: 'Terms & Conditions',
    intro: 'Basic terms governing orders and use of the Cardinal Premiums online store.',
    sections: [
      {
        heading: 'Orders & Verification',
        body: ['All online orders are confirmed only after payment verification through Paystack is complete.'],
      },
      {
        heading: 'Pricing & Availability',
        body: ['Prices are displayed in Nigerian Naira (₦). Product availability is maintained directly in our catalogue and may change without prior notice.'],
      },
      {
        heading: 'Contact',
        body: [`For inquiries regarding these terms, contact us at ${BUSINESS_CONTACT.email} or visit our Lagos branches.`],
      },
    ],
  },
};

export default function InfoPage({ type }: { type: InfoPageType }) {
  const data = CONTENT[type];

  return (
    <div className="min-h-screen bg-white pt-24 sm:pt-28 pb-20 lg:pb-28">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <header className="py-10 sm:py-14 border-b border-ivory">
          <p className="label-uppercase text-stone mb-3">{data.eyebrow}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-obsidian leading-[1.08]">
            {data.title}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-stone leading-relaxed">
            {data.intro}
          </p>
        </header>

        <div className="divide-y divide-ivory">
          {data.sections.map((section) => (
            <section key={section.heading} className="py-8 space-y-2.5">
              <h2 className="text-sm font-medium uppercase tracking-[0.12em] text-obsidian">
                {section.heading}
              </h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="text-sm sm:text-[15px] text-obsidian/80 leading-[1.75]">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <div className="pt-10 mt-6 border-t border-ivory flex flex-wrap gap-4">
          <Link to="/shop" className="btn-primary">
            Shop Essentials
          </Link>
          <Link to="/contact" className="btn-secondary">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
