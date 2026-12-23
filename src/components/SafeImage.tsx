import { useState } from 'react';
import { Layers } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function SafeImage({ src, alt, fallbackTitle, className = '' }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-900 via-[#0f172a] to-indigo-950/60 text-slate-300 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="w-7 h-7 text-blue-400/80" aria-hidden="true" />
        <span className="font-display text-sm font-medium tracking-tight text-slate-200 max-w-[220px]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
