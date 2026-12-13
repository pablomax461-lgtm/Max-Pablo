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
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#231D1A] via-[#171412] to-[#3A1614] p-6 text-center text-[#F5EFE6] ${className}`}
      >
        <ImageOff className="mb-3 h-7 w-7 text-[#D97706] opacity-80" aria-hidden="true" />
        <p className="font-display text-lg font-medium tracking-tight">{fallbackTitle}</p>
        <p className="mt-1 text-xs text-[#C7BDB1]">Red Square Villas · Kangundo Rd</p>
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
