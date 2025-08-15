"use client";

import { useState, useEffect } from "react";
import { ServiceCard } from "@/components/services/service-card";
import { 
  calculateTrendingStatus, 
  updateTrendingStatusesInBackend 
} from "@/lib/trending-utils";

export function TrendingServicesSection({
  sectionHeader = "TRENDING NOW",
  title = "Most Popular Services",
  subtitle = "These services are in high demand this month",
  onViewAll,
  onBookNow,
}) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchTrendingServices() {
      try {
        setLoading(true);

        // Fetch all services without backend filters
        const res = await fetch(
          "http://localhost:1337/api/services?populate=*&pagination[limit]=50",
          { cache: "no-store" }
        );

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        console.log("Fetched all services for trending analysis:", data);

        const serviceItems = data?.data ?? [];
        
        // Format services and fetch reviews for each
        const servicesWithReviews = await Promise.all(serviceItems.map(async (item) => {
          // Destructure fields directly, no attributes nesting
          const {
            id,
            documentId,
            title,
            description,
            start_price,
            discount,
            duration,
            isPopular,
            isTopRated,
            isHotDeal,
            averageRating,
            image,
            type_of_service,
            merchant,
            createdAt,
          } = item;

          // Fetch reviews for this service
          let reviewCount = 0;
          let calculatedRating = parseFloat(averageRating || "0");
          let recentReviewCount = 0;
          
          try {
            const reviewRes = await fetch(
              `http://localhost:1337/api/service-reviews?filters[service][id][$eq]=${id}&pagination[limit]=1000`,
              { cache: "no-store" }
            );
            
            if (reviewRes.ok) {
              const reviewData = await reviewRes.json();
              const reviews = reviewData?.data ?? [];
              reviewCount = reviews.length;
              
              // Calculate average rating from actual reviews
              if (reviews.length > 0) {
                const totalRating = reviews.reduce((sum, review) => sum + (review.rating || 0), 0);
                calculatedRating = totalRating / reviews.length;
                
                // Count recent reviews (last 30 days)
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                recentReviewCount = reviews.filter(review => 
                  new Date(review.createdAt) > thirtyDaysAgo
                ).length;
              }
            }
          } catch (reviewError) {
            console.warn(`Failed to fetch reviews for service ${id}:`, reviewError);
          }

          // Price calculation
          const originalPrice = parseFloat(start_price || "0");
          const discountPercent = parseFloat(discount || "0");
          const discountedPrice =
            discountPercent > 0
              ? originalPrice * (1 - discountPercent / 100)
              : originalPrice;

          // Image handling
          let imageUrl = "/fallback-icon.png";
          if (Array.isArray(image) && image.length > 0 && image[0].url) {
            imageUrl = image[0].url.startsWith("http")
              ? image[0].url
              : `http://localhost:1337${image[0].url}`;
          }

          // Category and serviceType
          let serviceType = "General Service";
          let category = "general";
          if (type_of_service?.name) {
            serviceType = type_of_service.name;
            category = serviceType.toLowerCase().replace(/\s+/g, "-");
          }

          // Merchant info
          let merchantName = "Unknown Merchant";
          if (merchant?.username) {
            merchantName = merchant.username;
          }

          // Calculate service age (newer services get slight boost)
          const serviceAge = Math.floor((new Date() - new Date(createdAt)) / (1000 * 60 * 60 * 24)); // days
          const ageScore = Math.max(0, 1 - (serviceAge / 365)); // 1 for new, 0 for 1+ year old

          return {
            id,
            documentId,
            name: title || "Unknown Service",
            description: description || "No description available",
            price: originalPrice,
            discountedPrice,
            discountPercent,
            duration: duration || "1 hour",
            image: imageUrl,
            isPopular: Boolean(isPopular),
            isTopRated: Boolean(isTopRated),
            isHotDeal: Boolean(isHotDeal),
            averageRating: Math.round(calculatedRating * 10) / 10,
            rating: Math.round(calculatedRating * 10) / 10,
            reviews: reviewCount,
            recentReviewCount,
            serviceAge,
            ageScore,
            category,
            serviceType,
            merchantName,
            createdAt,
          };
        }));

        // Calculate trending scores for each service
        const servicesWithTrendingScores = servicesWithReviews.map(service => {
          // Trending Score Algorithm (0-100)
          let trendingScore = 0;

          // 1. Rating Score (0-30 points): Higher ratings = more trending
          const ratingScore = (service.rating / 5) * 30;
          trendingScore += ratingScore;

          // 2. Review Volume Score (0-25 points): More reviews = more popular
          const reviewVolumeScore = Math.min(service.reviews * 2, 25);
          trendingScore += reviewVolumeScore;

          // 3. Recent Activity Score (0-20 points): Recent reviews = trending now
          const recentActivityScore = Math.min(service.recentReviewCount * 4, 20);
          trendingScore += recentActivityScore;

          // 4. Discount Score (0-15 points): Higher discounts = more attractive
          const discountScore = (service.discountPercent / 100) * 15;
          trendingScore += discountScore;

          // 5. Newness Score (0-10 points): Newer services get slight boost
          const newnessScore = service.ageScore * 10;
          trendingScore += newnessScore;

          // 6. Backend flags bonus (if any exist)
          if (service.isPopular) trendingScore += 5;
          if (service.isTopRated) trendingScore += 5;
          if (service.isHotDeal) trendingScore += 5;

          return {
            ...service,
            trendingScore: Math.round(trendingScore * 10) / 10,
            // Update trending flags based on calculated criteria
            ...calculateTrendingStatus({
              ...service,
              trendingScore: Math.round(trendingScore * 10) / 10
            })
          };
        });

        // Sort by trending score and take top 3
        const trendingServices = servicesWithTrendingScores
          .sort((a, b) => b.trendingScore - a.trendingScore)
          .slice(0, 3);

        console.log("Calculated trending services:", trendingServices.map(s => ({
          name: s.name,
          score: s.trendingScore,
          rating: s.rating,
          reviews: s.reviews,
          recentReviews: s.recentReviewCount,
          discount: s.discountPercent
        })));

        // Update trending statuses in the backend (async, don't wait for completion)
        updateTrendingStatusesInBackend(servicesWithTrendingScores, "trending")
          .catch(error => console.error("Failed to update trending statuses:", error));

        setServices(trendingServices);
      } catch (error) {
        console.error("Error fetching trending services:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchTrendingServices();
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-gray-900 border-b border-gray-800">
        <div className="container mx-auto px-4 text-center">
          <div className="text-white">Loading trending services...</div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 bg-gray-900 border-b border-gray-800">
        <div className="container mx-auto px-4 text-center">
          <div className="text-red-400">Error loading services: {error}</div>
        </div>
      </section>
    );
  }

  if (!services.length) {
    return (
      <section className="py-16 bg-gray-900 text-center text-white">
        <p>No trending services available at the moment.</p>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gradient-to-br from-gray-800 to-gray-900 border-b border-gray-700">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-blue-400 font-semibold text-sm uppercase tracking-wide mb-2">{sectionHeader}</p>
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">{title}</h2>
          <p className="text-gray-400 text-lg">{subtitle}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} onBookService={onBookNow} />
          ))}
        </div>

        <div className="text-right">
          <button
            onClick={onViewAll}
            className="inline-flex items-center gap-2 text-blue-400 hover:text-white font-medium transition-colors group"
          >
            View All Trending Services
            <svg
              className="w-4 h-4 transition-transform group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
