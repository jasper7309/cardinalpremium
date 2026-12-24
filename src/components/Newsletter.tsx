import { useState, FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorText, setErrorText] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorText('Please enter a valid email address.');
      return;
    }

    setStatus('success');
    setErrorText('');
    setEmail('');
  };

  return (
    <section className="py-20 sm:py-24 lg:py-28 bg-ivory border-t border-obsidian/10">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="max-w-xl mx-auto text-center">
          <p className="label-uppercase text-stone mb-3">Newsletter</p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-obsidian uppercase tracking-[0.04em]">
            Stay in the Know.
          </h2>
          <p className="mt-4 text-sm sm:text-[15px] text-obsidian/75 leading-relaxed">
            Discover new collections, exclusive releases and updates from Cardinal Premiums.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-end gap-4 max-w-md mx-auto"
          >
            <div className="flex-1 text-left">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="Email address"
                autoComplete="email"
                required
                aria-invalid={status === 'error'}
                aria-describedby={status === 'error' ? 'newsletter-error' : undefined}
                className="w-full bg-transparent border-b border-obsidian/40 py-3 text-sm text-obsidian placeholder:text-stone focus:border-obsidian focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              className="btn-primary whitespace-nowrap py-3"
            >
              Subscribe
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </form>

          {status === 'success' && (
            <p
              role="status"
              className="mt-5 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-espresso"
            >
              <Check className="w-4 h-4" strokeWidth={1.75} />
              Thank you for subscribing to Cardinal Premiums.
            </p>
          )}

          {status === 'error' && (
            <p
              id="newsletter-error"
              role="alert"
              className="mt-4 text-xs text-red-800"
            >
              {errorText}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
