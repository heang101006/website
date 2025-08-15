"use client";

import { useState, useEffect } from "react";
import { fetchDynamicStats } from "@/lib/dynamic-stats";

const defaultStats = [
  { number: "100+", label: "Professionals" },
  { number: "120+", label: "Expert Technicians" },
  { number: "570+", label: "Service Delivered" },
  { number: "98%", label: "Satisfaction Rate" },
];

function formatNumber(num) {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K+";
  }
  return num + "+";
}

export function StatsSection({ 
  useDynamicData = true, 
  stats = defaultStats 
}) {
  const [dynamicStats, setDynamicStats] = useState(stats);
  const [isLoading, setIsLoading] = useState(useDynamicData);

  useEffect(() => {
    if (!useDynamicData) {
      setIsLoading(false);
      return;
    }

    const loadDynamicStats = async () => {
      try {
        setIsLoading(true);
        const apiStats = await fetchDynamicStats();
        
        const formattedStats = [
          { 
            number: formatNumber(apiStats.totalMerchants), 
            label: "Service Providers",
            value: apiStats.totalMerchants
          },
          { 
            number: formatNumber(apiStats.totalServices), 
            label: "Available Services",
            value: apiStats.totalServices
          },
          { 
            number: formatNumber(apiStats.completedBookings), 
            label: "Completed Bookings",
            value: apiStats.completedBookings
          },
          { 
            number: `${apiStats.averageRating}/5`, 
            label: "Average Rating",
            value: apiStats.averageRating
          },
        ];
        
        setDynamicStats(formattedStats);
      } catch (error) {
        console.error("Error loading dynamic stats:", error);
        // Keep default stats on error
      } finally {
        setIsLoading(false);
      }
    };

    loadDynamicStats();
  }, [useDynamicData]);
  return (
    <section className="py-12 sm:py-16 bg-gray-800 border-b border-gray-700">
      <div className="container mx-auto px-4">
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-5xl mx-auto">
            {[...Array(4)].map((_, index) => (
              <div
                key={index}
                className="bg-gray-700 border border-gray-600 text-center rounded-lg p-4 sm:p-6 animate-pulse"
              >
                <div className="h-8 sm:h-10 bg-gray-600 rounded mb-2"></div>
                <div className="h-4 bg-gray-600 rounded w-3/4 mx-auto"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-5xl mx-auto">
            {dynamicStats.map((stat, index) => (
              <div
                key={index}
                className="bg-gray-700 border border-gray-600 hover:border-blue-500 text-center rounded-lg p-4 sm:p-6 transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-blue-400 mb-2 group-hover:text-blue-300 transition-colors">
                  {stat.number}
                </div>
                <div className="text-gray-400 text-sm sm:text-base group-hover:text-gray-300 transition-colors">
                  {stat.label}
                </div>
                {useDynamicData && stat.value && (
                  <div className="text-xs text-gray-500 mt-1">
                    Live: {stat.value}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        
        {useDynamicData && !isLoading && (
          <div className="text-center mt-6">
            <p className="text-gray-500 text-xs">
              <svg className="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Real-time platform statistics
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
