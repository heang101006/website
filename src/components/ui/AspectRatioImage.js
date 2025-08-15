"use client";

import { useState } from "react";
import Image from "next/image";
/**
 * AspectRatioImage - A reusable component for handling consistent image ratios
 * @param {string} src - Image source URL
 * @param {string} alt - Alt text for accessibility
 * @param {string} aspectRatio - CSS aspect ratio (e.g., "16/9", "4/3", "1/1")
 * @param {string} className - Additional CSS classes
 * @param {string} objectFit - How image should fit (cover, contain, fill, etc.)
 * @param {string} fallbackSrc - Fallback image if main image fails
 * @param {function} onClick - Click handler
 * @param {boolean} rounded - Apply rounded corners
 * @param {string} sizes - Responsive sizes attribute
 */
export function AspectRatioImage({
  src,
  alt = "",
  aspectRatio = "16/9",
  className = "",
  objectFit = "cover",
  fallbackSrc = "/fallback-icon.png",
  onClick,
  rounded = false,
  sizes,
  priority = false,
  ...props
}) {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
      setHasError(false);
    } else {
      setHasError(true);
    }
    setIsLoading(false);
  };

  const handleLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const baseClasses = `
    w-full h-full 
    ${objectFit === 'cover' ? 'object-cover' : ''}
    ${objectFit === 'contain' ? 'object-contain' : ''}
    ${objectFit === 'fill' ? 'object-fill' : ''}
    ${objectFit === 'none' ? 'object-none' : ''}
    ${objectFit === 'scale-down' ? 'object-scale-down' : ''}
    transition-all duration-300
    ${className}
  `.trim();

  const containerClasses = `
    relative overflow-hidden bg-gray-700
    ${rounded ? 'rounded-lg' : ''}
    ${onClick ? 'cursor-pointer' : ''}
  `.trim();

  return (
    <div
      className={containerClasses}
      style={{ aspectRatio }}
      onClick={onClick}
      {...props}
    >
      {/* Loading placeholder */}
      {isLoading && (
        <div className="absolute inset-0 bg-gray-600 animate-pulse flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* Error state */}
      {hasError ? (
        <div className="absolute inset-0 bg-gray-700 flex items-center justify-center">
          <svg 
            className="w-8 h-8 text-gray-400" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
            />
          </svg>
        </div>
      ) : (
        <Image
          src={imgSrc}
          alt={alt}
          className={baseClasses}
          onError={handleError}
          onLoad={handleLoad}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
        />
      )}
    </div>
  );
}

// Predefined aspect ratio variants
export const AspectRatios = {
  SQUARE: "1/1",
  LANDSCAPE: "16/9",
  PORTRAIT: "3/4",
  WIDE: "21/9",
  CLASSIC: "4/3",
  GOLDEN: "1.618/1",
};

// Common image size configurations
export const ImageSizes = {
  SMALL: "w-full sm:w-32 md:w-40",
  MEDIUM: "w-full sm:w-48 md:w-56",
  LARGE: "w-full sm:w-64 md:w-72",
  RESPONSIVE: "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
};
