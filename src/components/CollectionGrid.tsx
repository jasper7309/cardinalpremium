import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Product } from '../types/product';
import { getCategoryDescription } from '../utils/product';

interface CollectionGridProps {
  products: Product[];
  loading?: boolean;
}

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

    return Array.from(grouped.entries()).map(([category, items]) => ({
      category,
      count: items.length,
      image: items[0].image_url,
      description: getCategoryDescription(category),
    }));
  }, [products]);

  if (!loading && collections.length === 0) {
    return null;
  }

  const gridClass =
    collections.length === 1
      ? 'grid-cols-1 max-w-4xl mx-auto'
      : collections.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : collections.length === 3
      ? 'grid-cols-1 md:grid-cols-3'
      : 'grid-cols-2 lg:grid-cols-4';

  return (
    <section id="collections" className="py-20 sm:py-24 lg:py-28 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 lg:mb-16">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-[4/5] bg-soft animate-pulse" />
            ))}
          </div>
        ) : collections.length === 1 ? (
          /* Single active category: wide editorial showcase pairing real catalog items */
          <Link
            to={`/shop?category=${encodeURIComponent(collections[0].category)}`}
            className="group grid md:grid-cols-2 bg-soft overflow-hidden border border-obsidian/5"
          >
            <div className="aspect-[4/3] md:aspect-auto md:min-h-[460px] flex items-center justify-center p-8 sm:p-12 overflow-hidden">
              <img
                src={collections[0].image}
                alt={collections[0].category}
                loading="lazy"
                className="w-full h-full max-h-[380px] object-contain group-hover:scale-[1.04] transition-transform duration-700"
              />
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16 bg-ivory/45">
              <p className="label-uppercase text-stone mb-3">
                {collections[0].count} {collections[0].count === 1 ? 'Piece' : 'Pieces'} Available
              </p>
              <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-obsidian uppercase tracking-[0.04em]">
                {collections[0].category}
              </h3>
              <p className="mt-4 text-sm sm:text-base text-stone leading-relaxed max-w-sm">
                {collections[0].description}
              </p>
              <span className="mt-8 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian group-hover:text-espresso transition-colors">
                Shop {collections[0].category}
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
              </span>
            </div>
          </Link>
        ) : (
          <div className={`grid ${gridClass} gap-6 lg:gap-8`}>
            {collections.map((collection) => (
              <Link
                key={collection.category}
                to={`/shop?category=${encodeURIComponent(collection.category)}`}
                className="group flex flex-col bg-white"
              >
                <div className="aspect-[4/5] bg-soft overflow-hidden flex items-center justify-center p-6 sm:p-8 mb-5">
                  <img
                    src={collection.image}
                    alt={`${collection.category} collection`}
                    loading="lazy"
                    className="w-full h-full object-contain group-hover:scale-[1.05] transition-transform duration-700 ease-out"
                  />
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-ivory pb-4">
                  <div>
                    <h3 className="font-display text-2xl font-medium text-obsidian uppercase tracking-[0.06em] group-hover:text-espresso transition-colors">
                      {collection.category}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone mt-1.5 leading-relaxed max-w-xs">
                      {collection.description}
                    </p>
                  </div>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-stone whitespace-nowrap">
                    {collection.count}
                  </span>
                </div>
                <span className="mt-3 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian group-hover:text-espresso transition-colors">
                  Shop Collection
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
