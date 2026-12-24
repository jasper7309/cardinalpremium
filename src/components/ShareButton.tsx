import { useState, useRef, useEffect } from 'react';
import { Share2, Link as LinkIcon, Check } from 'lucide-react';

interface ShareButtonProps {
  url: string;
  title: string;
}

export default function ShareButton({ url, title }: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleShare = async (platform: string) => {
    const shareUrl = encodeURIComponent(url);
    const shareTitle = encodeURIComponent(title);

    switch (platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`, '_blank', 'width=550,height=420');
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`, '_blank', 'width=550,height=420');
        break;
      case 'linkedin':
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`, '_blank', 'width=550,height=420');
        break;
      case 'copy':
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch (err) {
          console.error('Failed to copy:', err);
        }
        break;
      case 'native':
        if (navigator.share) {
          try {
            await navigator.share({ title, url });
          } catch {
            // dismissed
          }
        }
        break;
    }
  };

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => (canNativeShare ? handleShare('native') : setIsOpen((v) => !v))}
        className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.15em] text-obsidian border border-obsidian/20 px-4 py-2 hover:border-obsidian transition-colors"
      >
        <Share2 className="w-3.5 h-3.5" strokeWidth={1.5} />
        Share
      </button>

      {isOpen && !canNativeShare && (
        <div className="absolute left-0 mt-2 w-48 bg-white border border-obsidian/15 py-1.5 z-40">
          {['twitter', 'facebook', 'linkedin'].map((network) => (
            <button
              key={network}
              type="button"
              onClick={() => {
                handleShare(network);
                setIsOpen(false);
              }}
              className="w-full text-left px-4 py-2 text-xs uppercase tracking-[0.12em] text-obsidian hover:bg-soft transition-colors"
            >
              {network}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleShare('copy')}
            className="w-full flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.12em] text-obsidian hover:bg-soft border-t border-ivory mt-1 pt-2.5 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-espresso" />
                Copied
              </>
            ) : (
              <>
                <LinkIcon className="w-3.5 h-3.5" />
                Copy Link
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
