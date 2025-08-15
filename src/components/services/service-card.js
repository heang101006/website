"use client"

import Link from "next/link"
import { AspectRatioImage } from "@/components/ui/AspectRatioImage"
import { processImageUrl, getImageConfig } from "@/lib/image-utils"

export function ServiceCard({ service }) {
  console.log("Service passed to ServiceCard:", service);
  console.log("Badge checks - isPopular:", service.isPopular, "isHotDeal:", service.isHotDeal, "isTopRated:", service.isTopRated);
  console.log("Discount checks - price:", service.price, "discountedPrice:", service.discountedPrice, "discount:", service.discount);
  
  const reviewCount = Array.isArray(service.reviews)
    ? service.reviews.length
    : service.reviews ?? 0

  // Distance fallback if undefined
  const distanceText =
    service.distance !== undefined
      ? service.distance === 0
        ? "Mobile"
        : `${service.distance} km away`
      : "N/A"

  // Format price display
  const priceDisplay =
    service.price > 100 ? `$${service.price}+` : `$${service.price}`

  // Determine badge (based on booleans)
  let badge = null
  if (service.isPopular) badge = "popular"
  else if (service.isHotDeal) badge = "hot"
  else if (service.isTopRated) badge = "top"

  return (
    <Link href={`/services/${service.documentId}`}>
      <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 hover:border-blue-500 transition-all duration-300 group cursor-pointer flex flex-col">
        {/* Image + Badges */}
        <div className="relative">
          <AspectRatioImage
            src={processImageUrl(service.image)}
            alt={service.title}
            {...getImageConfig('SERVICE_CARD')}
            aspectRatio="4/3"
          />

          {badge && (
            <div
              className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium ${
                badge === "popular"
                  ? "bg-blue-500 text-white"
                  : badge === "hot"
                  ? "bg-red-500 text-white"
                  : "bg-green-500 text-white"
              }`}
            >
              {badge === "popular"
                ? "Popular"
                : badge === "hot"
                ? "Hot Deal"
                : "Top Rated"}
            </div>
          )}

          {/* Check for discount using multiple conditions */}
          {((service.discountedPrice && service.discountedPrice < service.price) || 
            (service.discount > 0) || 
            (service.discountPercent > 0)) && (
              <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                {service.discountPercent > 0 
                  ? `${service.discountPercent}% OFF`
                  : service.discount > 0 
                  ? `${service.discount}% OFF`
                  : `${Math.round(100 - (service.discountedPrice / service.price) * 100)}% OFF`
                }
              </div>
            )}
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-grow">
          {/* Title + Price */}
          <div className="flex justify-between items-start gap-3 mb-2 min-h-[3rem]">
            <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors flex-1 min-w-0 flex items-center">
              {service.name}
            </h3>

            <div className="text-right flex-shrink-0 min-h-[3rem] flex flex-col justify-center">
              {((service.discountedPrice && service.discountedPrice < service.price) ||
                (service.discount > 0) || 
                (service.discountPercent > 0)) ? (
                <div className="space-y-1">
                  <div className="text-sm text-gray-400 line-through leading-tight">
                    ${service.price}
                  </div>
                  <div className="text-lg font-bold text-blue-400 leading-tight">
                    ${service.discountedPrice || (service.price * (1 - (service.discount || service.discountPercent) / 100)).toFixed(2)}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-center h-full">
                  <div className="text-lg font-bold text-blue-400">
                    {priceDisplay}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-2">
            <div className="flex text-yellow-400 text-sm">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className={
                    i < Math.floor(service.averageRating)
                      ? "text-yellow-400"
                      : "text-gray-600"
                  }
                >
                  ★
                </span>
              ))}
            </div>
            <span className="text-sm text-gray-400">
              {service.averageRating} ({reviewCount} reviews)
            </span>
          </div>

          {/* Description */}
          <p className="text-gray-300 text-sm mb-3 line-clamp-2 flex-grow">
            {service.description}
          </p>

          {/* Bottom Row - pushed to bottom */}
          <div className="flex justify-end mt-auto">
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200">
              Book Now
            </button>
          </div>
        </div>
      </div>
    </Link>
  )
}
