"use client";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { LocationSearchSection } from "@/components/home/location-search-section";
import { ServicesCarouselSection } from "@/components/home/services-carousel-section";
import { PromotionsSection } from "@/components/home/promotions-section";
import { TrendingServicesSection } from "@/components/home/trending-services-section";
import { ProcessSection } from "@/components/home/process-section";

export default function HomePage() {
  const router = useRouter();

  const handleBookNow = (service) => {
    console.log("Booking service:", service);
    // Implement actual booking logic here
    // router.push(`/booking?serviceId=${service.id}`);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
      <Header activeLink="home" />
      
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <LocationSearchSection />
          <ServicesCarouselSection />
          <TrendingServicesSection
            onViewAll={() => router.push("/services?filter=popular")}
            onBookNow={handleBookNow}
          />
          <PromotionsSection
            onSeeAll={() => router.push("/services?filter=promotions")}
          />
          <ProcessSection />
        </div>
      </main>

      <Footer />
    </div>
  );
}