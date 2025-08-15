"use client";

import { useState, useEffect } from "react";
import { ServiceCard } from "@/components/services/service-card";
import { useRouter } from "next/navigation";
import { 
  calculateTrendingStatus, 
  updateTrendingStatusesInBackend 
} from "@/lib/trending-utils";

export function PromotionsSection({
  sectionHeader = "Promotion",
  title = "Special Offers For You",
  subtitle = "Limited-time discounts on essential services",
  onSeeAll,
  onBookNow,
}) {
  const router = useRouter();
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchPromotions() {
      try {
        setLoading(true);
        
        // Fetch all services and filter client-side for better control
        const res = await fetch(
          "http://localhost:1337/api/services?populate=*&pagination[limit]=50",
          { cache: "no-store" }
        );

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        console.log("Fetched services for promotions:", data);

        const serviceItems = data?.data ?? [];
        
        // Format services and fetch reviews for each
        const servicesWithReviews = await Promise.all(serviceItems.map(async (item) => {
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
              }
            }
          } catch (reviewError) {
            console.warn(`Failed to fetch reviews for service ${id}:`, reviewError);
          }

          const originalPrice = parseFloat(start_price || "0");
          const discountPercent = parseFloat(discount || "0");
          const discountedPrice = discountPercent > 0
            ? originalPrice * (1 - discountPercent / 100)
            : originalPrice;

          let imageUrl = "/fallback-icon.png";
          if (Array.isArray(image) && image.length > 0 && image[0].url) {
            imageUrl = image[0].url.startsWith("http")
              ? image[0].url
              : `http://localhost:1337${image[0].url}`;
          }

          let serviceType = "General Service";
          let category = "general";
          if (type_of_service?.name) {
            serviceType = type_of_service.name;
            category = serviceType.toLowerCase().replace(/\s+/g, "-");
          }

          let merchantName = "Unknown Merchant";
          if (merchant?.username) {
            merchantName = merchant.username;
          }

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
            category,
            serviceType,
            merchantName,
            createdAt,
          };
        }));

        // Filter and sort for promotions
        const eligiblePromotions = servicesWithReviews
          .filter(service => {
            // Include services with any discount OR high ratings (even without discounts)
            return service.discountPercent > 0 || 
                   (service.rating >= 4.5 && service.reviews >= 3) ||
                   service.isHotDeal;
          })
          .map(service => {
            // Calculate promotion score
            let promotionScore = 0;
            
            // Discount weight (0-40 points)
            promotionScore += service.discountPercent * 0.4;
            
            // Quality weight (0-30 points) - high quality services are also promotional
            promotionScore += (service.rating / 5) * 30;
            
            // Review credibility (0-20 points)
            promotionScore += Math.min(service.reviews * 2, 20);
            
            // Value for money (0-10 points) - lower prices get higher scores
            const priceScore = service.price > 0 ? Math.max(0, 10 - (service.price / 100)) : 0;
            promotionScore += priceScore;
            
            // Hot deal bonus
            if (service.isHotDeal) promotionScore += 15;
            
            return {
              ...service,
              promotionScore: Math.round(promotionScore * 10) / 10,
              // Update trending flags based on calculated criteria
              ...calculateTrendingStatus({
                ...service,
                promotionScore: Math.round(promotionScore * 10) / 10
              })
            };
          });

        // Sort by promotion score and take top 3
        const finalPromotions = eligiblePromotions
          .sort((a, b) => b.promotionScore - a.promotionScore)
          .slice(0, 3);

        console.log("Calculated promotional services:", finalPromotions.map(s => ({
          name: s.name,
          score: s.promotionScore,
          discount: s.discountPercent,
          rating: s.rating,
          reviews: s.reviews,
          price: s.price
        })));

        // Update trending statuses in the backend (async, don't wait for completion)
        updateTrendingStatusesInBackend(eligiblePromotions, "promotions")
          .catch(error => console.error("Failed to update trending statuses:", error));

        setPromotions(finalPromotions);
      } catch (error) {
        console.error("Error fetching promotions:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPromotions();
  }, []);

  function handleSeeAll() {
    router.push("/services?filter=promotions");
  }

  if (loading) {
    return (
      <section className="py-16 bg-gradient-to-br from-gray-800 to-gray-900 border-b border-gray-700">
        <div className="container mx-auto px-4 text-center">
          <div className="text-white">Loading promotions...</div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 bg-gradient-to-br from-gray-800 to-gray-900 border-b border-gray-700">
        <div className="container mx-auto px-4 text-center">
          <div className="text-red-400">Error loading promotions: {error}</div>
        </div>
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
          {promotions.length > 0 ? (
            promotions.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onBookService={onBookNow} // optional
              />
            ))
          ) : (
            <div className="col-span-full text-center">
              <p className="text-gray-400">No promotions available right now.</p>
            </div>
          )}
        </div>

        <div className="text-right">
          <button
            onClick={handleSeeAll}
            className="inline-flex items-center gap-2 text-blue-400 hover:text-white font-medium transition-colors group"
          >
            See All Promotions
            <svg
              className="w-4 h-4 transition-transform group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
