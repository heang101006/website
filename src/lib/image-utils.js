/**
 * Image utility functions for consistent image handling across the application
 */

// Base URL for Strapi media
const STRAPI_BASE_URL = "http://localhost:1337";
const DEFAULT_FALLBACK = "/fallback-icon.png";

/**
 * Process image URL from Strapi or external source
 * @param {string|object|array} imageData - Image data from API
 * @param {string} fallback - Fallback image path
 * @returns {string} Processed image URL
 */
export function processImageUrl(imageData, fallback = DEFAULT_FALLBACK) {
  try {
    // Handle null/undefined
    if (!imageData) return fallback;

    // Handle string URL (direct URL)
    if (typeof imageData === 'string') {
      return imageData.startsWith('http') ? imageData : `${STRAPI_BASE_URL}${imageData}`;
    }

    // Handle array of images (take first one)
    if (Array.isArray(imageData) && imageData.length > 0) {
      const firstImage = imageData[0];
      return processImageUrl(firstImage, fallback);
    }

    // Handle object with url property
    if (imageData && typeof imageData === 'object' && imageData.url) {
      return imageData.url.startsWith('http') 
        ? imageData.url 
        : `${STRAPI_BASE_URL}${imageData.url}`;
    }

    return fallback;
  } catch (error) {
    console.warn('Error processing image URL:', error);
    return fallback;
  }
}

/**
 * Extract multiple images from Strapi image array
 * @param {array} imageArray - Array of image objects from Strapi
 * @param {string} fallback - Fallback image path
 * @returns {array} Array of processed image objects
 */
export function processImageArray(imageArray, fallback = DEFAULT_FALLBACK) {
  if (!Array.isArray(imageArray) || imageArray.length === 0) {
    return [{ url: fallback, alt: "Service image" }];
  }

  return imageArray.map((img, index) => ({
    url: processImageUrl(img, fallback),
    alt: img.alternativeText || img.alt || `Image ${index + 1}`,
    caption: img.caption || "",
  }));
}

/**
 * Generate responsive image sizes for different breakpoints
 * @param {object} config - Configuration object
 * @returns {string} Sizes attribute string
 */
export function generateImageSizes(config = {}) {
  const {
    mobile = "100vw",
    tablet = "50vw", 
    desktop = "33vw",
    large = "25vw"
  } = config;

  return `(max-width: 640px) ${mobile}, (max-width: 768px) ${tablet}, (max-width: 1024px) ${desktop}, ${large}`;
}

/**
 * Image optimization configurations for different use cases
 */
export const ImageConfigs = {
  // Service cards in grid
  SERVICE_CARD: {
    aspectRatio: "4/3",
    objectFit: "cover",
    rounded: true,
    sizes: generateImageSizes({ mobile: "100vw", tablet: "50vw", desktop: "33vw" }),
    className: "group-hover:scale-105 transition-transform duration-300"
  },

  // Profile images (circular)
  PROFILE: {
    aspectRatio: "1/1",
    objectFit: "cover",
    rounded: true,
    className: "border-2 border-gray-600"
  },

  // Hero/banner images
  HERO: {
    aspectRatio: "21/9",
    objectFit: "cover",
    sizes: "100vw",
    priority: true
  },

  // Thumbnail images
  THUMBNAIL: {
    aspectRatio: "4/3",
    objectFit: "cover",
    sizes: generateImageSizes({ mobile: "20vw", tablet: "15vw", desktop: "10vw" })
  },

  // Gallery images
  GALLERY: {
    aspectRatio: "16/9",
    objectFit: "cover",
    sizes: generateImageSizes({ mobile: "100vw", tablet: "50vw", desktop: "50vw" }),
    className: "cursor-pointer hover:opacity-90 transition-opacity"
  },

  // Merchant profile images
  MERCHANT: {
    aspectRatio: "1/1",
    objectFit: "cover",
    rounded: true,
    className: "border-2 border-gray-600 group-hover:border-blue-400 transition-colors"
  }
};

/**
 * Get optimized image configuration for specific use case
 * @param {string} type - Type of image (SERVICE_CARD, PROFILE, etc.)
 * @param {object} overrides - Configuration overrides
 * @returns {object} Image configuration object
 */
export function getImageConfig(type = 'SERVICE_CARD', overrides = {}) {
  const config = ImageConfigs[type] || ImageConfigs.SERVICE_CARD;
  return { ...config, ...overrides };
}

/**
 * Validate image file before upload
 * @param {File} file - File object
 * @param {object} options - Validation options
 * @returns {object} Validation result
 */
export function validateImageFile(file, options = {}) {
  const {
    maxSize = 5 * 1024 * 1024, // 5MB default
    allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    minWidth = 100,
    minHeight = 100
  } = options;

  const errors = [];

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    errors.push(`File type ${file.type} is not allowed. Allowed types: ${allowedTypes.join(', ')}`);
  }

  // Check file size
  if (file.size > maxSize) {
    errors.push(`File size ${(file.size / 1024 / 1024).toFixed(2)}MB exceeds maximum ${(maxSize / 1024 / 1024).toFixed(2)}MB`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    file
  };
}

/**
 * Generate placeholder image URL with text
 * @param {object} options - Placeholder options
 * @returns {string} Placeholder image URL
 */
export function generatePlaceholder(options = {}) {
  const {
    width = 400,
    height = 300,
    text = 'No Image',
    bgColor = 'gray',
    textColor = 'white'
  } = options;

  return `https://via.placeholder.com/${width}x${height}/${bgColor}/${textColor}?text=${encodeURIComponent(text)}`;
}
