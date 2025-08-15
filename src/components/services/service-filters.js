"use client";

export function ServiceFilters({
  currentFilter,
  currentSort,
  onFilterChange,
  onSortChange,
}) {
  const filters = [
    { id: "all", name: "All Services" },
    { id: "popular", name: "Popular" },
  ];

  const sortOptions = [
    { id: "price-low", name: "Price: Low to High" },
    { id: "price-high", name: "Price: High to Low" },
    { id: "rating", name: "Highest Rated" },
    { id: "distance", name: "Nearest First" },
  ];

  return (
    <div className="flex flex-col gap-4 mb-6 sm:mb-8 p-4 bg-gray-800 rounded-lg border border-gray-700">
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Filter by:
        </label>
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => onFilterChange(filter.id)}
              className={`px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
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

      <div className="w-full sm:w-48">
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Sort by:
        </label>
        <select
          value={currentSort}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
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
