import { useState, useMemo } from 'react';
import { Ruler, X } from 'lucide-react';
import { sortSizes } from '../utils/product';

interface SizeSelectorProps {
  sizes: string[];
  selectedSize: string;
  onSelect: (size: string) => void;
  error?: string;
}

const SIZE_GUIDE_ROWS = [
  { size: 'S', waist: '28–30 in', hip: '35–37 in' },
  { size: 'M', waist: '31–33 in', hip: '38–40 in' },
  { size: 'L', waist: '34–36 in', hip: '41–43 in' },
  { size: 'XL', waist: '37–39 in', hip: '44–46 in' },
  { size: 'XXL', waist: '40–42 in', hip: '47–49 in' },
];

export default function SizeSelector({ sizes, selectedSize, onSelect, error }: SizeSelectorProps) {
  const [guideOpen, setGuideOpen] = useState(false);
  const sortedSizes = useMemo(() => sortSizes(sizes), [sizes]);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="label-uppercase text-obsidian">Size</span>
          {selectedSize ? (
            <span className="text-xs text-stone">— {selectedSize}</span>
          ) : (
            <span className="text-xs text-stone">— Select</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-stone hover:text-obsidian border-b border-stone/40 hover:border-obsidian pb-0.5 transition-colors"
        >
          <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} />
          Size Guide
        </button>
      </div>

      <div
        className={`grid gap-2 ${sortedSizes.length <= 4 ? 'grid-cols-4' : 'grid-cols-5'}`}
        role="radiogroup"
        aria-label="Select size"
      >
        {sortedSizes.map((size) => {
          const isSelected = selectedSize === size;
          return (
            <button
              key={size}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(size)}
              className={`min-h-[48px] px-2 text-xs font-medium uppercase tracking-[0.1em] border transition-colors ${
                isSelected
                  ? 'border-obsidian bg-obsidian text-white'
                  : 'border-obsidian/20 bg-white text-obsidian hover:border-obsidian'
              }`}
            >
              {size}
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-2.5 text-xs text-red-800">
          {error}
        </p>
      )}

      {/* Size Guide Modal */}
      {guideOpen && (
        <div
          className="fixed inset-0 z-[70] bg-obsidian/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Size Guide"
          onClick={() => setGuideOpen(false)}
        >
          <div
            className="bg-white w-full max-w-lg border border-obsidian/15 p-6 sm:p-8 animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-ivory">
              <div>
                <p className="label-uppercase text-stone mb-1">Fit Reference</p>
                <h3 className="font-display text-2xl font-medium text-obsidian">Size Guide</h3>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Close size guide"
                className="p-2 text-obsidian hover:text-espresso"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <p className="mt-4 text-xs sm:text-sm text-stone leading-relaxed">
              General waist and hip reference for a comfortable everyday fit. If you prefer a looser feel or sit between sizes, size up.
            </p>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-obsidian/20">
                    <th className="py-2.5 label-uppercase text-stone">Size</th>
                    <th className="py-2.5 label-uppercase text-stone">Waist</th>
                    <th className="py-2.5 label-uppercase text-stone">Hip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory text-sm text-obsidian">
                  {SIZE_GUIDE_ROWS.map((row) => (
                    <tr key={row.size}>
                      <td className="py-3 font-medium">{row.size}</td>
                      <td className="py-3 text-stone tabular-nums">{row.waist}</td>
                      <td className="py-3 text-stone tabular-nums">{row.hip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 pt-4 border-t border-ivory flex justify-end">
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="btn-primary py-2.5 px-6"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
