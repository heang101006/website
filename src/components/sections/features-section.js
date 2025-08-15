"use client";

import { useState, useEffect } from "react";
import { fetchDynamicStats, generateDynamicFeatures, getFeatureIcon } from "@/lib/dynamic-stats";

const defaultFeatures = [
  {
    title: "Certified and experienced technicians",
    description:
      "Our certified and experienced technicians are committed to delivering top-notch service with precision and care. Trust FixinMoto for expert repairs, maintenance, and advice every time.",
    icon: "providers"
  },
  {
    title: "Transparent pricing with no hidden charges",
    description:
      "At Fixie, we believe in honest, upfront pricing with no hidden fees. What you see is what you pay guaranteeing peace of mind with every service.",
    icon: "satisfaction"
  },
  {
    title: "Advanced tools and diagnostic equipment",
    description:
      "We use the latest tools and diagnostic equipment to ensure accurate assessments and efficient repairs, so your vehicle gets the best care possible.",
    icon: "services"
  },
  {
    title: "Fast, reliable service you can trust",
    description:
      "Experience fast, reliable service at FixinMoto, where we get you back on the road quickly without compromising on quality or safety.",
    icon: "rating"
  },
];

export function FeaturesSection({
  sectionHeader = "Why Choose Us",
  title = "Your Go-To Platform for Reliable Fixing Services",
  useDynamicData = true,
  features = defaultFeatures,
}) {
  const [dynamicFeatures, setDynamicFeatures] = useState(features);
  const [isLoading, setIsLoading] = useState(useDynamicData);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!useDynamicData) {
      setIsLoading(false);
      return;
    }

    const loadDynamicData = async () => {
      try {
        setIsLoading(true);
        const stats = await fetchDynamicStats();
        const generatedFeatures = generateDynamicFeatures(stats);
        setDynamicFeatures(generatedFeatures);
        setError(null);
      } catch (err) {
        console.error("Error loading dynamic features:", err);
        setError(err.message);
        // Fallback to default features with updated icons
        setDynamicFeatures(defaultFeatures);
      } finally {
        setIsLoading(false);
      }
    };

    loadDynamicData();
  }, [useDynamicData]);
  return (
    <section className="py-12 sm:py-16 bg-gray-900 border-b border-gray-800">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-4xl mx-auto mb-8 sm:mb-12">
          <p className="text-blue-400 font-semibold text-sm uppercase tracking-wide mb-2">
            {sectionHeader}
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
            {title}
          </h2>
          {error && (
            <p className="text-yellow-400 text-sm mt-2">
              Showing static data due to connection issues
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 max-w-6xl mx-auto">
            {[...Array(4)].map((_, index) => (
              <div
                key={index}
                className="bg-gray-800 border border-gray-700 rounded-lg p-4 sm:p-6 animate-pulse"
              >
                <div className="flex gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-700 rounded-full flex-shrink-0"></div>
                  <div className="flex-1">
                    <div className="h-5 bg-gray-700 rounded mb-3"></div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-700 rounded"></div>
                      <div className="h-3 bg-gray-700 rounded w-4/5"></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 max-w-6xl mx-auto">
            {dynamicFeatures.map((feature, index) => (
              <div
                key={index}
                className="bg-gray-800 border border-gray-700 hover:border-blue-500 transition-all duration-300 hover:-translate-y-1 rounded-lg p-4 sm:p-6 group"
              >
                <div className="flex gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-700 rounded-full flex items-center justify-center border border-gray-600 flex-shrink-0 group-hover:bg-blue-500/10 group-hover:border-blue-500 transition-all duration-300">
                    {feature.icon ? getFeatureIcon(feature.icon) : (
                      <div className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base sm:text-lg font-semibold text-white mb-2 sm:mb-3 group-hover:text-blue-400 transition-colors duration-300">
                      {feature.title}
                    </h3>
                    <p className="text-gray-400 leading-relaxed text-sm sm:text-base">
                      {feature.description}
                    </p>
                    {feature.metric && (
                      <div className="mt-3 inline-flex items-center px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">
                        <span className="text-blue-400 text-xs font-semibold">
                          Live Data: {feature.metric}{typeof feature.metric === 'number' && feature.metric <= 5 ? '/5' : ''}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {useDynamicData && !isLoading && (
          <div className="text-center mt-8">
            <p className="text-gray-500 text-sm">
              <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Data updated in real-time from our service platform
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
