import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { getAllProducts } from '../services/products';
import { getAllGalleryImages } from '../services/gallery';
import { Product } from '../types/product';

type GalleryCategory = 'All Photos' | 'Clean Product Grid' | 'On-model Shots' | 'Flat Lays' | 'Fabric Close-ups';

interface DisplayGalleryImage {
  id: string;
  url: string;
  hoverText: string;
  category: GalleryCategory;
  createdAt: string;
  sortOrder: number;
}

const CATEGORIES: GalleryCategory[] = [
  'All Photos',
  'Clean Product Grid',
  'On-model Shots',
  'Flat Lays',
  'Fabric Close-ups',
];

export default function Gallery() {
  const [galleryImages, setGalleryImages] = useState<DisplayGalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All Photos');
  const [lightboxImage, setLightboxImage] = useState<DisplayGalleryImage | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    async function loadGalleryData() {
      setLoading(true);
      try {
        const dbImages = await getAllGalleryImages();
        if (dbImages.length > 0) {
          setGalleryImages(
            dbImages.map((img) => ({
              id: img.id,
              url: img.image_url,
              hoverText: img.hover_text,
              category: img.category as GalleryCategory,
              createdAt: img.created_at || new Date().toISOString(),
              sortOrder: img.sort_order,
            }))
          );
        } else {
          const products = await getAllProducts();
          setGalleryImages(generateFallbackImages(products));
        }
      } catch (error) {
        console.error('Error loading gallery:', error);
        try {
          const products = await getAllProducts();
          setGalleryImages(generateFallbackImages(products));
        } catch (fallbackError) {
          console.error('Error loading fallback images:', fallbackError);
        }
      } finally {
        setLoading(false);
      }
    }

    loadGalleryData();
  }, []);

  const generateFallbackImages = (products: Product[]): DisplayGalleryImage[] => {
    const images: DisplayGalleryImage[] = [];
    const now = new Date().toISOString();

    products.forEach((product, index) => {
      images.push({
        id: `${product.id}-primary`,
        url: product.image_url,
        hoverText: product.name,
        category: 'Clean Product Grid',
        createdAt: now,
        sortOrder: index * 10,
      });

      if (product.secondary_image_url) {
        images.push({
          id: `${product.id}-secondary`,
          url: product.secondary_image_url,
          hoverText: product.name,
          category: 'On-model Shots',
          createdAt: now,
          sortOrder: index * 10 + 1,
        });
      }
    });

    return images;
  };

  const filteredImages =
    selectedCategory === 'All Photos'
      ? [...galleryImages].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      : [...galleryImages]
          .filter((img) => img.category === selectedCategory)
          .sort((a, b) =>
            a.sortOrder !== b.sortOrder
              ? a.sortOrder - b.sortOrder
              : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );

  const navigateLightbox = useCallback(
    (direction: 'prev' | 'next') => {
      if (filteredImages.length === 0) return;
      const newIndex =
        direction === 'prev'
          ? (lightboxIndex - 1 + filteredImages.length) % filteredImages.length
          : (lightboxIndex + 1) % filteredImages.length;
      setLightboxIndex(newIndex);
      setLightboxImage(filteredImages[newIndex]);
    },
    [filteredImages, lightboxIndex]
  );

  useEffect(() => {
    if (!lightboxImage) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
      if (e.key === 'ArrowLeft') navigateLightbox('prev');
      if (e.key === 'ArrowRight') navigateLightbox('next');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxImage, navigateLightbox]);

  return (
    <div className="min-h-screen bg-white pt-24 sm:pt-28">
      {/* Header */}
      <header className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-14 border-b border-ivory">
        <p className="label-uppercase text-stone mb-3">Visual Archive</p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-medium text-obsidian leading-[1.05]">
            Lookbook &amp; Gallery
          </h1>
          <p className="text-sm text-stone max-w-sm leading-relaxed">
            A curated archive of Cardinal Premiums silhouettes, textures, and everyday essentials.
          </p>
        </div>
      </header>

      {/* Category Tabs */}
      <div className="border-b border-ivory bg-white sticky top-[72px] z-30">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex gap-6 sm:gap-8 overflow-x-auto scrollbar-hide py-4">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`relative text-[11px] font-medium uppercase tracking-[0.15em] whitespace-nowrap py-1 transition-colors ${
                    active ? 'text-obsidian' : 'text-stone hover:text-obsidian'
                  }`}
                >
                  {category}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[17px] h-px bg-obsidian" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] bg-soft animate-pulse" />
            ))}
          </div>
        ) : filteredImages.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredImages.map((image, idx) => (
              <button
                key={image.id}
                type="button"
                onClick={() => {
                  setLightboxIndex(idx);
                  setLightboxImage(image);
                }}
                className="group relative aspect-[4/5] bg-soft overflow-hidden text-left"
              >
                <img
                  src={image.url}
                  alt={image.hoverText}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-obsidian/0 group-hover:bg-obsidian/45 transition-colors duration-300 flex items-end p-4">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <p className="text-xs font-medium text-white line-clamp-1">
                      {image.hoverText}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ivory/80 mt-0.5">
                      {image.category}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center space-y-4 bg-soft/60 px-6">
            <p className="font-display text-2xl text-obsidian">No images in this category yet.</p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All Photos')}
              className="btn-secondary"
            >
              View All Photos
            </button>
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <section className="bg-ivory/45 py-20 border-t border-ivory">
        <div className="max-w-xl mx-auto px-5 text-center space-y-5">
          <p className="label-uppercase text-stone">Collection</p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-obsidian">
            Explore the Essentials
          </h2>
          <p className="text-sm text-stone">
            Browse the full range of everyday silhouettes available online.
          </p>
          <div className="pt-2">
            <Link to="/shop" className="btn-primary">
              Shop the Collection
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[70] bg-obsidian/95 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.hoverText}
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 p-2.5 text-ivory hover:text-white border border-ivory/25"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>

          {filteredImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigateLightbox('prev');
                }}
                aria-label="Previous image"
                className="absolute left-4 sm:left-6 p-2.5 text-ivory hover:text-white border border-ivory/25"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigateLightbox('next');
                }}
                aria-label="Next image"
                className="absolute right-4 sm:right-6 p-2.5 text-ivory hover:text-white border border-ivory/25"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </>
          )}

          <div
            className="max-w-4xl max-h-[88vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxImage.url}
              alt={lightboxImage.hoverText}
              className="max-w-full max-h-[75vh] object-contain"
            />
            <div className="mt-5 text-center">
              <p className="text-sm font-medium text-white">{lightboxImage.hoverText}</p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-ivory/65 mt-1">
                {lightboxImage.category} · {lightboxIndex + 1} / {filteredImages.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
