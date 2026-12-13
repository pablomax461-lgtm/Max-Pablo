import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = '',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#181411] via-[#0C0A09] to-[#341212] p-6 text-center text-[#FBF9F5] ${className}`}
      >
        <ImageOff className="mb-3 h-7 w-7 text-[#DFBE87] opacity-80" aria-hidden="true" />
        <p className="font-display text-lg font-medium tracking-tight">{fallbackTitle}</p>
        <p className="mt-1 text-xs text-[#CEC5B8]">Red Square Villas · Kangundo Rd</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
