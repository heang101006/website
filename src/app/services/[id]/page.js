"use client"

import { useParams, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { useLocation } from "@/context/LocationContext"
import { Header } from "@/components/layout/header"

const formatTimeForStrapi = (timeString, is24HourFormat = false) => {
  // If it's already in 24-hour format (from custom input)
  if (is24HourFormat) {
    return `${timeString}:00.000`;
  }

  // Handle preset time slots (AM/PM format)
  const [time, period] = timeString.split(' ');
  let [hours, minutes] = time.split(':');
  
  if (period === 'PM' && hours !== '12') {
    hours = String(parseInt(hours, 10) + 12);
  } else if (period === 'AM' && hours === '12') {
    hours = '00';
  }
  
  return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}:00.000`;
};

export default function ServiceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { location: userLocation, coordinates } = useLocation()
  const [service, setService] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [customer, setCustomer] = useState(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("")
  const [locationType, setLocationType] = useState("my-location")
  const [reviews, setReviews] = useState([])
  const [useCustomTime, setUseCustomTime] = useState(false);
  const [customTime, setCustomTime] = useState('');

  // Fetch reviews function (moved outside useEffect so it can be reused)
  const fetchReviews = async (serviceId) => {
    try {
      // Try to fetch reviews with user data populated
      const res = await fetch(
        `http://localhost:1337/api/service-reviews?filters[service][id][$eq]=${serviceId}&populate[user][fields][0]=username&populate[user][fields][1]=email&sort[0]=createdAt:desc`,
        {
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (res.ok) {
        const response = await res.json();
        console.log("Reviews fetched:", response.data);
        
        // Format the reviews data
        const formattedReviews = response.data.map(review => ({
          id: review.id,
          attributes: {
            user: review.user?.username || review.user?.email || "Anonymous User",
            rating: review.rating || 0,
            comment: review.comment || "",
            createdAt: review.createdAt || new Date().toISOString(),
          }
        }));
        
        setReviews(formattedReviews);
        
        // Calculate average rating for the service
        if (formattedReviews.length > 0) {
          const avgRating = formattedReviews.reduce((sum, review) => sum + review.attributes.rating, 0) / formattedReviews.length;
          setService(prev => ({ ...prev, rating: Math.round(avgRating * 10) / 10 }));
        }
      } else {
        console.log("No reviews found or error fetching reviews");
        setReviews([]);
      }
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
      setReviews([]);
    }
  };

  // Fetch merchant reviews function
  const fetchMerchantReviews = async (merchantId) => {
    try {
      // Fetch reviews for all services by this merchant
      const res = await fetch(
        `http://localhost:1337/api/service-reviews?filters[service][merchants][id][$eq]=${merchantId}&populate[user][fields][0]=username&populate[user][fields][1]=email&sort[0]=createdAt:desc`,
        {
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (res.ok) {
        const response = await res.json();
        console.log("Merchant reviews fetched:", response.data);
        
        if (response.data && response.data.length > 0) {
          // Calculate merchant's average rating and review count
          const ratings = response.data.map(review => review.rating || 0);
          const avgRating = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
          const reviewCount = ratings.length;

          // Update service state with merchant review data
          setService(prev => ({
            ...prev,
            merchant: {
              ...prev.merchant,
              rating: Math.round(avgRating * 10) / 10,
              reviewCount: reviewCount
            }
          }));

          console.log(`Merchant rating: ${Math.round(avgRating * 10) / 10}, Review count: ${reviewCount}`);
        } else {
          console.log("No merchant reviews found");
        }
      } else {
        console.log("No merchant reviews found or error fetching merchant reviews");
      }
    } catch (error) {
      console.error("Failed to fetch merchant reviews:", error);
    }
  };

  useEffect(() => {
    // Add this inside your existing useEffect or create a new one
    async function fetchCustomer() {
      try {
        // Get JWT token
        const token = localStorage.getItem('jwt');
        if (!token) {
          console.log("No JWT token found - user not logged in");
          return;
        }
        
        // Example: Fetch authenticated user data
        const res = await fetch('http://localhost:1337/api/users/me', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (res.ok) {
          const customerData = await res.json();
          console.log("Customer data fetched:", customerData);
          setCustomer(customerData);
        } else {
          console.log("Failed to fetch customer data - invalid token or user not found");
          // Clear invalid token
          localStorage.removeItem('jwt');
        }
      } catch (error) {
        console.error("Error fetching customer data:", error);
        // Clear potentially corrupted token
        localStorage.removeItem('jwt');
      }
    }

    fetchCustomer();
  }, [])

  useEffect(() => {
    async function fetchService() {
      try {
        setLoading(true);

        const apiUrl = `http://localhost:1337/api/services/${params.id}?populate[merchants][populate]=profile_image&populate=image`;

        console.log("Fetching service from URL:", apiUrl);

        const res = await fetch(apiUrl, {
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const response = await res.json();
        console.log("API Response JSON:", response);

        if (!response.data) throw new Error("No data found in response");

        const serviceData = response.data;

        // Extract images of the service
        const imageArray = serviceData.image || [];
        const images = Array.isArray(imageArray) && imageArray.length > 0
          ? imageArray.map((img) => ({
              url: img.url
                ? `http://localhost:1337${img.url}`
                : "/fallback-icon.png",
              alt: img.alternativeText || serviceData.title || "Service image",
            }))
          : [{ url: "/fallback-icon.png", alt: "Service image" }];

        const basePrice = serviceData.start_price || 0;
        const discount = serviceData.discount || 0;
        const discountedPrice = discount > 0 ? basePrice * (1 - discount / 100) : basePrice;
        const discountPercent = discount > 0 ? discount : 0;

        // Extract merchant data including profile image URL
        const merchant = serviceData.merchants || {};

        const merchantData = {
          id: merchant.id || null,
          documentId: merchant.documentId || merchant.id || null,
          name: merchant.business_name || "Unknown Merchant",
          profileImage: merchant.profile_image?.url
                        ? `http://localhost:1337${merchant.profile_image.url}`
                        : "/default-merchant-logo.png",
          rating: merchant.rating || 0,
          reviewCount: 0,
          businessType: "Service Provider",
          isVerified: merchant.confirmed || false,
          location: merchant.business_address ||
                    "Location not specified",
          email: merchant.email || "",
          phone: merchant.phone_number || "",
        };

        console.log("Merchant Data:", merchantData);

        const formattedService = {
          id: serviceData.id,
          title: serviceData.title || "Untitled Service",
          name: serviceData.title || "Untitled Service",
          description: serviceData.description || "No description available.",
          fullDescription: serviceData.fullDescription || "",
          price: basePrice,
          discount,
          discountedPrice,
          discountPercent,
          duration: serviceData.duration || "Not specified",
          rating: serviceData.averageRating || 0,
          images,
          merchant: merchantData,
        };

        console.log("Formatted service object:", formattedService);
        setService(formattedService);

        // Fetch reviews for this service
        await fetchReviews(serviceData.id);
        
        // Fetch reviews for the merchant
        if (merchantData.id) {
          await fetchMerchantReviews(merchantData.id);
        }
      } catch (error) {
        console.error("Fetch Error:", error);
        setError(`Failed to load service: ${error.message}`);
      } finally {
        setLoading(false);
      }
    }

    if (params.id) fetchService();
  }, [params.id]);


  const timeSlots = [
    "9:00 AM", "11:00 AM", "1:00 PM", 
    "3:00 PM", "5:00 PM", "7:00 PM"
  ]

  const handleMerchantClick = () => {
    if (service.merchant.documentId) {
      router.push(`/merchants/${service.merchant.documentId}`)
    }
  }

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    // Validation checks
    const serviceDate = formData.get('date');
    const selectedTime = useCustomTime ? customTime : selectedTimeSlot;
    
    if (!serviceDate) {
      alert('Please select a service date');
      return;
    }
    
    if (!selectedTime) {
      alert('Please select a time slot');
      return;
    }
    
    if (locationType === 'other-location') {
      const address = formData.get('address');
      const city = formData.get('city');
      const zip = formData.get('zip');
      
      if (!address || !city || !zip) {
        alert('Please fill in all address fields');
        return;
      }
    }
    
    // Check if user is logged in
    if (!customer?.id) {
      alert('Please log in to make a booking');
      return;
    }
    
    const bookingCode = `BK-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    
    try {
      // Determine which time to use
      const finalTime = useCustomTime 
        ? formatTimeForStrapi(customTime, true)
        : formatTimeForStrapi(selectedTimeSlot);

      const bookingData = {
        data: {
          booking_code: bookingCode,
          booking_date: new Date().toISOString(),
          service_date: serviceDate,
          service_time: finalTime,
          booking_status: "pending",
          payment_status: "unpaid",
          total_price: service.discountedPrice || service.price,
          customer_notes: formData.get('notes') || '',
          location: locationType === 'my-location' 
            ? userLocation !== "Detecting..." ? userLocation : 'Current Location'
            : `${formData.get('address')}, ${formData.get('city')}, ${formData.get('zip')}`,
          service: params.id,
          booked_by: customer.id
        }
      };

      console.log("Submitting booking:", bookingData);

      // Get JWT token for authentication
      const token = localStorage.getItem('jwt');
      const headers = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('http://localhost:1337/api/bookings', {
        method: 'POST',
        headers,
        body: JSON.stringify(bookingData)
      });

      if (res.ok) {
        const response = await res.json();
        const bookingCode = response.data?.attributes?.booking_code || 
                         response.data?.booking_code ||
                         generateFallbackBookingCode();
        alert(`Booking confirmed! Your booking code is: ${bookingCode}`);
        setShowBookingModal(false);
        setSelectedTimeSlot("");
        setCustomTime("");
        setUseCustomTime(false);
      } else {
        const errorData = await res.json();
        console.error('Booking API error:', errorData);
        throw new Error(errorData.error?.message || `Booking failed (${res.status})`);
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert(`There was an error processing your booking: ${error.message}`);
    }
  };
  
    // Helper function for fallback code generation
  function generateFallbackBookingCode() {
    return `BK-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  }

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <svg
        key={i}
        className={`w-5 h-5 ${
          i < rating ? "text-yellow-400 fill-yellow-400" : "text-gray-400 fill-gray-400"
        }`}
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))
  }

  // Calculate rating statistics
  const calculateRatingStats = () => {
    if (reviews.length === 0) {
      return { average: 0, distribution: [0, 0, 0, 0, 0], total: 0 };
    }

    const ratings = reviews.map(review => review.attributes.rating);
    const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
    
    // Calculate distribution for each star level (1-5)
    const distribution = [0, 0, 0, 0, 0];
    ratings.forEach(rating => {
      if (rating >= 1 && rating <= 5) {
        distribution[rating - 1]++;
      }
    });

    return {
      average: Math.round(average * 10) / 10,
      distribution,
      total: reviews.length
    };
  };

  const ratingStats = calculateRatingStats();

  if (loading) return <LoadingScreen />
  if (error) return <ErrorScreen error={error} router={router} />
  if (!service) return <NotFoundScreen />

  return (
    <>
      <Header activeLink="services" />
      <div className="min-h-screen bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-6 pb-24">
          <BackButton router={router} />
        
          <ServiceGallery 
            images={service.images} 
            currentImageIndex={currentImageIndex}
            setCurrentImageIndex={setCurrentImageIndex}
          />
          
          <ServiceHeader service={service} ratingStats={ratingStats} renderStars={renderStars} />
          
          {/* Main Content Grid: 3 columns on left, 2 columns on right */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-8">
            
            {/* Left Side - 3 columns */}
            <div className="lg:col-span-3 space-y-8">
              {/* Service Description Section */}
              <div className="bg-gray-800 rounded-xl p-8">
                <h2 className="text-2xl font-semibold mb-6 pb-3 border-b border-gray-700">Service Description</h2>
                <div className="prose prose-invert max-w-none">
                  {service.fullDescription ? (
                    <div dangerouslySetInnerHTML={{ __html: service.fullDescription }} />
                  ) : (
                    <div className="space-y-4">
                      <p>{service.description}</p>
                      <ul className="list-disc pl-5 space-y-2">
                        <li>Professional service</li>
                        <li>Quality guaranteed</li>
                        <li>Certified technicians</li>
                      </ul>
                    </div>
                  )}
                </div>
              </div>
              
              <MerchantProfile 
                merchant={service.merchant}
                onMerchantClick={handleMerchantClick}
                renderStars={renderStars}
              />
            </div>
            
            {/* Right Side - 2 columns */}
            <div className="lg:col-span-2 space-y-8">
              <ServiceDetails service={service} ratingStats={ratingStats} />
              
              {/* Reviews Section */}
              <div className="bg-gray-800 rounded-xl p-8">
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-700">
                  <h2 className="text-2xl font-semibold">Customer Reviews</h2>
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {renderStars(ratingStats.average)}
                    </div>
                    <span className="text-gray-300">
                      {ratingStats.average} ({ratingStats.total} review{ratingStats.total !== 1 ? 's' : ''})
                    </span>
                  </div>
                </div>

                {/* Rating Statistics */}
                {ratingStats.total > 0 && (
                  <div className="mb-8 p-6 bg-gray-700 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4 text-blue-400">Rating Breakdown</h3>
                    <div className="space-y-6">
                      {/* Overall Rating */}
                      <div className="text-center">
                        <div className="text-3xl font-bold text-yellow-400 mb-2">{ratingStats.average}</div>
                        <div className="flex justify-center mb-2">
                          {renderStars(ratingStats.average)}
                        </div>
                        <p className="text-gray-300 text-sm">
                          Based on {ratingStats.total} review{ratingStats.total !== 1 ? 's' : ''}
                        </p>
                      </div>

                      {/* Rating Distribution */}
                      <div className="space-y-2">
                        {[5, 4, 3, 2, 1].map((star) => {
                          const count = ratingStats.distribution[star - 1];
                          const percentage = ratingStats.total > 0 ? (count / ratingStats.total) * 100 : 0;
                          
                          return (
                            <div key={star} className="flex items-center gap-2">
                              <span className="text-xs w-4">{star}</span>
                              <svg className="w-3 h-3 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              <div className="flex-1 bg-gray-600 rounded-full h-1.5">
                                <div 
                                  className="bg-yellow-400 h-1.5 rounded-full transition-all duration-300" 
                                  style={{ width: `${percentage}%` }}
                                ></div>
                              </div>
                              <span className="text-xs text-gray-400 w-8">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Reviews List */}
                <div className="space-y-4">
                  {reviews.length > 0 ? (
                    reviews.slice(0, 3).map((review) => (
                      <div key={review.id} className="border-b border-gray-700 pb-4 last:border-0 last:pb-0">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-sm">{review.attributes?.user || 'Anonymous'}</h4>
                          <span className="text-xs text-gray-400">
                            {new Date(review.attributes?.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center mb-2">
                          <div className="flex mr-2">
                            {renderStars(review.attributes?.rating || 0)}
                          </div>
                          <span className="text-xs text-gray-400 ml-2">
                            {review.attributes?.rating}/5
                          </span>
                        </div>
                        <p className="text-gray-300 text-sm">{review.attributes?.comment}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-gray-400 text-sm">
                      No reviews yet. Reviews can be submitted after completing a booking.
                    </div>
                  )}
                  {reviews.length > 3 && (
                    <div className="text-center pt-4">
                      <button className="text-blue-400 hover:text-blue-300 text-sm">
                        View all {reviews.length} reviews
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

      <StickyBookingBar 
        price={service.discountedPrice || service.price}
        onBook={() => {
          console.log("Opening booking modal, customer:", customer);
          setShowBookingModal(true);
        }}
      />

      {showBookingModal && (
        <BookingModal 
          service={service}
          timeSlots={timeSlots}
          selectedTimeSlot={selectedTimeSlot}
          setSelectedTimeSlot={setSelectedTimeSlot}
          locationType={locationType}
          setLocationType={setLocationType}
          onClose={() => setShowBookingModal(false)}
          onSubmit={handleBookingSubmit}
          customer={customer}
          userLocation={userLocation}
          // Add these new props:
          useCustomTime={useCustomTime}
          setUseCustomTime={setUseCustomTime}
          customTime={customTime}
          setCustomTime={setCustomTime}
        />
      )}
      </div>
    </>
  )
}

// New Merchant Profile Component
function MerchantProfile({ merchant, onMerchantClick, renderStars }) {
  return (
    <div className="bg-gray-800 rounded-xl p-8">
      <h2 className="text-2xl font-semibold mb-6 pb-3 border-b border-gray-700">Service Provider</h2>
      <div
        onClick={onMerchantClick}
        className="flex items-center gap-6 p-4 bg-gray-700 rounded-lg hover:bg-gray-650 transition-all cursor-pointer group"
      >
        {/* Merchant Profile Image */}
        <div className="relative flex-shrink-0">
          <img
            src={merchant.profileImage}
            alt={merchant.businessName || merchant.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-gray-600 group-hover:border-blue-400 transition-colors"
          />
          {merchant.isVerified && (
            <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>
        {/* Merchant Info */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-1">
            <h3 className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors truncate">
              {merchant.businessName || merchant.name}
            </h3>
            {merchant.isVerified && (
              <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full">
                Verified
              </span>
            )}
          </div>
          {/* Show contact name only if different from business name */}
          {merchant.businessName && merchant.name && merchant.businessName !== merchant.name && (
            <div className="text-gray-400 text-xs mb-1 truncate">Contact: {merchant.name}</div>
          )}
          <div className="text-gray-400 text-sm mb-2">{merchant.businessType}</div>
          <div className="flex items-center gap-4 text-sm flex-wrap">
            {/* Rating */}
            <div className="flex items-center gap-1">
              <div className="flex">
                {renderStars(merchant.rating)}
              </div>
              <span className="text-gray-300">
                {merchant.rating} ({merchant.reviewCount} reviews)
              </span>
            </div>
            {/* Location */}
            <div className="flex items-center gap-1 text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="truncate max-w-[180px]">{merchant.location}</span>
            </div>
          </div>
        </div>
        {/* Arrow Icon */}
        <div className="text-gray-400 group-hover:text-blue-400 transition-colors flex-shrink-0">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-400">
          Click to view merchant profile and other services
        </p>
      </div>
    </div>
  )
}

// Component implementations (same as before)
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-white text-xl">Loading service details...</div>
    </div>
  )
}

function ErrorScreen({ error, router }) {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="text-red-400 text-xl mb-4">Error: {error}</div>
        <button
          onClick={() => router.back()}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Go Back
        </button>
      </div>
    </div>
  )
}

function NotFoundScreen() {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-white">Service not found</div>
    </div>
  )
}

function BackButton({ router }) {
  return (
    <button
      onClick={() => router.back()}
      className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-8 transition-colors"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
      <span>Back to Services</span>
    </button>
  )
}

function ServiceGallery({ images, currentImageIndex, setCurrentImageIndex }) {
  const nextImage = () => setCurrentImageIndex(prev => (prev + 1) % images.length)
  const prevImage = () => setCurrentImageIndex(prev => (prev - 1 + images.length) % images.length)

  return (
    <div className="relative max-w-4xl mx-auto h-96 rounded-xl overflow-hidden mb-12">
      <div className="relative h-full">
        <img
          src={images[currentImageIndex].url}
          alt={images[currentImageIndex].alt || "Service"}
          className="w-full h-full object-cover"
        />

        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-3 transition-all hover:scale-110"
            >
              <svg className="w-5 h-5 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-3 transition-all hover:scale-110"
            >
              <svg className="w-5 h-5 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    index === currentImageIndex ? "bg-white scale-125" : "bg-white/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function ServiceHeader({ service, ratingStats, renderStars }) {
  return (
    <div className="mb-8">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h1 className="text-4xl font-bold mb-4">{service.name}</h1>
          
          {/* Rating Section */}
          {ratingStats.total > 0 && (
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {renderStars(ratingStats.average)}
                </div>
                <span className="text-xl font-semibold text-yellow-400">{ratingStats.average}</span>
                <span className="text-gray-400">
                  ({ratingStats.total} review{ratingStats.total !== 1 ? 's' : ''})
                </span>
              </div>
              
              {/* Quality Badge */}
              {ratingStats.average >= 4.5 && (
                <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                  Excellent
                </span>
              )}
              {ratingStats.average >= 4.0 && ratingStats.average < 4.5 && (
                <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                  Very Good
                </span>
              )}
              {ratingStats.average >= 3.0 && ratingStats.average < 4.0 && (
                <span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                  Good
                </span>
              )}
            </div>
          )}
          
          {service.description && <p className="text-gray-300 text-lg leading-relaxed">{service.description}</p>}
        </div>

        <div className="text-right ml-6">
          {service.discountedPrice ? (
            <div>
              <div className="text-sm text-gray-400 line-through">${service.price}</div>
              <div className="text-3xl font-bold text-blue-400">${service.discountedPrice}</div>
              <div className="text-sm text-green-400">{service.discountPercent}% OFF</div>
            </div>
          ) : (
            <div className="text-3xl font-bold text-blue-400">${service.price}</div>
          )}
        </div>
      </div>
    </div>
  )
}

function ServiceDetails({ service, ratingStats }) {
  return (
    <div className="bg-gray-800 rounded-xl p-8 mb-8">
      <h2 className="text-2xl font-semibold mb-6 pb-3 border-b border-gray-700">Service Details</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div>
          <div className="text-gray-400 text-sm mb-1">Duration</div>
          <div className="text-white">{service.duration}</div>
        </div>
        <div>
          <div className="text-gray-400 text-sm mb-1">Average Rating</div>
          <div className="text-white">{ratingStats.average}/5</div>
        </div>
        <div>
          <div className="text-gray-400 text-sm mb-1">Total Reviews</div>
          <div className="text-white">{ratingStats.total}</div>
        </div>
        <div>
          <div className="text-gray-400 text-sm mb-1">Customer Satisfaction</div>
          <div className="text-white">
            {ratingStats.total > 0 ? 
              `${Math.round((ratingStats.distribution[3] + ratingStats.distribution[4]) / ratingStats.total * 100)}%`
              : 'N/A'
            }
          </div>
        </div>
      </div>
    </div>
  )
}

function StickyBookingBar({ price, onBook }) {
  const handleBookClick = () => {
    console.log("Book Now button clicked");
    onBook();
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-4 z-50">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <div className="text-2xl font-bold text-blue-400">
          ${price}
        </div>
        <button
          onClick={handleBookClick}
          className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold transition-all hover:-translate-y-1"
        >
          Book Now
        </button>
      </div>
    </div>
  )
}

function BookingModal({
  service,
  timeSlots,
  selectedTimeSlot,
  setSelectedTimeSlot,
  locationType,
  setLocationType,
  onClose,
  onSubmit,
  customer,
  userLocation,
  useCustomTime,
  setUseCustomTime,
  customTime,
  setCustomTime
}) {
  const [serviceDate, setServiceDate] = useState('');

  // Calculate minimum date (today) and format as YYYY-MM-DD
  const today = new Date();
  const minDate = today.toISOString().split('T')[0];

  // Calculate maximum date (e.g., 3 months from now)
  const maxDate = new Date();
  maxDate.setMonth(today.getMonth() + 3);
  const maxDateFormatted = maxDate.toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 overflow-y-auto p-4">
      <div className="max-w-2xl mx-auto bg-gray-800 rounded-lg border border-gray-700 shadow-lg my-8">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-white">Book {service.name}</h2>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <form onSubmit={onSubmit} className="p-6 space-y-6">
          {/* Personal Information */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-blue-400 border-b border-gray-700 pb-2">
              Your Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  defaultValue={customer?.username || ''}
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none text-white"
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  defaultValue={customer?.phone_number || ''}
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none text-white"
                  placeholder="Enter your phone number"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <input
                type="email"
                name="email"
                required
                defaultValue={customer?.email || ''}
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none text-white"
                placeholder="Enter your email address"
              />
            </div>
          </div>

          {/* Booking Details */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-blue-400 border-b border-gray-700 pb-2">
              Booking Details
            </h3>
            
            {/* Date and Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Service Date</label>
                <input
                  type="date"
                  name="date"
                  value={serviceDate}
                  onChange={(e) => setServiceDate(e.target.value)}
                  min={minDate}
                  max={maxDateFormatted}
                  required
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none text-white"
                />
                {serviceDate && (
                  <p className="text-xs text-gray-400 mt-1">
                    Selected: {new Date(serviceDate).toLocaleDateString('en-US', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Special Notes</label>
                <textarea
                  name="notes"
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none text-white resize-none"
                  rows="3"
                  placeholder="Any special requirements..."
                />
              </div>
            </div>

            {/* Time Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-3">Service Time</label>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-4">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="time-option"
                      checked={!useCustomTime}
                      onChange={() => setUseCustomTime(false)}
                      className="mr-2"
                    />
                    <span className="text-gray-300">Select from available times</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="time-option"
                      checked={useCustomTime}
                      onChange={() => setUseCustomTime(true)}
                      className="mr-2"
                    />
                    <span className="text-gray-300">Enter custom time</span>
                  </label>
                </div>

                {!useCustomTime ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setSelectedTimeSlot(time)}
                        className={`p-3 border rounded-lg transition-colors font-medium ${
                          selectedTimeSlot === time
                            ? "bg-blue-500 border-blue-500 text-white"
                            : "bg-gray-700 border-gray-600 text-gray-300 hover:border-blue-500"
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div>
                    <input
                      type="time"
                      value={customTime}
                      onChange={(e) => setCustomTime(e.target.value)}
                      className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none text-white"
                      required
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      Please enter time in 24-hour format (e.g., 14:30)
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-blue-400 border-b border-gray-700 pb-2">
              Service Location
            </h3>
            
            <div className="space-y-3 mb-4">
              <label className="flex items-center p-4 bg-gray-700 border border-gray-600 rounded-lg cursor-pointer hover:border-gray-500 transition-colors">
                <input
                  type="radio"
                  name="location"
                  value="my-location"
                  checked={locationType === "my-location"}
                  onChange={(e) => setLocationType(e.target.value)}
                  className="mr-3"
                />
                <div className="flex flex-col">
                  <span className="text-white font-medium">Current Location</span>
                  <span className="text-sm text-gray-400">
                    {userLocation !== "Detecting..." ? userLocation : "Detecting your location..."}
                  </span>
                </div>
              </label>
              
              <label className="flex items-center p-4 bg-gray-700 border border-gray-600 rounded-lg cursor-pointer hover:border-gray-500 transition-colors">
                <input
                  type="radio"
                  name="location"
                  value="other-location"
                  checked={locationType === "other-location"}
                  onChange={(e) => setLocationType(e.target.value)}
                  className="mr-3"
                />
                <span className="text-white font-medium">Different Address</span>
              </label>
            </div>

            {locationType === "other-location" && (
              <div className="space-y-4 p-4 bg-gray-700/50 rounded-lg border border-gray-600">
                <input
                  type="text"
                  name="address"
                  placeholder="Street Address"
                  required
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none text-white"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="city"
                    placeholder="City"
                    required
                    className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none text-white"
                  />
                  <input
                    type="text"
                    name="zip"
                    placeholder="ZIP Code"
                    required
                    className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none text-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Booking Summary */}
          <div className="bg-gray-700 p-4 rounded-lg border border-gray-600">
            <h3 className="text-lg font-semibold mb-3 text-blue-400">Booking Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-300">Service:</span>
                <span className="text-white">{service.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Price:</span>
                <span className="text-white font-semibold">${service.discountedPrice || service.price}</span>
              </div>
              {service.discount > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Discount:</span>
                  <span>{service.discount}%</span>
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold transition-colors"
          >
            Confirm Booking
          </button>
        </form>
      </div>
    </div>
  )
}