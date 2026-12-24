import { useEffect, useState } from 'react';
import { Product } from '../types/product';
import { getAllProducts } from '../services/products';
import CollectionGrid from './CollectionGrid';

export default function FeaturedCollections() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllProducts()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  return <CollectionGrid products={products} loading={loading} />;
}
