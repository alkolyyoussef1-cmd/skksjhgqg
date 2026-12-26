import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface AssetImageProps {
  src: string;
  alt: string;
  className?: string;
  draggable?: boolean;
}

/**
 * Resilient image component enforcing the zero-broken-image policy.
 * Always renders a clean thematic fallback if an asset fails to load.
 */
export function AssetImage({ src, alt, className = '', draggable = false }: AssetImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center rounded-md bg-gradient-to-br from-purple-900/90 to-indigo-950 text-amber-300 border border-amber-400/40 ${className}`}
      >
        <Sparkles className="w-1/2 h-1/2 opacity-80" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
