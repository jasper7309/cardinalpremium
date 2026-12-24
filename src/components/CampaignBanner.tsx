import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CampaignBanner() {
  return (
    <section className="relative w-full min-h-[480px] sm:min-h-[560px] lg:min-h-[640px] flex items-center bg-obsidian overflow-hidden">
      <img
        src="/images/campaign-banner.jpg"
        alt="Cardinal Premiums campaign silhouette bathed in soft directional light"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover object-[70%_center] sm:object-center"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-obsidian/80 via-obsidian/45 to-obsidian/15"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20">
        <div className="max-w-lg">
          <p className="label-uppercase text-ivory/80 mb-4">Seasonal Study</p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-white leading-[1.06] uppercase">
            Everyday Comfort. Elevated.
          </h2>
          <p className="mt-5 text-sm sm:text-base text-ivory/85 font-light leading-relaxed max-w-sm">
            Quiet silhouettes designed to move cleanly through every hour of the day.
          </p>
          <div className="mt-8">
            <Link to="/shop" className="btn-ivory">
              Explore the Collection
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
