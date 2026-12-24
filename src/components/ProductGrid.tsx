import { Product } from '../types/product';
import { getRealColorVariants } from '../utils/product';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products: Product[];
  allProducts?: Product[];
  columns?: 3 | 4;
  loading?: boolean;
  skeletonCount?: number;
}

export default function ProductGrid({
  products,
  allProducts,
  columns = 4,
  loading = false,
  skeletonCount = 4,
}: ProductGridProps) {
  const gridCols =
    columns === 3
      ? 'grid-cols-2 md:grid-cols-3 gap-x-3.5 gap-y-9 sm:gap-x-6 sm:gap-y-12'
      : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-9 sm:gap-x-6 sm:gap-y-12';

  const variantSource = allProducts || products;

  if (loading) {
    return (
      <div className={`grid ${gridCols}`}>
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <div key={idx} className="flex flex-col">
            <div className="aspect-[3/4] w-full bg-soft animate-pulse" />
            <div className="pt-4 space-y-2">
              <div className="flex justify-between gap-4">
                <div className="h-3.5 w-2/3 bg-soft animate-pulse" />
                <div className="h-3.5 w-14 bg-soft animate-pulse" />
              </div>
              <div className="h-3 w-1/2 bg-soft animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`grid ${gridCols}`}>
      {products.map((product) => {
        const variants = getRealColorVariants(product, variantSource);
        const colorDots =
          variants.length > 1
            ? variants.slice(0, 5).map((v) => ({
                label: v.color.label,
                hex: v.color.hex,
                active: v.product.id === product.id,
              }))
            : undefined;

        return (
          <ProductCard
            key={product.id}
            product={product}
            colorDots={colorDots}
          />
        );
      })}
    </div>
  );
}
