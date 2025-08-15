"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useState, useEffect } from "react"
import { ServiceCard } from "@/components/services/service-card"

export default function MerchantPage() {
  const { id } = useParams() // `id` = documentId of the merchant

  const [merchant, setMerchant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [merchantRating, setMerchantRating] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: [0, 0, 0, 0, 0]
  })
  
  // Filter states
  const [currentFilter, setCurrentFilter] = useState("all")
  const [currentSort, setCurrentSort] = useState("rating")

  useEffect(() => {
    async function fetchMerchantAndServices() {
      try {
        setLoading(true)

        console.log('Fetching merchant with ID:', id)

        const res = await fetch(
          `http://localhost:1337/api/users?filters[documentId][$eq]=${id}` +
          `&populate[profile_image][fields][0]=url` +
          `&populate[services][populate][image][fields][0]=url` +
          `&populate[services][populate][type_of_service]=*` +
          `&populate[services][populate][service_reviews]=*`
        );

        if (!res.ok) throw new Error("Failed to fetch merchant")

        const data = await res.json()
        console.log('Merchant API response:', data)

        if (!data?.length && !data?.data) {
          throw new Error("Merchant not found")
        }

        const merchantData = data.data?.[0] || data[0]
        console.log('Merchant data:', merchantData)
        console.log('Merchant services:', merchantData.services)
        
        // Enhanced service data processing
        if (merchantData.services) {
          merchantData.services = merchantData.services.map(service => {
            console.log('Processing service:', service.title, 'ID:', service.id, 'DocumentID:', service.documentId)
            return {
              ...service,
              // Add computed fields for filtering and sorting
              isPopular: service.isPopular || false,
              isTopRated: service.averageRating >= 4.5,
              isHotDeal: service.discount > 0,
              discountPercent: service.discount || 0,
              rating: service.averageRating || 0,
              category: service.type_of_service?.name?.toLowerCase() || 'general'
            }
          })
        }
        
        setMerchant(merchantData)
        
        // Fetch reviews for all services of this merchant
        await fetchMerchantRating(merchantData.services || [])
      } catch (err) {
        console.error('Error fetching merchant and services:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    async function fetchMerchantRating(services) {
      try {
        if (!services || services.length === 0) {
          setMerchantRating({
            averageRating: 0,
            totalReviews: 0,
            ratingDistribution: [0, 0, 0, 0, 0]
          })
          return
        }

        // Get all service IDs (both regular id and documentId)
        const serviceIds = services.map(service => service.id).filter(Boolean)
        const serviceDocumentIds = services.map(service => service.documentId).filter(Boolean)
        
        console.log('Service IDs for reviews:', serviceIds)
        console.log('Service Document IDs for reviews:', serviceDocumentIds)
        
        if (serviceIds.length === 0) {
          setMerchantRating({
            averageRating: 0,
            totalReviews: 0,
            ratingDistribution: [0, 0, 0, 0, 0]
          })
          return
        }

        // Try multiple review endpoints to ensure we get all reviews
        const reviewPromises = [
          // Try service-reviews endpoint with service ID
          ...serviceIds.map(serviceId => 
            fetch(`http://localhost:1337/api/service-reviews?filters[service][id][$eq]=${serviceId}`)
              .then(res => res.ok ? res.json() : { data: [] })
              .catch(() => ({ data: [] }))
          ),
          // Try reviews endpoint with service documentId
          ...serviceDocumentIds.map(serviceDocumentId => 
            fetch(`http://localhost:1337/api/reviews?filters[service][documentId][$eq]=${serviceDocumentId}`)
              .then(res => res.ok ? res.json() : { data: [] })
              .catch(() => ({ data: [] }))
          ),
          // Try reviews endpoint with service ID
          ...serviceIds.map(serviceId => 
            fetch(`http://localhost:1337/api/reviews?filters[service][id][$eq]=${serviceId}`)
              .then(res => res.ok ? res.json() : { data: [] })
              .catch(() => ({ data: [] }))
          )
        ]

        const reviewResults = await Promise.all(reviewPromises)
        
        // Combine all reviews and remove duplicates
        const allReviews = reviewResults.flatMap(result => result.data || [])
        const uniqueReviews = allReviews.filter((review, index, self) => 
          index === self.findIndex(r => r.id === review.id)
        )
        
        console.log('Total reviews found:', uniqueReviews.length)
        console.log('Reviews data:', uniqueReviews)
        
        if (uniqueReviews.length === 0) {
          setMerchantRating({
            averageRating: 0,
            totalReviews: 0,
            ratingDistribution: [0, 0, 0, 0, 0]
          })
          return
        }

        // Calculate rating statistics
        const ratings = uniqueReviews.map(review => review.rating).filter(rating => rating >= 1 && rating <= 5)
        const totalReviews = ratings.length
        const averageRating = totalReviews > 0 ? ratings.reduce((sum, rating) => sum + rating, 0) / totalReviews : 0
        
        // Calculate distribution
        const distribution = [0, 0, 0, 0, 0]
        ratings.forEach(rating => {
          if (rating >= 1 && rating <= 5) {
            distribution[rating - 1]++
          }
        })

        setMerchantRating({
          averageRating: Math.round(averageRating * 10) / 10,
          totalReviews,
          ratingDistribution: distribution
        })
        
        console.log('Final merchant rating:', {
          averageRating: Math.round(averageRating * 10) / 10,
          totalReviews,
          ratingDistribution: distribution
        })
      } catch (err) {
        console.error('Error fetching merchant rating:', err)
        setMerchantRating({
          averageRating: 0,
          totalReviews: 0,
          ratingDistribution: [0, 0, 0, 0, 0]
        })
      }
    }

    if (id) fetchMerchantAndServices()
  }, [id])

  if (loading) {
    return (
      <div className="p-6 bg-gray-900 min-h-screen text-white w-full flex items-center justify-center">
        <p className="text-lg">Loading merchant...</p>
      </div>
    )
  }

  if (error || !merchant) {
    return (
      <div className="p-6 bg-gray-900 min-h-screen text-white w-full flex items-center justify-center">
        <p className="text-lg">{error || "Merchant not found."}</p>
      </div>
    )
  }

  const formattedMerchant = {
    id: merchant.id,
    documentId: merchant.documentId,
    business_name: merchant.business_name || "Unknown Merchant",
    email: merchant.email,
    logo: merchant.profile_image?.url
      ? `http://localhost:1337${merchant.profile_image.url}`
      : "/default-merchant-logo.png",
    location:
      merchant.business_address ||
      merchant.address ||
      "Location not specified",
    description: merchant.description || "No description available",
    services: merchant.services || [],
  }

  // Star rating display function
  const renderStars = (rating, size = "text-lg") => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <span key={i} className={`${size} text-yellow-400`}>★</span>
        )
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <span key={i} className={`${size} text-yellow-400`}>☆</span>
        )
      } else {
        stars.push(
          <span key={i} className={`${size} text-gray-600`}>☆</span>
        )
      }
    }
    return stars
  }

  // Get quality badge based on rating
  const getQualityBadge = (rating) => {
    if (rating >= 4.5) return { text: "Excellent", color: "bg-green-500" }
    if (rating >= 4.0) return { text: "Very Good", color: "bg-blue-500" }
    if (rating >= 3.5) return { text: "Good", color: "bg-yellow-500" }
    if (rating >= 3.0) return { text: "Average", color: "bg-orange-500" }
    return { text: "Below Average", color: "bg-red-500" }
  }

  // Filter and sort services
  const getFilteredServices = () => {
    if (!formattedMerchant?.services) return []
    
    let filtered = [...formattedMerchant.services]

    // Apply special filters
    if (currentFilter !== "all") {
      switch (currentFilter) {
        case "popular":
          filtered = filtered.filter(s => s.isPopular)
          break
        case "promotions":
          filtered = filtered.filter(s => s.discountPercent > 0)
          break
      }
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (currentSort) {
        case "price-low":
          return (a.start_price || 0) - (b.start_price || 0)
        case "price-high":
          return (b.start_price || 0) - (a.start_price || 0)
        case "rating":
          return (b.rating || 0) - (a.rating || 0)
        case "distance":
          return 0 // No distance sorting for merchant page
        default:
          return 0
      }
    })

    return filtered
  }

  return (
    <div className="p-6 md:px-12 bg-gray-900 min-h-screen text-white w-full">
      {/* Back Button */}
      <div className="mb-8 max-w-7xl mx-auto">
        <Link href="/services">
          <div className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-400 bg-gray-800 rounded-md hover:bg-blue-600 hover:text-white transition duration-300 shadow-md hover:shadow-lg">
            ← Back to Services
          </div>
        </Link>
      </div>

      {/* Merchant Info */}
      <div className="flex items-center space-x-8 mb-12 max-w-7xl mx-auto bg-gray-800 p-8 rounded-xl shadow-lg">
        <img
          src={formattedMerchant.logo}
          alt={formattedMerchant.business_name}
          className="w-28 h-28 rounded-full object-cover border-4 border-blue-500"
        />
        <div className="flex-1">
          <div className="flex items-center gap-4 mb-3">
            <h1 className="text-5xl font-extrabold">{formattedMerchant.business_name}</h1>
            {merchantRating.totalReviews > 0 && (
              <div className={`px-3 py-1 rounded-full text-sm font-medium text-white ${getQualityBadge(merchantRating.averageRating).color}`}>
                {getQualityBadge(merchantRating.averageRating).text}
              </div>
            )}
          </div>
          
          {/* Rating Display */}
          {merchantRating.totalReviews > 0 ? (
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center">
                {renderStars(merchantRating.averageRating, "text-xl")}
              </div>
              <span className="text-2xl font-bold text-yellow-400">
                {merchantRating.averageRating}
              </span>
              <span className="text-gray-400 text-lg">
                ({merchantRating.totalReviews} review{merchantRating.totalReviews !== 1 ? 's' : ''})
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center">
                {renderStars(0, "text-xl")}
              </div>
              <span className="text-gray-400 text-lg">No reviews yet</span>
            </div>
          )}
          
          <p className="text-gray-400 text-lg mb-3">Location: {formattedMerchant.location}</p>
          <p className="mt-4 max-w-xl text-gray-300">{formattedMerchant.description}</p>
        </div>
      </div>

      {/* Rating Breakdown Section */}
      {merchantRating.totalReviews > 0 && (
        <div className="max-w-7xl mx-auto mb-12 bg-gray-800 p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold mb-6 text-center">Customer Reviews Breakdown</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Rating Distribution */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Rating Distribution</h3>
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = merchantRating.ratingDistribution[star - 1] || 0
                  const percentage = merchantRating.totalReviews > 0 ? (count / merchantRating.totalReviews) * 100 : 0
                  
                  return (
                    <div key={star} className="flex items-center gap-3">
                      <span className="text-sm font-medium w-6">{star}★</span>
                      <div className="flex-1 bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-400 w-12">{count}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Rating Stats */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Overall Statistics</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-400">Average Rating:</span>
                  <span className="font-semibold text-yellow-400">{merchantRating.averageRating}/5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Reviews:</span>
                  <span className="font-semibold">{merchantRating.totalReviews}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Customer Satisfaction:</span>
                  <span className="font-semibold text-green-400">
                    {merchantRating.totalReviews > 0 
                      ? Math.round(((merchantRating.ratingDistribution[3] + merchantRating.ratingDistribution[4]) / merchantRating.totalReviews) * 100)
                      : 0}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Services Offered:</span>
                  <span className="font-semibold">{formattedMerchant.services.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Services */}
      <div className="max-w-7xl mx-auto">
        {/* Filter Section */}
        <div className="mb-8 p-4 bg-gray-800 rounded-lg border border-gray-700">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            {/* Filter Buttons */}
            <div>
              <h3 className="text-gray-300 text-sm font-medium mb-2">Filter Services</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "all", name: "All" },
                  { id: "popular", name: "Popular" },
                  { id: "promotions", name: "Promotions" },
                ].map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setCurrentFilter(filter.id)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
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
                onChange={(e) => setCurrentSort(e.target.value)}
                className="w-full sm:w-48 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {[
                  { id: "rating", name: "Highest Rated" },
                  { id: "price-low", name: "Price: Low to High" },
                  { id: "price-high", name: "Price: High to Low" },
                ].map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Services Grid */}
        {formattedMerchant.services.length === 0 ? (
          <p className="text-gray-400 text-center text-xl mt-12">
            No services found for this merchant.
          </p>
        ) : (
          (() => {
            const filteredServices = getFilteredServices()
            return filteredServices.length === 0 ? (
              <p className="text-gray-400 text-center text-xl mt-12">
                No services match your current filters.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                {filteredServices.map((service) => {
                  const imageUrl = service.image?.[0]?.url
                    ? `http://localhost:1337${service.image[0].url}`
                    : "/fallback-icon.png"

                  return (
                    <div
                      key={service.documentId}
                      className="transform transition duration-300 hover:scale-[1.03] hover:shadow-lg rounded-lg block"
                    >
                      <ServiceCard
                        service={{
                          documentId: service.documentId,
                          name: service.title || "Untitled Service",
                          description: service.description || "No description available",
                          price: service.start_price || 0,
                          duration: service.duration || "N/A",
                          image: imageUrl,
                          averageRating: service.rating || 0,
                          discountedPrice: service.discountPercent > 0 
                            ? (service.start_price * (1 - service.discountPercent / 100))
                            : undefined,
                          isPopular: service.isPopular,
                          isHotDeal: service.isHotDeal,
                          isTopRated: service.isTopRated,
                        }}
                      />
                    </div>
                  )
                })}
              </div>
            )
          })()
        )}
      </div>
    </div>
  )
}
