"use client";

import { useState, useEffect } from "react";

export function ServiceCombinedFilters({
  selectedCategory,
  currentFilter,
  currentSort,
  onCategoryChange,
  onFilterChange,
  onSortChange,
}) {
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCategories() {
      try {
        setLoadingCategories(true);
        const res = await fetch("http://localhost:1337/api/type-of-services", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch categories: ${res.status}`);
        }

        const data = await res.json();
        const fetchedCategories = data.data.map((item) => {
          const rawName = item.name || item.attributes?.name || "Unnamed";
          const slug = rawName
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^a-z0-9-]/g, "");
          return {
            id: slug,
            name: rawName,
            icon: "🔧", // Optional: customize per category
          };
        });

        setCategories([{ id: "all", name: "All Services", icon: "🌐" }, ...fetchedCategories]);
      } catch (err) {
        console.error("Error fetching categories:", err);
        setError(err.message);
      } finally {
        setLoadingCategories(false);
      }
    }

    fetchCategories();
  }, []);

  const filters = [
    { id: "all", name: "All" },
    { id: "popular", name: "Popular" },
    { id: "promotions", name: "Promotions" },
  ];

  const sortOptions = [
    { id: "price-low", name: "Price: Low to High" },
    { id: "price-high", name: "Price: High to Low" },
    { id: "rating", name: "Highest Rated" },
    { id: "distance", name: "Nearest First" },
  ];

  return (
    <div className="mb-8 p-4 bg-gray-800 rounded-lg border border-gray-700">
      {/* Category Filter Section */}
      <div className="mb-6">
        <h3 className="text-gray-300 text-sm font-medium mb-2">Category</h3>
        {loadingCategories ? (
          <div className="text-gray-400 text-sm">Loading categories...</div>
        ) : error ? (
          <div className="text-red-400 text-sm">Error: {error}</div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => onCategoryChange(category.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs sm:text-sm font-medium border ${
                  selectedCategory === category.id
                    ? "bg-blue-500 text-white border-blue-500"
                    : "bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600"
                }`}
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Filter Type Section */}
      <div className="mb-6">
        <h3 className="text-gray-300 text-sm font-medium mb-2">Filter</h3>
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => onFilterChange(filter.id)}
              className={`px-3 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
                currentFilter === filter.id
                  ? "bg-blue-500 text-white"
                  : "bg-gray-700 text-gray-300 hover:bg-gray-600"
              }`}
            >
              {filter.name}
            </button>
          ))}
        </div>
      </div>

      {/* Sort Dropdown */}
      <div>
        <h3 className="text-gray-300 text-sm font-medium mb-2">Sort by</h3>
        <select
          value={currentSort}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full sm:w-48 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {sortOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
