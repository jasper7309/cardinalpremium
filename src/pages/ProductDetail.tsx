import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Product } from '../types/product';
import { getAllProducts, getProductById } from '../services/products';
import { getProductDisplayImages } from '../utils/product';
import ProductGallery from '../components/ProductGallery';
import ProductDetails from '../components/ProductDetails';
import ProductGrid from '../components/ProductGrid';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!id) {
        setError('Product not found');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const [fetchedProduct, catalog] = await Promise.all([
          getProductById(id),
          getAllProducts(),
        ]);

        if (cancelled) return;

        if (!fetchedProduct) {
          setError('Product not found');
        } else {
          setProduct(fetchedProduct);
          document.title = `${fetchedProduct.name} — Cardinal Premiums`;
        }
        setAllProducts(catalog);
      } catch (err) {
        console.error('Error loading product:', err);
        if (!cancelled) setError('Unable to load product details.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
      document.title = "Cardinal Premiums — Men's Underwear & Essentials";
    };
  }, [id]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const others = allProducts.filter((p) => p.id !== product.id);
    const sameCategory = others.filter((p) => p.category === product.category);
    const rest = others.filter((p) => p.category !== product.category);
    return [...sameCategory, ...rest].slice(0, 4);
  }, [product, allProducts]);

  const displayImages = useMemo(
    () => (product ? getProductDisplayImages(product, 1100) : null),
    [product]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-white pt-28 pb-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="h-3 w-48 bg-soft animate-pulse mb-10" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
            <div className="lg:col-span-7 aspect-[3/4] bg-soft animate-pulse" />
            <div className="lg:col-span-5 space-y-5">
              <div className="h-3 w-20 bg-soft animate-pulse" />
              <div className="h-10 w-3/4 bg-soft animate-pulse" />
              <div className="h-6 w-28 bg-soft animate-pulse" />
              <div className="h-14 w-full bg-soft animate-pulse mt-8" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product || !displayImages) {
    return (
      <div className="min-h-screen bg-white pt-32 pb-24">
        <div className="max-w-xl mx-auto px-5 text-center space-y-5">
          <p className="label-uppercase text-stone">Product Unavailable</p>
          <h1 className="font-display text-4xl font-medium text-obsidian">
            {error || 'Product not found'}
          </h1>
          <p className="text-sm text-stone">
            This item may no longer be available or the link may be incorrect.
          </p>
          <div className="pt-4">
            <Link to="/shop" className="btn-primary">
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              Back to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-24 sm:pt-28 pb-28 lg:pb-28">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-7 sm:mb-10">
          <ol className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-stone">
            <li>
              <Link to="/" className="hover:text-obsidian transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to="/shop" className="hover:text-obsidian transition-colors">
                Shop
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="hover:text-obsidian transition-colors"
              >
                {product.category}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-obsidian line-clamp-1">{product.name}</li>
          </ol>
        </nav>

        {/* Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 xl:gap-20 items-start">
          <div className="lg:col-span-7">
            <ProductGallery slides={displayImages.gallery} productName={product.name} />
          </div>

          <div className="lg:col-span-5">
            <ProductDetails product={product} allProducts={allProducts} />
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 sm:mt-24 pt-14 sm:pt-16 border-t border-ivory">
            <div className="flex items-end justify-between gap-4 mb-10">
              <div>
                <p className="label-uppercase text-stone mb-2">Continue Exploring</p>
                <h2 className="font-display text-3xl sm:text-4xl font-medium text-obsidian">
                  You May Also Like
                </h2>
              </div>
              <Link
                to="/shop"
                className="hidden sm:inline-block text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian border-b border-obsidian pb-1 hover:text-espresso hover:border-espresso transition-colors"
              >
                View All
              </Link>
            </div>

            <ProductGrid
              products={relatedProducts}
              allProducts={allProducts}
              columns={4}
            />
          </section>
        )}
      </div>
    </div>
  );
}
