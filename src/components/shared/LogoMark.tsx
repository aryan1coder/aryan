'use client';

import React from 'react';

interface LogoMarkProps {
  src: string;
  alt: string;
  needsLightTreatment?: boolean;
  className?: string;
}

export default function LogoMark({
  src,
  alt,
  needsLightTreatment = false,
  className = 'h-6 w-6',
}: LogoMarkProps) {
  return (
    // Using native img for crisp local SVG rendering without next/image rasterization overhead
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      decoding="async"
      className={`${className} object-contain select-none ${
        needsLightTreatment ? 'brightness-0 invert' : ''
      }`}
    />
  );
}
