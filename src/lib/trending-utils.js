/**
 * Trending Service Utilities
 * Client-side logic to determine trending services without backend dependencies
 */

/**
 * Calculate trending score for a service
 * @param {Object} service - Service object with rating, reviews, etc.
 * @param {Object} options - Configuration options
 * @returns {number} Trending score (0-100)
 */
export function calculateTrendingScore(service, options = {}) {
  const {
    ratingWeight = 30,      // Weight for rating score (0-30)
    reviewWeight = 25,      // Weight for total reviews (0-25)
    recentWeight = 20,      // Weight for recent activity (0-20)
    discountWeight = 15,    // Weight for discounts (0-15)
    newnessWeight = 10,     // Weight for service age (0-10)
    flagBonus = 5,          // Bonus for backend flags
  } = options;

  let trendingScore = 0;

  // 1. Rating Score: Higher ratings = more trending
  const ratingScore = (service.rating / 5) * ratingWeight;
  trendingScore += ratingScore;

  // 2. Review Volume Score: More reviews = more popular
  const reviewVolumeScore = Math.min(service.reviews * 2, reviewWeight);
  trendingScore += reviewVolumeScore;

  // 3. Recent Activity Score: Recent reviews = trending now
  const recentActivityScore = Math.min((service.recentReviewCount || 0) * 4, recentWeight);
  trendingScore += recentActivityScore;

  // 4. Discount Score: Higher discounts = more attractive
  const discountScore = ((service.discountPercent || 0) / 100) * discountWeight;
  trendingScore += discountScore;

  // 5. Newness Score: Newer services get slight boost
  const newnessScore = (service.ageScore || 0) * newnessWeight;
  trendingScore += newnessScore;

  // 6. Backend flags bonus (if any exist)
  if (service.isPopular) trendingScore += flagBonus;
  if (service.isTopRated) trendingScore += flagBonus;
  if (service.isHotDeal) trendingScore += flagBonus;

  return Math.round(trendingScore * 10) / 10;
}

/**
 * Calculate service age score (newer = higher score)
 * @param {string} createdAt - Service creation date
 * @returns {number} Age score (0-1)
 */
export function calculateAgeScore(createdAt) {
  if (!createdAt) return 0;
  
  const serviceAge = Math.floor((new Date() - new Date(createdAt)) / (1000 * 60 * 60 * 24)); // days
  return Math.max(0, 1 - (serviceAge / 365)); // 1 for new, 0 for 1+ year old
}

/**
 * Count recent reviews (within specified days)
 * @param {Array} reviews - Array of review objects
 * @param {number} days - Number of days to look back (default: 30)
 * @returns {number} Count of recent reviews
 */
export function countRecentReviews(reviews, days = 30) {
  if (!Array.isArray(reviews)) return 0;
  
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return reviews.filter(review => 
    review.createdAt && new Date(review.createdAt) > cutoffDate
  ).length;
}

/**
 * Get trending services from a list of services
 * @param {Array} services - Array of service objects
 * @param {Object} options - Configuration options
 * @returns {Array} Sorted array of trending services
 */
export function getTrendingServices(services, options = {}) {
  const {
    limit = 6,
    minRating = 0,
    minReviews = 0,
    ...scoreOptions
  } = options;

  return services
    .filter(service => 
      service.rating >= minRating && 
      service.reviews >= minReviews
    )
    .map(service => ({
      ...service,
      trendingScore: calculateTrendingScore(service, scoreOptions)
    }))
    .sort((a, b) => b.trendingScore - a.trendingScore)
    .slice(0, limit);
}

/**
 * Alternative trending algorithms
 */

/**
 * Simple popularity-based trending (rating * review count)
 * @param {Array} services - Array of service objects
 * @param {number} limit - Number of services to return
 * @returns {Array} Trending services
 */
export function getPopularityTrending(services, limit = 6) {
  return services
    .map(service => ({
      ...service,
      popularityScore: service.rating * Math.log(service.reviews + 1)
    }))
    .sort((a, b) => b.popularityScore - a.popularityScore)
    .slice(0, limit);
}

/**
 * Discount-based trending (highest discounts first)
 * @param {Array} services - Array of service objects
 * @param {number} limit - Number of services to return
 * @returns {Array} Trending services
 */
export function getDiscountTrending(services, limit = 6) {
  return services
    .filter(service => service.discountPercent > 0)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, limit);
}

/**
 * Recent activity trending (most recently reviewed)
 * @param {Array} services - Array of service objects
 * @param {number} limit - Number of services to return
 * @returns {Array} Trending services
 */
export function getRecentActivityTrending(services, limit = 6) {
  return services
    .filter(service => service.recentReviewCount > 0)
    .sort((a, b) => b.recentReviewCount - a.recentReviewCount)
    .slice(0, limit);
}

/**
 * Quality trending (high rating + sufficient reviews)
 * @param {Array} services - Array of service objects
 * @param {number} limit - Number of services to return
 * @returns {Array} Trending services
 */
export function getQualityTrending(services, limit = 6) {
  return services
    .filter(service => service.rating >= 4.0 && service.reviews >= 5)
    .sort((a, b) => {
      // Weighted score: rating * log(reviews)
      const scoreA = a.rating * Math.log(a.reviews + 1);
      const scoreB = b.rating * Math.log(b.reviews + 1);
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

// Import API services for backend updates
import { batchUpdateTrendingStatuses } from './api-services';

/**
 * Calculate trending status flags based on service metrics
 * @param {Object} service - Service object with metrics
 * @returns {Object} Trending status flags
 */
export function calculateTrendingStatus(service) {
  const trendingData = {
    isPopular: false,
    isTopRated: false,
    isHotDeal: false,
    averageRating: service.rating || 0
  };

  // Criteria for isTopRated: rating >= 4.0 and at least 5 reviews
  if (service.rating >= 4.0 && service.reviews >= 5) {
    trendingData.isTopRated = true;
  }

  // Criteria for isHotDeal: discount >= 20% and good rating (>= 3.5)
  if (service.discountPercent >= 20 && service.rating >= 3.5) {
    trendingData.isHotDeal = true;
  }

  // Criteria for isPopular: high score or many recent reviews
  const scoreThreshold = service.trendingScore ? 60 : service.promotionScore ? 50 : 0;
  const currentScore = service.trendingScore || service.promotionScore || 0;
  
  if (currentScore >= scoreThreshold || service.recentReviewCount >= 5) {
    trendingData.isPopular = true;
  }

  return trendingData;
}

/**
 * Calculate promotion score for a service
 * @param {Object} service - Service object with all metrics
 * @returns {number} Promotion score (0-100+)
 */
export function calculatePromotionScore(service) {
  let promotionScore = 0;

  // Discount contribution (up to 40 points for 100% discount)
  promotionScore += (service.discountPercent || 0) * 0.4;

  // Rating contribution (up to 30 points for 5-star rating)
  promotionScore += (service.rating / 5) * 30;

  // Review volume contribution (up to 20 points)
  promotionScore += Math.min(service.reviews * 2, 20);

  // Price affordability (lower prices get slight boost, up to 10 points)
  const priceScore = service.price > 0 ? Math.max(0, 10 - (service.price / 100)) : 0;
  promotionScore += priceScore;

  // Hot deal bonus
  if (service.isHotDeal) promotionScore += 15;

  return Math.round(promotionScore * 10) / 10;
}

/**
 * Update trending statuses in the backend for multiple services
 * @param {Array} services - Array of services with calculated scores
 * @param {string} context - Context for logging (e.g., "trending", "promotions")
 * @returns {Promise} Result of batch update operation
 */
export async function updateTrendingStatusesInBackend(services, context = "services") {
  try {
    // Filter out services without valid IDs
    const validServices = services.filter(service => {
      const hasValidId = service.documentId || service.id;
      if (!hasValidId) {
        console.warn(`Service "${service.name || 'Unknown'}" has no valid ID, skipping update`);
      }
      return hasValidId;
    });

    const updateData = validServices.map(service => ({
      id: service.documentId || service.id, // Use documentId for Strapi v4, fallback to id
      trendingData: calculateTrendingStatus(service),
      serviceName: service.name || service.title || 'Unknown' // For debugging
    }));

    console.log(`Preparing to update ${updateData.length} ${context} with trending statuses`);
    
    if (updateData.length === 0) {
      console.warn(`No valid services to update for ${context}`);
      return { results: [], errors: [] };
    }

    const result = await batchUpdateTrendingStatuses(updateData);
    
    if (result.errors.length > 0) {
      console.warn(`Some trending status updates failed for ${context}:`, result.errors);
    }
    
    console.log(`Successfully updated trending status for ${result.results.length} ${context}`);
    return result;
  } catch (error) {
    console.error(`Error updating trending statuses for ${context}:`, error);
    throw error;
  }
}
