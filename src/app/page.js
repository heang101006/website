"use client"; // Required for client components with hooks (Next 13+)

import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { HeroHomeSection } from "@/components/home/hero-home-section";
import { LocationSearchSection } from "@/components/home/location-search-section";
import { ServicesCarouselSection } from "@/components/home/services-carousel-section";
import { PromotionsSection } from "@/components/home/promotions-section";
import { TrendingServicesSection } from "@/components/home/trending-services-section";
import { ProcessSection } from "@/components/home/process-section";
import { TestimonialsHomeSection } from "@/components/home/testimonials-home-section";
import { BlogHomeSection } from "@/components/home/blog-home-section";

// Import your services data constants
import { ALL_SERVICES } from "@/lib/services-data";

export default function HomePage() {
  const router = useRouter();

  // Event handlers (for buttons and interaction)
  const handleSearch = (query) => {
    console.log("Search query:", query);
  };

  const handleServicesClick = () => {
    console.log("Services clicked");
  };

  const handleSeeAllPromotions = () => {
    console.log("See all promotions clicked");
  };

  const handleViewAllTrending = () => {
    console.log("View all trending clicked");
  };

  const handleBookNow = (service) => {
    console.log("Book now clicked for:", service);
  };
  // For PromotionsSection on Home page, filter promotions only
  const promotionServices = ALL_SERVICES.filter(
    (service) => service.discountPercent > 0
  );

  // Filter trending services (with a clear variable name)
  const trendingServices = ALL_SERVICES.filter(
    (service) => service.isPopular || service.isTopRated || service.isHotDeal
  ).slice(0, 3); // Limit to top 3

  // Debug logs to verify data correctness
  console.log("ALL_SERVICES length:", ALL_SERVICES.length);
  console.log(
    "Any trending services? ",
    ALL_SERVICES.some((s) => s.isPopular || s.isTopRated || s.isHotDeal)
  );
  console.log("Filtered trendingServices:", trendingServices);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <Header activeLink="home" />

      <LocationSearchSection onSearch={handleSearch} />

      <ServicesCarouselSection />

      <TrendingServicesSection
        services={trendingServices}
        onViewAll={() => router.push("/services?filter=popular")}
      />

      <PromotionsSection
        services={promotionServices}
        onSeeAll={() => router.push("/services?filter=promotion")}
      />

      <ProcessSection />

      <TestimonialsHomeSection />

      <BlogHomeSection />

      <Footer />
    </div>
  );
}
