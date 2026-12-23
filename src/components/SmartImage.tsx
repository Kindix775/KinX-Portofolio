import React, { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallback?: React.ReactNode;
  enableZoom?: boolean;
}

/**
 * Renders a user-provided image from /public/images/.
 * If the file hasn't been added yet, cleanly renders `fallback` (or nothing)
 * with zero broken-image icons. Optionally supports click-to-zoom lightbox.
 */
export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallback = null,
  enableZoom = false,
}) => {
  const candidates = React.useMemo(() => {
    if (!src) return [];
    const base = src.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    return [`${base}.png`, `${base}.jpg`, `${base}.jpeg`, `${base}.webp`];
  }, [src]);

  const [idx, setIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  React.useEffect(() => {
    setIdx(0);
  }, [src]);

  const currentSrc = candidates[idx];

  if (!src || !currentSrc) {
    return <>{fallback}</>;
  }

  return (
    <>
      <div
        className={`group relative overflow-hidden ${enableZoom ? 'cursor-zoom-in' : ''}`}
        onClick={() => enableZoom && setZoomed(true)}
      >
        <img
          src={currentSrc}
          alt={alt}
          onError={() => setIdx((prev) => prev + 1)}
          className={className}
          loading="lazy"
        />
        {enableZoom && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/0 transition group-hover:bg-slate-950/35">
            <span className="flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100">
              <ZoomIn className="h-3.5 w-3.5" /> Zoom
            </span>
          </div>
        )}
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
          onClick={() => setZoomed(false)}
        >
          <button
            onClick={() => setZoomed(false)}
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            title="Close"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={currentSrc}
            alt={alt}
            className="max-h-[90vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
};
