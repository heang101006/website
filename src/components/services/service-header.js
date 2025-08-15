"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export function ServiceHeader({
  onSearch,
  searchPlaceholder = "Type service name (cleaning, plumbing, etc.)",
}) {
  const [location, setLocation] = useState("Detecting...");
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e) => {
    e.preventDefault();

    // Call the onSearch prop if provided (for any additional handling)
    if (onSearch) {
      onSearch(searchQuery);
    }

    // Navigate to services page with search query as parameter
    if (searchQuery.trim()) {
      const searchParams = new URLSearchParams({
        search: searchQuery.trim(),
        location: location !== "Detecting..." ? location : "",
      });

      router.push(`/services?${searchParams.toString()}`);
    } else {
      // Navigate to services page without filter if no search query
      router.push("/services");
    }
  };

  return (
    <header className="flex items-center justify-end">
      <div className="text-center">
        <div className="w-full max-w-4xl">
          <form
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row bg-gray-800 border border-gray-700 rounded-lg overflow-hidden focus-within:border-blue-500 transition-colors items-center"
          >
            <div className="flex items-center px-1 py-3">
              {/* Icon SVG */}
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="flex-1 bg-transparent text-white placeholder:text-gray-500 px-4 py-1 sm:py-1 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-3 text-sm font-medium transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
