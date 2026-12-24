import { Link } from 'react-router-dom';
import { Instagram, Facebook } from 'lucide-react';
import { BUSINESS_CONTACT } from '../utils/product';

const SHOP_LINKS = [
  { label: 'Shop All', to: '/shop' },
  { label: 'New Arrivals', to: '/shop?sort=newest' },
  { label: 'Collections', to: '/#collections' },
  { label: 'Lookbook & Gallery', to: '/gallery' },
  { label: 'Journal', to: '/blog' },
];

const COMPANY_LINKS = [
  { label: 'About Cardinal', to: '/#brand-story' },
  { label: 'Contact', to: '/contact' },
  { label: 'FAQs', to: '/faqs' },
  { label: 'Size Guide', to: '/size-guide' },
];

const CARE_LINKS = [
  { label: 'Shipping & Delivery', to: '/shipping' },
  { label: 'Returns & Exchanges', to: '/returns' },
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms & Conditions', to: '/terms' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-obsidian text-ivory">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 lg:pt-24 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 pb-16 border-b border-ivory/15">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-block">
              <span className="font-display text-2xl font-medium tracking-[0.22em] uppercase text-white">
                Cardinal Premiums
              </span>
            </Link>
            <p className="text-sm text-ivory/70 leading-relaxed max-w-sm">
              Men's underwear and everyday essentials grounded in comfort, confidence and understated quality.
            </p>
            <div className="flex items-center gap-5 pt-2">
              <a
                href={BUSINESS_CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Cardinal Premiums on Instagram"
                className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-ivory/70 hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" strokeWidth={1.5} />
                Instagram
              </a>
              <a
                href={BUSINESS_CONTACT.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Cardinal Premiums on Facebook"
                className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-ivory/70 hover:text-white transition-colors"
              >
                <Facebook className="w-4 h-4" strokeWidth={1.5} />
                Facebook
              </a>
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2">
            <h3 className="label-uppercase text-ivory/50 mb-5">Shop</h3>
            <ul className="space-y-3">
              {SHOP_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-sm text-ivory/80 hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Brand & Info */}
          <div className="lg:col-span-3">
            <h3 className="label-uppercase text-ivory/50 mb-5">Customer Care</h3>
            <div className="grid grid-cols-1 gap-3">
              {[...COMPANY_LINKS, ...CARE_LINKS].map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="text-sm text-ivory/80 hover:text-white transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="label-uppercase text-ivory/50 mb-5">Contact</h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li>
                <a
                  href={`mailto:${BUSINESS_CONTACT.email}`}
                  className="hover:text-white transition-colors"
                >
                  {BUSINESS_CONTACT.email}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${BUSINESS_CONTACT.whatsappPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {BUSINESS_CONTACT.whatsappDisplay} (WhatsApp)
                </a>
              </li>
              <li>
                <a
                  href={`tel:${BUSINESS_CONTACT.callPhone}`}
                  className="hover:text-white transition-colors"
                >
                  {BUSINESS_CONTACT.callDisplay} (Calls)
                </a>
              </li>
              <li className="pt-2 text-ivory/65 leading-relaxed">
                <p>{BUSINESS_CONTACT.mainBranch}</p>
                <p className="mt-1">{BUSINESS_CONTACT.subBranch}</p>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-ivory/55">
          <p>© {currentYear} Cardinal Premiums. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy" className="hover:text-ivory transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-ivory transition-colors">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
