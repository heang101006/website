"use client";
import Link from "next/link";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocation } from "@/context/LocationContext";
import { formatAddress } from "@/utils/locationUtils";

export function LocationSearchSection() {
  const { location, detailedLocation, isLoading, error, updateLocation } = useLocation();
  const router = useRouter();

  const handleLocationRefresh = () => {
    updateLocation();
  };

  // const handleSearch = (e) => {
  //   e.preventDefault();

  //   // Call the onSearch prop if provided (for any additional handling)
  //   if (onSearch) {
  //     onSearch(searchQuery);
  //   }

  //   // Navigate to services page with search query as parameter
  //   if (searchQuery.trim()) {
  //     const searchParams = new URLSearchParams({
  //       search: searchQuery.trim(),
  //       location: location !== "Detecting..." ? location : "",
  //     });

  //     router.push(`/services?${searchParams.toString()}`);
  //   } else {
  //     // Navigate to services page without filter if no search query
  //     router.push("/services");
  //   }
  // };

  return (
    <section className="py-6 sm:py-6 bg-gray-900">
      {/* Full-width border bar */}
      <div className="w-full border-b border-gray-800 ">
        <div className="w-full px-4 flex items-center justify-between flex-wrap">
            {/* Left: Location block */}
            <div className="flex items-center gap-3 sm:gap-4">
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <div className="flex-1">
                <p className="text-blue-400 font-semibold text-xs sm:text-sm uppercase tracking-wide">
                  Your location
                </p>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-2xl font-bold text-white">
                    {isLoading ? "Detecting..." : (
                      detailedLocation ? formatAddress(detailedLocation, 'detailed') : 
                      (location || "Location not detected")
                    )}
                  </h2>
                  <button
                    onClick={handleLocationRefresh}
                    disabled={isLoading}
                    className="text-blue-400 hover:text-blue-300 disabled:opacity-50 transition-colors"
                    title="Refresh location"
                  >
                    <svg
                      className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      />
                    </svg>
                  </button>
                </div>
                {error && (
                  <p className="text-red-400 text-xs mt-1">{error}</p>
                )}
              </div>
            </div>

            
          </div>
        </div>

      {/* Rest of section... */}
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Your other content here */}
      </div>
    </section>
  );
}
