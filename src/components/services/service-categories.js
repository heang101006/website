"use client";

export function ServiceCategories({ selectedCategory, onCategoryChange }) {
  const categories = [
    { id: "all", name: "All Services", icon: "🔧" },
    { id: "cleaning", name: "Cleaning", icon: "🧹" },
    { id: "moving", name: "Moving Service", icon: "🚚" },
    { id: "car", name: "Car Service", icon: "🚗" },
    { id: "ac", name: "AC & Appliance", icon: "❄️" },
    { id: "pest-control", name: "Pest Control", icon: "🐛" },
    { id: "mounting", name: "Mounting & Installation", icon: "🔧" },
    { id: "locksmith", name: "Locksmith", icon: "🔑" },
    { id: "furniture", name: "Furniture Assembly", icon: "🛋️" },
    { id: "handyman", name: "Handyman", icon: "🔨" },
  ];

  return (
    <div className="mb-6 sm:mb-8">
      <div className="flex flex-wrap gap-2 sm:gap-4 mb-4 sm:mb-6">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-6 py-2 sm:py-3 rounded-full border transition-all duration-300 text-sm sm:text-base ${
              selectedCategory === category.id
                ? "bg-blue-500 text-white border-blue-500"
                : "bg-gray-800 text-gray-300 border-gray-600 hover:bg-gray-700 hover:border-blue-400"
            }`}
          >
            <span className="text-base sm:text-lg">{category.icon}</span>
            <span className="font-medium whitespace-nowrap">
              {category.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
