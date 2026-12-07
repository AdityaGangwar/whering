import React, { useState } from 'react';

interface OutfitImageProps {
  src: string;
  fallbackSrc: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export const OutfitImage: React.FC<OutfitImageProps> = ({
  src,
  fallbackSrc,
  alt,
  className = '',
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <img
      src={failed ? fallbackSrc : src}
      alt={alt}
      width={900}
      height={1125}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={`block w-full h-full object-cover bg-surface ${className}`}
    />
  );
};
