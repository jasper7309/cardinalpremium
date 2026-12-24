import { useState, useEffect } from 'react';
import { ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const validImages = images.filter(Boolean);
  const imagesKey = validImages.join('|');
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [imagesKey]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
      if (e.key === 'ArrowLeft' && validImages.length > 1) {
        setActiveIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
      }
      if (e.key === 'ArrowRight' && validImages.length > 1) {
        setActiveIndex((prev) => (prev + 1) % validImages.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen, validImages.length]);

  const currentImage = validImages[activeIndex] || validImages[0];

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-4">
      {/* Thumbnails */}
      {validImages.length > 1 && (
        <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 lg:w-20 flex-shrink-0">
          {validImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1} of ${productName}`}
              aria-current={activeIndex === idx}
              className={`relative aspect-[4/5] w-16 lg:w-20 bg-soft p-2 flex-shrink-0 border transition-colors ${
                activeIndex === idx
                  ? 'border-obsidian'
                  : 'border-transparent hover:border-obsidian/30'
              }`}
            >
              <img
                src={src}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="w-full h-full object-contain"
              />
            </button>
          ))}
        </div>
      )}

      {/* Primary Stage */}
      <div className="relative flex-1 aspect-[4/5] bg-soft overflow-hidden group">
        <img
          src={currentImage}
          alt={productName}
          fetchPriority="high"
          className="w-full h-full object-contain p-6 sm:p-10 lg:p-12 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Zoom product image"
          className="absolute bottom-4 right-4 p-2.5 bg-white/90 border border-obsidian/15 text-obsidian hover:bg-obsidian hover:text-white transition-colors"
        >
          <ZoomIn className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[70] bg-obsidian/95 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} enlarged image`}
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom view"
            className="absolute top-5 right-5 p-2.5 text-ivory hover:text-white border border-ivory/25"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>

          {validImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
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
                  setActiveIndex((prev) => (prev + 1) % validImages.length);
                }}
                aria-label="Next image"
                className="absolute right-4 sm:right-6 p-2.5 text-ivory hover:text-white border border-ivory/25"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full max-h-[85vh] bg-soft p-6 sm:p-10 flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={currentImage}
              alt={productName}
              className="max-w-full max-h-[75vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
