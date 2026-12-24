import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Product } from '../types/product';
import {
  getCategoryDescription,
  getProductDisplayImages,
} from '../utils/product';

interface CollectionGridProps {
  products: Product[];
  loading?: boolean;
}

const PREFERRED_CATEGORY_ORDER = ['Boxers', 'Vests', 'T-Shirts', 'Polo'];

export default function CollectionGrid({ products, loading = false }: CollectionGridProps) {
  const collections = useMemo(() => {
    const grouped = new Map<string, Product[]>();
    products.forEach((product) => {
      const cat = product.category?.trim();
      if (!cat) return;
      const existing = grouped.get(cat) || [];
      existing.push(product);
      grouped.set(cat, existing);
    });

    const orderedKeys = [
      ...PREFERRED_CATEGORY_ORDER.filter((c) => grouped.has(c)),
      ...Array.from(grouped.keys()).filter((c) => !PREFERRED_CATEGORY_ORDER.includes(c)),
    ];

    return orderedKeys.map((category) => {
      const items = grouped.get(category) || [];
      // Prefer a real product with an on-model studio shot for cohesive neutral backgrounds
      const representative =
        items.find((p) => Boolean(p.secondary_image_url)) || items[0];
      const display = getProductDisplayImages(representative, 900);

      return {
        category,
        count: items.length,
        image: display.leadUrl,
        isOnModel: display.leadIsOnModel,
        description: getCategoryDescription(category),
      };
    });
  }, [products]);

  if (!loading && collections.length === 0) {
    return null;
  }

  const gridClass =
    collections.length === 1
      ? 'grid-cols-1 max-w-4xl mx-auto'
      : collections.length === 2
      ? 'grid-cols-2'
      : collections.length === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : 'grid-cols-2 lg:grid-cols-4';

  return (
    <section id="collections" className="py-20 sm:py-24 lg:py-28 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-14 lg:mb-16">
          <div>
            <p className="label-uppercase text-stone mb-3">Shop by Collection</p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-obsidian leading-[1.08]">
              Core Categories
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian border-b border-obsidian pb-1 hover:text-espresso hover:border-espresso transition-colors w-fit"
          >
            View All Essentials
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-4">
                <div className="aspect-[3/4] bg-soft animate-pulse" />
                <div className="h-5 w-1/2 bg-soft animate-pulse" />
                <div className="h-3.5 w-full bg-soft animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div className={`grid ${gridClass} gap-x-3.5 gap-y-10 sm:gap-x-6 lg:gap-x-7`}>
            {collections.map((collection) => (
              <Link
                key={collection.category}
                to={`/shop?category=${encodeURIComponent(collection.category)}`}
                className="group flex flex-col h-full"
              >
                <div className="relative aspect-[3/4] w-full bg-soft overflow-hidden mb-4 sm:mb-5">
                  <img
                    src={collection.image}
                    alt={`${collection.category} collection`}
                    loading="lazy"
                    className={`w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                      collection.isOnModel
                        ? 'object-cover object-top'
                        : 'object-contain bg-white p-6'
                    }`}
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-obsidian/0 group-hover:bg-obsidian/10 transition-colors duration-500"
                    aria-hidden="true"
                  />
                </div>

                <div className="flex flex-col flex-1 border-b border-ivory pb-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl sm:text-2xl font-medium text-obsidian uppercase tracking-[0.06em] group-hover:text-espresso transition-colors">
                      {collection.category}
                    </h3>
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-stone tabular-nums whitespace-nowrap">
                      {collection.count} {collection.count === 1 ? 'piece' : 'pieces'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-stone mt-1.5 leading-relaxed">
                    {collection.description}
                  </p>
                </div>

                <span className="mt-3.5 inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian group-hover:text-espresso transition-colors">
                  Shop {collection.category}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
