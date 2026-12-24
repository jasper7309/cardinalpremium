import { MessageCircle } from 'lucide-react';
import { BUSINESS_CONTACT } from '../utils/product';

interface WhatsAppButtonProps {
  phoneNumber?: string;
  message?: string;
  className?: string;
  variant?: 'floating' | 'inline';
}

export default function WhatsAppButton({
  phoneNumber = BUSINESS_CONTACT.whatsappPhone,
  message = "Hello, I'd like to make an enquiry about your essentials.",
  className = '',
  variant = 'inline',
}: WhatsAppButtonProps) {
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  if (variant === 'floating') {
    return (
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`fixed bottom-6 right-6 z-40 bg-obsidian text-ivory border border-ivory/15 px-4 py-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] hover:bg-espresso transition-colors shadow-sm ${className}`}
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    );
  }

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn-primary ${className}`}
    >
      <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
      Message on WhatsApp
    </a>
  );
}
