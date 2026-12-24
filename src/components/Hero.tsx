import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Hero() {
  const scrollToStory = () => {
    document.getElementById('brand-story')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-[82svh] sm:min-h-[88svh] lg:min-h-[94svh] w-full bg-obsidian overflow-hidden flex items-end lg:items-center">
      {/* Campaign Hero Photograph — LCP candidate */}
      <img
        src="/images/hero-campaign.jpg"
        alt="Cardinal Premiums editorial campaign showcasing minimalist dark cotton men's essentials"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover object-[68%_14%] sm:object-[66%_16%] lg:object-center"
      />

      {/* Subtle directional scrim strictly for text legibility */}
      <div
        className="absolute inset-0 bg-obsidian/40 lg:bg-obsidian/0 lg:bg-gradient-to-r lg:from-obsidian/85 lg:via-obsidian/45 lg:to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/25 to-obsidian/35 lg:hidden"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-12 sm:pb-16 lg:py-32">
        <div className="max-w-xl lg:max-w-2xl">
          <p className="label-uppercase text-ivory/80 mb-4 sm:mb-5 animate-fadeIn">
            Cardinal Premiums
          </p>

          <h1 className="font-display text-[36px] sm:text-5xl md:text-6xl lg:text-[68px] font-medium text-white leading-[1.04] tracking-[-0.015em] uppercase animate-fadeIn">
            The Foundation of Every Good Outfit.
          </h1>

          <p className="mt-5 sm:mt-6 text-sm sm:text-base text-ivory/85 font-light leading-relaxed max-w-md animate-fadeIn-delay-1">
            Premium essentials designed around comfort, confidence and the everyday.
          </p>

          <div className="mt-7 sm:mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 animate-fadeIn-delay-2">
            <Link to="/shop" className="btn-ivory">
              Shop the Collection
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
            <button
              type="button"
              onClick={scrollToStory}
              className="btn-outline-light"
            >
              Discover Cardinal
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
