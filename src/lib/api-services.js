// Utility functions for API service operations
export const API_BASE_URL = "http://localhost:1337"

export async function fetchAllServices() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/services?populate[image]=*&populate[merchant]=*&populate[sub_type_of_service][populate][type_of_service]=*&populate[service_reviews]=*`,
      { cache: "no-store" },
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data.data || []
  } catch (error) {
    console.error("Error fetching services:", error)
    throw error
  }
}

export async function fetchServiceTypes() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/type-of-services?populate=icon`, { cache: "no-store" })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data.data || []
  } catch (error) {
    console.error("Error fetching service types:", error)
    throw error
  }
}

export function transformServiceData(item) {
  const attributes = item.attributes

  // Calculate pricing
  const originalPrice = Number.parseFloat(attributes.start_price || 0)
  const discountPercent = Number.parseFloat(attributes.discount || 0)
  const discountedPrice = discountPercent > 0 ? originalPrice * (1 - discountPercent / 100) : null

  // Handle images
  let imageUrl = "/placeholder.svg?height=200&width=300"
  if (attributes.image?.data && attributes.image.data.length > 0) {
    imageUrl = `${API_BASE_URL}${attributes.image.data[0].attributes.url}`
  }

  // Get service type and category
  let category = "general"
  let serviceTypeName = "General Service"
  let subTypeName = "General"

  if (attributes.sub_type_of_service?.data?.attributes) {
    subTypeName = attributes.sub_type_of_service.data.attributes.name
    category = subTypeName.toLowerCase().replace(/\s+/g, "-")

    if (attributes.sub_type_of_service.data.attributes.type_of_service?.data?.attributes) {
      serviceTypeName = attributes.sub_type_of_service.data.attributes.type_of_service.data.attributes.name
    }
  }

  // Get merchant info
  let merchantName = "Unknown Merchant"
  let merchantId = null
  if (attributes.merchant?.data?.attributes) {
    merchantName = attributes.merchant.data.attributes.name || "Unknown Merchant"
    merchantId = attributes.merchant.data.id
  }

  // Calculate reviews
  const reviewsCount = attributes.service_reviews?.data?.length || 0
  const averageRating = Number.parseFloat(attributes.averageRating || 0)

  return {
    id: item.id,
    name: attributes.title || "Unknown Service",
    title: attributes.title || "Unknown Service",
    description: attributes.description || "Professional service",
    price: originalPrice,
    discountedPrice: discountedPrice,
    discountPercent: discountPercent,
    duration: attributes.duration || "1 hour",
    image: imageUrl,
    isPopular: attributes.isPopular || false,
    isTopRated: attributes.isTopRated || false,
    isHotDeal: attributes.isHotDeal || false,
    averageRating: averageRating,
    rating: averageRating,
    reviews: reviewsCount,
    category: category,
    serviceType: serviceTypeName,
    subType: subTypeName,
    merchantId: merchantId,
    merchantName: merchantName,
  }
}

// Update service trending status in the backend
export async function updateServiceTrendingStatus(serviceId, trendingData) {
  try {
    const endpoint = `${API_BASE_URL}/api/services/${serviceId}`;
    
    console.log(`Attempting to update service ${serviceId} at ${endpoint}`);
    console.log('Trending data:', trendingData);
    
    const response = await fetch(endpoint, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        data: {
          isPopular: trendingData.isPopular,
          isTopRated: trendingData.isTopRated,
          isHotDeal: trendingData.isHotDeal,
          averageRating: trendingData.averageRating,
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Failed to update service ${serviceId}:`, {
        endpoint,
        status: response.status,
        statusText: response.statusText,
        body: errorText
      });
      
      // If it's a 404, it might be that the service doesn't exist or wrong ID format
      if (response.status === 404) {
        throw new Error(`Service with ID ${serviceId} not found. Check if the ID format is correct.`);
      }
      
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }

    const result = await response.json();
    console.log(`✅ Successfully updated service ${serviceId}`);
    return result;
  } catch (error) {
    console.error(`Error updating trending status for service ${serviceId}:`, error);
    throw error;
  }
}

// Batch update trending statuses for multiple services
export async function batchUpdateTrendingStatuses(servicesData) {
  const results = [];
  const errors = [];

  console.log(`Starting batch update for ${servicesData.length} services`);

  for (const service of servicesData) {
    try {
      console.log(`Updating service "${service.serviceName}" with ID: ${service.id}`);
      const result = await updateServiceTrendingStatus(service.id, service.trendingData);
      results.push({ serviceId: service.id, serviceName: service.serviceName, success: true, data: result });
      console.log(`✅ Successfully updated service ${service.id}`);
    } catch (error) {
      console.error(`❌ Failed to update service ${service.id} (${service.serviceName}):`, error.message);
      errors.push({ 
        serviceId: service.id, 
        serviceName: service.serviceName, 
        success: false, 
        error: error.message 
      });
      
      // Continue with other services even if one fails
      continue;
    }
  }

  console.log(`Batch update completed: ${results.length} successes, ${errors.length} errors`);
  
  if (errors.length > 0) {
    console.group('Failed Updates:');
    errors.forEach(error => {
      console.log(`- ${error.serviceName} (ID: ${error.serviceId}): ${error.error}`);
    });
    console.groupEnd();
  }
  
  return { results, errors };
}
