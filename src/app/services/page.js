"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ServiceHeader } from "@/components/services/service-header";
import { ServiceGrid } from "@/components/services/service-grid";
import { useSearchParams } from "next/navigation";
import { ServiceCombinedFilters } from "@/components/services/service-combined-filters";

export default function ServicesPage() {
  const searchParams = useSearchParams();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentFilter, setCurrentFilter] = useState("all");
  const [currentSort, setCurrentSort] = useState("rating");
  const [showFilters, setShowFilters] = useState(false);

  const searchQuery = searchParams.get("search")?.toLowerCase().trim() || "";
  const categoryParam = searchParams.get("category");
  const filterParam = searchParams.get("filter");

  useEffect(() => {
  async function loadServices() {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        'http://localhost:1337/api/services?populate=*',
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch services: ${response.status}`);
      }

      const result = await response.json();
      console.log("Raw API response:", result);


      // Fetch review counts for each service in parallel
      const transformedServices = await Promise.all(result.data.map(async (item) => {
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
          merchant
        } = item;

        // Price calculations
        const originalPrice = parseFloat(start_price || "0");
        const discountPercent = parseFloat(discount || "0");
        const discountedPrice = discountPercent > 0 
          ? originalPrice * (1 - discountPercent / 100) 
          : null;

        // Image handling
        let imageUrl = "/fallback-icon.png";
        if (Array.isArray(image) && image.length > 0 && image[0].url) {
          imageUrl = image[0].url.startsWith('http')
            ? image[0].url
            : `http://localhost:1337${image[0].url}`;
        }

        // Category handling
        let serviceType = "General Service";
        let category = "general";
        if (type_of_service?.name) {
          serviceType = type_of_service.name;
          category = serviceType.toLowerCase().replace(/\s+/g, '-');
        }

        // Merchant handling
        let merchantName = "Unknown Merchant";
        if (merchant?.username) {
          merchantName = merchant.username;
        }

        // Fetch review count for this service
        let reviewCount = 0;
        try {
          const reviewRes = await fetch(
            `http://localhost:1337/api/service-reviews?filters[service][id][$eq]=${id}`
          );
          if (reviewRes.ok) {
            const reviewData = await reviewRes.json();
            reviewCount = Array.isArray(reviewData.data) ? reviewData.data.length : 0;
          }
        } catch (e) {
          reviewCount = 0;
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
          averageRating: parseFloat(averageRating || "0"),
          rating: parseFloat(averageRating || "0"),
          reviews: reviewCount,
          category,
          serviceType,
          merchantName,
          distance: Math.floor(Math.random() * 10) + 1,
        };
      }));

      setServices(transformedServices);
      console.log("Transformed services:", transformedServices);

    } catch (err) {
      console.error("Error loading services:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  loadServices();
}, []);

  useEffect(() => {
    if (!loading) {
      const storedCategory = sessionStorage.getItem("preselectedCategory");

      if (storedCategory) {
        setSelectedCategory(storedCategory);
        sessionStorage.removeItem("preselectedCategory");
      } else if (categoryParam) {
        setSelectedCategory(categoryParam);
      } else {
        setSelectedCategory("all");
      }

      if (filterParam) {
        setCurrentFilter(filterParam);
      } else {
        setCurrentFilter("all");
      }
    }
  }, [loading, filterParam, categoryParam]);

  const getFilteredServices = () => {
    let filtered = services;

    // Apply category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(s => s.category === selectedCategory);
    }

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        s => s.name.toLowerCase().includes(searchQuery) ||
             s.description.toLowerCase().includes(searchQuery)
      );
    }

    // Apply special filters
    if (currentFilter !== "all") {
      switch (currentFilter) {
        case "popular":
          filtered = filtered.filter(s => s.isPopular);
          break;
        case "promotions":
          filtered = filtered.filter(s => s.discountPercent > 0);
          break;
      }
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (currentSort) {
        case "price-low":
          return (a.discountedPrice || a.price) - (b.discountedPrice || b.price);
        case "price-high":
          return (b.discountedPrice || b.price) - (a.discountedPrice || a.price);
        case "rating":
          return b.rating - a.rating;
        case "reviews":
          return b.reviews - a.reviews;
        default:
          return 0;
      }
    });

    return filtered;
  };

  const filteredServices = getFilteredServices();
  
  // Generate dynamic category options
  const dynamicCategoryOptions = [
    { value: "all", label: "All Categories", count: services.length },
    ...Array.from(new Set(services.map(s => s.category)))
      .filter(c => c !== "general")
      .map(category => ({
        value: category,
        label: category.replace(/-/g, ' '),
        count: services.filter(s => s.category === category).length
      }))
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
        <Header activeLink="services" />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-white text-xl mb-4">Loading services...</div>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
        <Header activeLink="services" />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="text-red-400 text-xl mb-4">Error loading services</div>
            <div className="text-gray-400 mb-4 text-sm">{error}</div>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg"
            >
              Try Again
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
      <Header activeLink="services" />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-5 py-6 sm:py-8">
        <div className="flex justify-between items-center mb-6 flex-col sm:flex-row gap-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>
          <ServiceHeader />
        </div>

        {showFilters && (
          <ServiceCombinedFilters
            selectedCategory={selectedCategory}
            currentFilter={currentFilter}
            currentSort={currentSort}
            onCategoryChange={setSelectedCategory}
            onFilterChange={setCurrentFilter}
            onSortChange={setCurrentSort}
            categoryOptions={dynamicCategoryOptions}
          />
        )}

        <div className="mb-6">
          <div className="text-gray-400">
            Showing {filteredServices.length} services
            {selectedCategory !== "all" && ` in ${selectedCategory.replace(/-/g, ' ')}`}
          </div>
        </div>

        <ServiceGrid services={filteredServices} />

        {filteredServices.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-4">No services found</div>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setCurrentFilter("all");
              }}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg"
            >
              Reset Filters
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}