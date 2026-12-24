import { useMemo } from 'react';
import { Product } from '../types/product';

interface FabricStoryProps {
  products: Product[];
}

// Reference GSM specs published directly in the original Cardinal Premiums brand copy
const CATALOG_GSM_SPECS = [
  { name: '5-Star Microskin Boxer with Lycra', detail: 'GSM 250' },
  { name: 'Air-Tex Polo Fabric', detail: 'GSM 240' },
  { name: 'CTP Fine Cotton', detail: 'GSM 210' },
  { name: '10 × 2 Drop Needle Fabric', detail: 'GSM 170' },
  { name: 'Cardinal Spencer (Pin Needle)', detail: 'GSM 165' },
  { name: 'Cardinal Premiums / Tex Single Jersey', detail: 'GSM 160' },
];

export default function FabricStory({ products }: FabricStoryProps) {
  const uniqueFabrics = useMemo(() => {
    const byKey = new Map<string, string>();
    products.forEach((product) => {
      const raw = product.fabric?.trim();
      if (!raw) return;
      const normalized = raw
        .toLowerCase()
        .replace(/[,|]+/g, ' ')
        .replace(/gsm\s*(\d+)/g, 'gsm$1')
        .replace(/\s+/g, ' ')
        .trim();
      if (!byKey.has(normalized)) {
        const cleaned = raw.replace(/\bEyelete\b/gi, 'Eyelet').replace(/GSM(\d+)/g, 'GSM $1');
        byKey.set(normalized, cleaned);
      }
    });
    return Array.from(byKey.values()).slice(0, 6);
  }, [products]);

  return (
    <section className="py-20 sm:py-24 lg:py-32 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Copy & Specifications */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <p className="label-uppercase text-stone mb-3">Fabric & Comfort</p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-medium text-obsidian leading-[1.08]">
              Honest Weight. Everyday Feel.
            </h2>

            <p className="mt-6 text-sm sm:text-[15px] text-stone leading-[1.75] max-w-md">
              From breathable pin-needle cotton weaves to Lycra-blend boxers, each Cardinal Premiums piece is selected for consistent drape, airflow, and day-long wearability.
            </p>

            {/* Live Fabric Metadata from Catalog */}
            {uniqueFabrics.length > 0 && (
              <div className="mt-8 pt-6 border-t border-ivory">
                <p className="label-uppercase text-obsidian mb-4">In the Current Collection</p>
                <ul className="space-y-2.5">
                  {uniqueFabrics.map((fabric) => (
                    <li
                      key={fabric}
                      className="flex items-center justify-between text-sm text-obsidian/85 py-1 border-b border-ivory/70 last:border-b-0"
                    >
                      <span>{fabric}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-espresso flex-shrink-0" aria-hidden="true" />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Published GSM Reference Table */}
            <div className="mt-8 pt-6 border-t border-obsidian/15">
              <p className="label-uppercase text-stone mb-4">Fabric Weight Reference (GSM)</p>
              <dl className="divide-y divide-ivory">
                {CATALOG_GSM_SPECS.map((spec) => (
                  <div key={spec.name} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-xs sm:text-[13px] text-obsidian/80">{spec.name}</dt>
                    <dd className="text-xs font-medium text-espresso whitespace-nowrap tabular-nums">
                      {spec.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Macro Textile Photography */}
          <div className="lg:col-span-6 lg:col-start-7 order-1 lg:order-2">
            <div className="aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden bg-soft">
              <img
                src="/images/fabric-closeup.jpg"
                alt="Close-up texture of heavyweight cotton knit and subtle pin-needle eyelet fabric in warm ivory, espresso and obsidian"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-stone">
              Super-combed cotton &amp; pin-needle eyelet texture — warm ivory, espresso, obsidian.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
