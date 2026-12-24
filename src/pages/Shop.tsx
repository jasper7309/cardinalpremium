import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { Product } from '../types/product';
import { getAllProducts } from '../services/products';
import { parsePrice, formatNairaCompact, sortSizes } from '../utils/product';
import ProductGrid from '../components/ProductGrid';

type SortOption = 'newest' | 'price-asc' | 'price-desc';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const selectedCategory = searchParams.get('category') || 'All';
  const selectedSize = searchParams.get('size') || 'All';
  const sortBy = (searchParams.get('sort') as SortOption) || 'newest';
  const searchQuery = searchParams.get('q') || '';
  const [maxPrice, setMaxPrice] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      setLoading(true);
      setError(null);
      try {
        const fetched = await getAllProducts();
        if (active) setProducts(fetched);
      } catch (err) {
        console.error('Error loading products:', err);
        if (active) setError('Unable to load the collection right now.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (mobileFiltersOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileFiltersOpen]);

  // Derive real categories, sizes and price bounds from fetched catalog
  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [products]);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.sizes?.forEach((s) => set.add(s)));
    return ['All', ...sortSizes(Array.from(set))];
  }, [products]);

  const priceBounds = useMemo(() => {
    const prices = products.map((p) => parsePrice(p.price)).filter((n) => n > 0);
    if (prices.length === 0) return { min: 0, max: 0, hasRange: false };
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return { min, max, hasRange: max > min };
  }, [products]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || (key === 'sort' && value === 'newest')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setSearchParams({}, { replace: true });
    setMaxPrice(null);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const categoryOk = selectedCategory === 'All' || product.category === selectedCategory;
      const sizeOk = selectedSize === 'All' || product.sizes.includes(selectedSize);
      const searchOk =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.fabric.toLowerCase().includes(q);
      const priceOk =
        maxPrice === null || !priceBounds.hasRange || parsePrice(product.price) <= maxPrice;

      return categoryOk && sizeOk && searchOk && priceOk;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    } else {
      sorted.sort((a, b) => {
        const da = a.created_at ? new Date(a.created_at).getTime() : 0;
        const db = b.created_at ? new Date(b.created_at).getTime() : 0;
        return db - da;
      });
    }

    return sorted;
  }, [products, selectedCategory, selectedSize, searchQuery, maxPrice, priceBounds.hasRange, sortBy]);

  const activeFilterCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    (selectedSize !== 'All' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    (maxPrice !== null && maxPrice < priceBounds.max ? 1 : 0);

  const pageTitle =
    selectedCategory !== 'All'
      ? selectedCategory
      : searchQuery.trim()
      ? `Search: “${searchQuery.trim()}”`
      : sortBy === 'newest' && searchParams.get('sort') === 'newest'
      ? 'New Arrivals'
      : 'All Essentials';

  const filterControls = (
    <div className="space-y-8">
      {/* Categories */}
      {categories.length > 1 && (
        <div>
          <h3 className="label-uppercase text-obsidian mb-4">Category</h3>
          <ul className="space-y-2.5">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => updateParam('category', cat)}
                    className={`text-sm transition-colors ${
                      isSelected
                        ? 'text-obsidian font-medium underline underline-offset-4'
                        : 'text-stone hover:text-obsidian'
                    }`}
                  >
                    {cat === 'All' ? 'All Products' : cat}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Sizes */}
      {availableSizes.length > 1 && (
        <div>
          <h3 className="label-uppercase text-obsidian mb-4">Size</h3>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => updateParam('size', size)}
                  className={`min-w-[44px] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.1em] border transition-colors ${
                    isSelected
                      ? 'border-obsidian bg-obsidian text-white'
                      : 'border-obsidian/20 text-obsidian hover:border-obsidian'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range (shown only when catalog has multiple price tiers) */}
      {priceBounds.hasRange && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="label-uppercase text-obsidian">Max Price</h3>
            <span className="text-xs text-stone tabular-nums">
              {formatNairaCompact(maxPrice ?? priceBounds.max)}
            </span>
          </div>
          <input
            type="range"
            min={priceBounds.min}
            max={priceBounds.max}
            step={500}
            value={maxPrice ?? priceBounds.max}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Filter by maximum price"
            className="w-full accent-obsidian cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-stone mt-1 tabular-nums">
            <span>{formatNairaCompact(priceBounds.min)}</span>
            <span>{formatNairaCompact(priceBounds.max)}</span>
          </div>
        </div>
      )}

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="text-[11px] uppercase tracking-[0.14em] text-espresso border-b border-espresso pb-0.5 hover:text-obsidian hover:border-obsidian transition-colors"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-white pt-24 sm:pt-28 pb-20 lg:pb-28">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Editorial Header */}
        <header className="py-10 sm:py-14 border-b border-ivory">
          <p className="label-uppercase text-stone mb-3">Cardinal Premiums</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-medium text-obsidian leading-[1.05]">
                {pageTitle}
              </h1>
              <p className="mt-3 text-sm text-stone max-w-md leading-relaxed">
                Everyday men's underwear and essentials refined around fit, softness, and quiet simplicity.
              </p>
            </div>
            {!loading && (
              <p className="label-uppercase text-stone tabular-nums">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'}
              </p>
            )}
          </div>
        </header>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 sm:py-5 border-b border-ivory mb-8 sm:mb-10">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-obsidian border border-obsidian/20 px-4 py-2.5 min-h-[40px]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>

            {selectedCategory !== 'All' && (
              <button
                type="button"
                onClick={() => updateParam('category', null)}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] bg-soft text-obsidian px-3 py-1.5 hover:bg-ivory transition-colors"
              >
                {selectedCategory}
                <X className="w-3 h-3" />
              </button>
            )}

            {selectedSize !== 'All' && (
              <button
                type="button"
                onClick={() => updateParam('size', null)}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] bg-soft text-obsidian px-3 py-1.5 hover:bg-ivory transition-colors"
              >
                Size {selectedSize}
                <X className="w-3 h-3" />
              </button>
            )}

            {maxPrice !== null && maxPrice < priceBounds.max && (
              <button
                type="button"
                onClick={() => setMaxPrice(null)}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] bg-soft text-obsidian px-3 py-1.5 hover:bg-ivory transition-colors"
              >
                Up to {formatNairaCompact(maxPrice)}
                <X className="w-3 h-3" />
              </button>
            )}

            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => updateParam('q', null)}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] bg-soft text-obsidian px-3 py-1.5 hover:bg-ivory transition-colors"
              >
                “{searchQuery.trim()}”
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <label htmlFor="shop-sort" className="hidden sm:inline label-uppercase text-stone">
              Sort
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="bg-transparent border border-obsidian/20 px-3 py-2 min-h-[40px] text-xs text-obsidian focus:border-obsidian focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <div className="sticky top-28">{filterControls}</div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {error ? (
              <div className="py-20 text-center space-y-4">
                <p className="text-sm text-stone">{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="btn-secondary"
                >
                  Retry
                </button>
              </div>
            ) : loading ? (
              <ProductGrid products={[]} loading skeletonCount={6} columns={3} />
            ) : filteredProducts.length > 0 ? (
              <ProductGrid
                products={filteredProducts}
                allProducts={products}
                columns={3}
              />
            ) : (
              <div className="py-24 text-center space-y-4 bg-soft/60 px-6">
                <p className="font-display text-2xl text-obsidian">No essentials match your filters.</p>
                <p className="text-sm text-stone">
                  Try adjusting your category, size, or search criteria.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="btn-primary"
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-[65] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          <div
            className="absolute inset-0 bg-obsidian/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative h-full w-full max-w-xs ml-auto bg-white flex flex-col justify-between p-6 overflow-y-auto animate-fadeIn">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-ivory mb-8">
                <h2 className="label-uppercase text-obsidian">Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="p-2 -mr-2 text-obsidian"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>
              {filterControls}
            </div>

            <div className="pt-8 mt-8 border-t border-ivory">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-primary w-full"
              >
                Show {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
