"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export function ServicesCarouselSection({ sectionHeader = "Services" }) {
  const router = useRouter();
  const [services, setServices] = useState([]);
  const [activeService, setActiveService] = useState(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollRef = useRef(null);

  const checkScrollPosition = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  const scrollLeft = () => {
    if (scrollRef.current) {
      const scrollAmount = 280; // Card width (256px) + gap (24px)
      scrollRef.current.scrollBy({ 
        left: -scrollAmount, 
        behavior: "smooth" 
      });
      // Check scroll position after animation
      setTimeout(checkScrollPosition, 300);
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      const scrollAmount = 280; // Card width (256px) + gap (24px)
      scrollRef.current.scrollBy({ 
        left: scrollAmount, 
        behavior: "smooth" 
      });
      // Check scroll position after animation
      setTimeout(checkScrollPosition, 300);
    }
  };

  useEffect(() => {
    async function fetchServices() {
      try {
        const res = await fetch(
          "http://localhost:1337/api/type-of-services?populate=icon",
          { cache: "no-store" }
        );

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        const serviceItems = data?.data ?? [];

        const formatted = data.data.map((item) => {
          const rawName = item.name || "Unknown Service";

          // Safely build category slug
          const category = rawName
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '');

          // Handle icon image
          let iconUrl = "/default-service-icon.png"; // Ensure this file exists in /public
          if (item.icon?.url) {
            iconUrl = `http://localhost:1337${item.icon.url}`;
          } else if (item.icon?.formats?.thumbnail?.url) {
            iconUrl = `http://localhost:1337${item.icon.formats.thumbnail.url}`;
          }

          return {
            id: item.id,
            name: rawName,
            description: "", // optional
            icon: iconUrl,
            category,
          };
        });

        setServices(formatted);
        if (formatted.length > 0) {
          setActiveService(formatted[0].id);
        }
      } catch (error) {
        console.error("Error fetching services:", error);
      }
    }

    fetchServices();
  }, []);

  // Check scroll position when services are loaded and on window resize
  useEffect(() => {
    if (services.length > 0) {
      // Initial check
      setTimeout(checkScrollPosition, 100);
      
      // Add scroll event listener
      const scrollContainer = scrollRef.current;
      if (scrollContainer) {
        scrollContainer.addEventListener('scroll', checkScrollPosition);
        
        // Check on window resize
        const handleResize = () => setTimeout(checkScrollPosition, 100);
        window.addEventListener('resize', handleResize);
        
        return () => {
          scrollContainer.removeEventListener('scroll', checkScrollPosition);
          window.removeEventListener('resize', handleResize);
        };
      }
    }
  }, [services]);

  const handleServiceClick = (service) => {
    sessionStorage.setItem("preselectedCategory", service.category);
    router.push("/services");

  };

  return (
    <section className="py-6 sm:py-0 bg-gray-900">
      <div className="container mx-auto px-4">
        <div className="w-full px-4 flex items-center justify-between flex-wrap">
          <p className="text-blue-400 font-semibold text-sm uppercase tracking-wide mb-4 sm:mb-1">
            {sectionHeader}
          </p>
          <Link href="/services" className="shrink-0">
            <button className="border-2 border-blue-500 text-white hover:bg-blue-500/10 px-6 py-3 rounded-md transition-all duration-300 hover:-translate-y-1">
              Our Services
            </button>
          </Link>
        </div>

        <div className="relative">
          {canScrollLeft && (
            <button
              onClick={scrollLeft}
              className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-gray-800/95 backdrop-blur-sm border border-gray-600 rounded-full items-center justify-center hover:bg-gray-700 hover:border-blue-500 transition-all duration-300 shadow-lg -ml-5"
              aria-label="Scroll left"
            >
              <svg
                className="w-4 h-4 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
          )}

          {canScrollRight && (
            <button
              onClick={scrollRight}
              className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-gray-800/95 backdrop-blur-sm border border-gray-600 rounded-full items-center justify-center hover:bg-gray-700 hover:border-blue-500 transition-all duration-300 shadow-lg -mr-5"
              aria-label="Scroll right"
            >
              <svg
                className="w-4 h-4 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          )}

          <div
            ref={scrollRef}
            className="flex gap-4 sm:gap-6 overflow-x-auto scrollbar-hide scroll-smooth py-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {services.map((service) => (
              <div
                key={service.id}
                onClick={() => handleServiceClick(service)}
                className={`flex-shrink-0 w-48 sm:w-64 bg-gray-800 rounded-lg p-4 sm:p-6 text-center border cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                  activeService === service.id
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-gray-700 hover:border-blue-500"
                }`}
              >
                <Image
                  src={service.icon}
                  alt={service.name}
                  className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full mx-auto mb-4 sm:mb-6 object-cover ${
                    activeService === service.id
                      ? "ring-2 ring-blue-500"
                      : "ring-1 ring-blue-500/30"
                  }`}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/fallback-icon.png";
                  }}
                />
                <h4 className="text-base sm:text-lg font-medium text-white mb-2 sm:mb-3">
                  {service.name}
                </h4>
                <p className="text-gray-400 text-xs sm:text-sm">
                  {service.description || "Professional service"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}