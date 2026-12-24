import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function BrandStory() {
  return (
    <section id="brand-story" className="bg-ivory/45 py-20 sm:py-24 lg:py-32">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Editorial Photography */}
          <div className="lg:col-span-6">
            <div className="aspect-[3/4] sm:aspect-[4/5] lg:aspect-[3/4] w-full overflow-hidden bg-ivory">
              <img
                src="/images/brand-philosophy.jpg"
                alt="Editorial portrait representing Cardinal Premiums quiet confidence and everyday comfort"
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          {/* Storytelling */}
          <div className="lg:col-span-5 lg:col-start-8 space-y-6 lg:space-y-8">
            <p className="label-uppercase text-stone">Brand Philosophy</p>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-[52px] font-medium text-obsidian leading-[1.06] uppercase max-w-md">
              More Than the First Layer.
            </h2>

            <div className="w-12 h-px bg-espresso" aria-hidden="true" />

            <div className="space-y-4 text-sm sm:text-[15px] text-obsidian/80 leading-[1.8] max-w-[44ch]">
              <p>
                What sits closest to the skin shapes how the rest of your wardrobe feels. Comfort, ease, and composure begin underneath.
              </p>
              <p>
                Cardinal Premiums focuses on getting the essentials right — balanced cuts, dependable softness, and breathable wear designed to move quietly through every day.
              </p>
            </div>

            <div className="pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian border-b border-obsidian pb-1 hover:text-espresso hover:border-espresso transition-colors"
              >
                Explore Essentials
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
