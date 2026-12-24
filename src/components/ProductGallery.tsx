import { useState, useEffect } from 'react';
import { ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { optimizeCloudinaryUrl } from '../utils/product';

export interface GallerySlide {
  url: string;
  rawUrl?: string;
  label: string;
  isOnModel: boolean;
}

interface ProductGalleryProps {
  slides: GallerySlide[];
  productName: string;
}

export default function ProductGallery({ slides, productName }: ProductGalleryProps) {
  const validSlides = slides.filter((s) => Boolean(s.url));
  const slidesKey = validSlides.map((s) => s.url).join('|');
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [slidesKey]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
      if (e.key === 'ArrowLeft' && validSlides.length > 1) {
        setActiveIndex((prev) => (prev - 1 + validSlides.length) % validSlides.length);
      }
      if (e.key === 'ArrowRight' && validSlides.length > 1) {
        setActiveIndex((prev) => (prev + 1) % validSlides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen, validSlides.length]);

  const currentSlide = validSlides[activeIndex] || validSlides[0];
  if (!currentSlide) return null;

  const zoomUrl = optimizeCloudinaryUrl(currentSlide.rawUrl || currentSlide.url, 1500);

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-3.5 sm:gap-4">
      {/* Thumbnails */}
      {validSlides.length > 1 && (
        <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 lg:w-24 flex-shrink-0 scrollbar-hide">
          {validSlides.map((slide, idx) => (
            <button
              key={`${slide.url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View ${slide.label} of ${productName}`}
              aria-current={activeIndex === idx}
              className="group flex flex-col gap-1.5 flex-shrink-0 w-20 lg:w-24 text-left"
            >
              <span
                className={`block aspect-[3/4] w-full overflow-hidden border transition-colors ${
                  activeIndex === idx
                    ? 'border-obsidian'
                    : 'border-obsidian/10 hover:border-obsidian/40'
                } ${slide.isOnModel ? 'bg-soft' : 'bg-white'}`}
              >
                <img
                  src={slide.url}
                  alt={`${productName} — ${slide.label}`}
                  className={`w-full h-full ${
                    slide.isOnModel ? 'object-cover object-top' : 'object-contain p-1.5'
                  }`}
                />
              </span>
              <span
                className={`text-[10px] uppercase tracking-[0.12em] ${
                  activeIndex === idx ? 'text-obsidian font-medium' : 'text-stone'
                }`}
              >
                {slide.label}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Primary Stage */}
      <div
        className={`relative flex-1 aspect-[3/4] overflow-hidden group border border-obsidian/5 ${
          currentSlide.isOnModel ? 'bg-soft' : 'bg-white'
        }`}
      >
        <img
          src={currentSlide.url}
          alt={`${productName} — ${currentSlide.label}`}
          fetchPriority="high"
          className={`w-full h-full transition-transform duration-500 ease-out ${
            currentSlide.isOnModel
              ? 'object-cover object-top group-hover:scale-[1.02]'
              : 'object-contain p-6 sm:p-10 lg:p-12 group-hover:scale-[1.02]'
          }`}
        />

        {validSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => (prev - 1 + validSlides.length) % validSlides.length)
              }
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 bg-white/90 border border-obsidian/15 flex items-center justify-center text-obsidian hover:bg-obsidian hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % validSlides.length)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 bg-white/90 border border-obsidian/15 flex items-center justify-center text-obsidian hover:bg-obsidian hover:text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </>
        )}

        <div className="absolute bottom-3.5 inset-x-3.5 flex items-center justify-between pointer-events-none">
          <span className="bg-white/90 backdrop-blur-[2px] px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-obsidian">
            {currentSlide.label} · {activeIndex + 1}/{validSlides.length}
          </span>
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label="Zoom product image"
            className="pointer-events-auto p-2.5 bg-white/90 border border-obsidian/15 text-obsidian hover:bg-obsidian hover:text-white transition-colors"
          >
            <ZoomIn className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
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

          {validSlides.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((prev) => (prev - 1 + validSlides.length) % validSlides.length);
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
                  setActiveIndex((prev) => (prev + 1) % validSlides.length);
                }}
                aria-label="Next image"
                className="absolute right-4 sm:right-6 p-2.5 text-ivory hover:text-white border border-ivory/25"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </>
          )}

          <div
            className={`max-w-4xl w-full max-h-[86vh] flex items-center justify-center ${
              currentSlide.isOnModel ? 'bg-transparent' : 'bg-white p-6 sm:p-10'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={zoomUrl}
              alt={`${productName} — ${currentSlide.label}`}
              className="max-w-full max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
