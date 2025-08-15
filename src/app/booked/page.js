"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import ConfirmModal from "@/components/sections/ConfirmModal";
import ReviewModal from "@/components/booking/ReviewModal";
import { Header } from "@/components/layout/header";
import { ProtectedPage } from "@/components/auth/ProtectedPage";
import { AspectRatioImage } from "@/components/ui/AspectRatioImage";
import { processImageUrl, getImageConfig } from "@/lib/image-utils";

export default function BookedPage() {
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [showModal, setShowModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewedBookings, setReviewedBookings] = useState(new Set()); // Track reviewed bookings
  const [showBookingDetail, setShowBookingDetail] = useState(false);
  const [selectedBookingDetail, setSelectedBookingDetail] = useState(null);

  const router = useRouter();

  // Get current logged-in user numeric ID from Strapi
  const fetchCurrentUserId = async () => {
    const token = localStorage.getItem("jwt");
    if (!token) throw new Error("No auth token found");

    const res = await fetch("http://localhost:1337/api/users/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Failed to fetch current user");

    const userData = await res.json();
    return userData.id || userData.data?.id;
  };

  // Formatting helpers
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return "N/A";
    const [hours, minutes] = timeString.split(":");
    const hourNum = parseInt(hours, 10);
    const period = hourNum >= 12 ? "PM" : "AM";
    const displayHour = hourNum % 12 || 12;
    return `${displayHour}:${minutes} ${period}`;
  };

  // Check which bookings have reviews
  const checkExistingReviews = async (userId, completedBookings) => {
    try {
      const reviewedSet = new Set();
      
      // For each completed booking, check if a review exists for this specific booking
      for (const booking of completedBookings) {
        if (booking.documentId) {
          // Check for reviews linked to this specific booking
          const reviewUrl = `http://localhost:1337/api/service-reviews?filters[booking][documentId][$eq]=${booking.documentId}`;
          const response = await fetch(reviewUrl);
          const data = await response.json();
          
          if (data.data && data.data.length > 0) {
            console.log(`Found review for booking ${booking.documentId}:`, data.data[0]);
            reviewedSet.add(booking.documentId);
          } else {
            console.log(`No review found for booking ${booking.documentId}`);
          }
        }
      }
      
      setReviewedBookings(reviewedSet);
    } catch (error) {
      console.error("Error checking existing reviews:", error);
    }
  };

  // Generate transaction when booking is completed
  const generateTransactionForBooking = async (booking) => {
    try {
      const userId = await fetchCurrentUserId();
      if (!userId) throw new Error("User not logged in");

      // Check if transaction already exists for this booking
      const existingTransactionUrl = `http://localhost:1337/api/transactions?filters[booking][id][$eq]=${booking.id}`;
      const existingResponse = await fetch(existingTransactionUrl, {
        headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
      });
      const existingData = await existingResponse.json();

      if (existingData.data && existingData.data.length > 0) {
        console.log("Transaction already exists for this booking");
        return;
      }

      // Generate unique transaction code
      const transactionCode = `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

      // Create transaction data
      const transactionData = {
        data: {
          transaction_code: transactionCode,
          service: booking.serviceId,
          price_paid: parseFloat(booking.total_price) || 0,
          transaction_status: "Paid",
          payment_method: "Cash", // Default to Cash, can be updated later
          scheduled_time: new Date().toISOString(),
          booking: booking.id,
          paid_by: userId,
        }
      };

      // Create the transaction
      const response = await fetch("http://localhost:1337/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("jwt")}`,
        },
        body: JSON.stringify(transactionData),
      });

      if (!response.ok) {
        throw new Error(`Failed to create transaction: ${response.status}`);
      }

      const result = await response.json();
      console.log("Transaction created successfully:", result);

      // Refresh transactions to show the new one
      await fetchTransactions();

    } catch (error) {
      console.error("Error generating transaction:", error);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const userId = await fetchCurrentUserId();
      if (!userId) throw new Error("User not logged in");

      // Fetch bookings with service populated including image array and merchant
      const url = `http://localhost:1337/api/bookings?filters[booked_by][id][$eq]=${userId}&populate[service][populate][0]=image&populate[service][populate][1]=merchants&populate[service][populate][2]=merchants.profile_image`;
      const response = await fetch(url);
      const data = await response.json();
      console.log("Raw booking data:", data.data);

      if (data.data) {
        const formattedBookings = data.data.map((item) => {
          // Access service attributes
          const serviceData = item.service || {};
          const imageArray = serviceData.image || [];
          const firstImage = Array.isArray(imageArray) && imageArray.length > 0 ? imageArray[0] : null;
          const imageUrl = firstImage && firstImage.url
            ? firstImage.url.startsWith("http")
              ? firstImage.url
              : `http://localhost:1337${firstImage.url}`
            : '/fallback-icon.png';

          // Extract merchant data
          const merchantData = serviceData.merchants || {};
          const merchant = {
            id: merchantData.id,
            name: merchantData.username || "Unknown Contact",
            email: merchantData.email || "",
            phone: merchantData.phone_number || "",
            businessAddress: merchantData.business_address || "",
            businessName: merchantData.business_name || "Unknown Business",
            profileImage: merchantData.profile_image?.url
              ? merchantData.profile_image.url.startsWith("http")
                ? merchantData.profile_image.url
                : `http://localhost:1337${merchantData.profile_image.url}`
              : "/default-merchant-logo.png",
            isVerified: merchantData.confirmed || false,
            rating: merchantData.rating || 0,
          };

          return {
            id: item.id,
            documentId: item.documentId,
            booking_status: item.booking_status || "pending",
            booking_code: item.booking_code,
            total_price: item.total_price,
            service_date: item.booking_date,
            service_time: item.service_time,
            customer_notes: item.customer_notes,
            location: item.location,
            payment_status: item.payment_status,
            service: {
              title: serviceData.title,
              description: serviceData.description,
              imageUrl: imageUrl,
            },
            merchant: merchant,
            serviceId: serviceData.id,
            servicedocumentId: serviceData.documentId,
            date: formatDate(item.booking_date),
            time: formatTime(item.service_time),
          };
        });

        setBookings(formattedBookings);
        
        // Check which completed bookings have reviews
        const completedBookings = formattedBookings.filter(b => b.booking_status === "completed");
        if (completedBookings.length > 0) {
          await checkExistingReviews(userId, completedBookings);
          
          // Generate transactions for completed bookings that don't have transactions yet
          for (const completedBooking of completedBookings) {
            await generateTransactionForBooking(completedBooking);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const userId = await fetchCurrentUserId();
      if (!userId) throw new Error("User not logged in");

      // Try different populate strategies
      const urls = [
        `http://localhost:1337/api/transactions?filters[paid_by][id][$eq]=${userId}&populate=*`,
        `http://localhost:1337/api/transactions?filters[paid_by][id][$eq]=${userId}&populate[service]=*&populate[booking]=*&populate[paid_by]=*`,
        `http://localhost:1337/api/transactions?filters[paid_by][id][$eq]=${userId}`,
      ];

      let data = null;
      let response = null;

      for (const url of urls) {
        try {
          console.log("Trying URL:", url);
          response = await fetch(url, {
            headers: { 
              Authorization: `Bearer ${localStorage.getItem("jwt")}`,
              'Content-Type': 'application/json'
            },
          });
          
          if (response.ok) {
            data = await response.json();
            console.log("Success with URL:", url);
            console.log("Raw transaction data:", data);
            break;
          } else {
            console.log("Failed with URL:", url, "Status:", response.status);
          }
        } catch (urlError) {
          console.log("Error with URL:", url, urlError);
        }
      }

      if (!data || !response?.ok) {
        throw new Error(`Failed to fetch transactions. Last status: ${response?.status}`);
      }

      if (data.data && Array.isArray(data.data)) {
        const formattedTransactions = data.data.map((item) => {
          console.log("Processing transaction item:", item);
          
          // Handle service data - be flexible with the structure
          const serviceData = item.service || {};
          const imageArray = serviceData.image || [];
          const firstImage = Array.isArray(imageArray) && imageArray.length > 0 ? imageArray[0] : null;
          const imageUrl = firstImage?.url
            ? firstImage.url.startsWith("http")
              ? firstImage.url
              : `http://localhost:1337${firstImage.url}`
            : '/fallback-icon.png';

          // Handle booking data
          const bookingData = item.booking || {};

          return {
            id: item.id,
            documentId: item.documentId,
            transaction_code: item.transaction_code,
            price_paid: item.price_paid,
            transaction_status: item.transaction_status,
            payment_method: item.payment_method,
            scheduled_time: item.scheduled_time,
            service: {
              id: serviceData.id,
              title: serviceData.title || "Unknown Service",
              description: serviceData.description || "",
              imageUrl: imageUrl,
            },
            booking: {
              id: bookingData.id,
              booking_code: bookingData.booking_code,
              booking_status: bookingData.booking_status,
            },
            date: formatDate(item.scheduled_time),
            time: formatTime(item.scheduled_time),
            createdAt: formatDate(item.createdAt),
          };
        });

        console.log("Formatted transactions:", formattedTransactions);
        setTransactions(formattedTransactions);
      } else {
        console.log("No transaction data found or data is not an array:", data);
        setTransactions([]);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
      setTransactions([]);
    }
  };

  const filteredBookings = bookings.filter((b) => b.booking_status === activeTab);

  const filteredTransactions = transactions.filter(
    (t) => activeTab === "transaction-history"
  );

  const tabLabels = {
    pending: "⏳ Pending",
    confirmed: "✅ Confirmed",
    completed: "📦 Completed",
    cancelled: "❌ Cancelled",
    "booking-history": "📋 Booking History",
    "transaction-history": "💳 Transaction History",
  };

  const handleCancel = (bookingDocumentId) => {
    setSelectedBookingId(bookingDocumentId);
    setShowModal(true);
  };

  const confirmCancel = async () => {
    try {
      const booking = bookings.find((b) => b.documentId === selectedBookingId);
      if (!booking) throw new Error("Booking not found");

      await fetch(`http://localhost:1337/api/bookings/${selectedBookingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("jwt")}`,
        },
        body: JSON.stringify({
          data: {
            booking_status: "cancelled",
          },
        }),
      });

      const updated = bookings.map((b) =>
        b.documentId === selectedBookingId ? { ...b, booking_status: "cancelled" } : b
      );
      setBookings(updated);
    } catch (error) {
      console.error("Error cancelling booking:", error);
    } finally {
      closeModal();
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedBookingId(null);
  };

  const handleServiceCardClick = (booking) => {
    setSelectedBookingDetail(booking);
    setShowBookingDetail(true);
  };

  const closeBookingDetail = () => {
    setShowBookingDetail(false);
    setSelectedBookingDetail(null);
  };

  // Function to mark booking as completed and generate transaction
  const markBookingAsCompleted = async (bookingDocumentId) => {
    try {
      const booking = bookings.find((b) => b.documentId === bookingDocumentId);
      if (!booking) throw new Error("Booking not found");

      // Update booking status to completed
      const response = await fetch(`http://localhost:1337/api/bookings/${bookingDocumentId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("jwt")}`,
        },
        body: JSON.stringify({
          data: {
            booking_status: "completed",
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update booking: ${response.status}`);
      }

      // Update local state
      const updatedBookings = bookings.map((b) =>
        b.documentId === bookingDocumentId ? { ...b, booking_status: "completed" } : b
      );
      setBookings(updatedBookings);

      // Generate transaction for the completed booking
      const updatedBooking = { ...booking, booking_status: "completed" };
      await generateTransactionForBooking(updatedBooking);

      console.log("Booking marked as completed and transaction generated");
    } catch (error) {
      console.error("Error marking booking as completed:", error);
    }
  };

  if (loading) {
    return (
      <ProtectedPage redirectTo="/home">
        <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white px-4 py-6 sm:px-8">
          <div className="flex justify-center items-center h-64">
            <p>Loading bookings...</p>
          </div>
        </div>
      </ProtectedPage>
    );
  }

  return (
    <ProtectedPage redirectTo="/home">
      <Header activeLink="booked" hideMyBookings={true} />
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white px-4 py-6 sm:px-8">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center text-sm text-gray-300 hover:text-white hover:-translate-x-1 transition-transform mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Previous Page
        </button>

        <h1 className="text-3xl font-bold mb-6">My Bookings</h1>

        {/* Tab Navigation */}
        <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
          {Object.keys(tabLabels).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 whitespace-nowrap ${
                activeTab === tab
                  ? "bg-blue-600 text-white shadow"
                  : "bg-gray-700 text-gray-300 hover:bg-gray-600"
              }`}
            >
              {tabLabels[tab]}
            </button>
          ))}
        </div>

        {/* Content based on active tab */}
        {activeTab === "transaction-history" ? (
          // Transaction History Content
          filteredTransactions.length === 0 ? (
            <div className="text-center text-gray-400 mt-20">
              <p className="text-lg">No transaction history found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTransactions.map((transaction) => (
                <div
                  key={`${transaction.id}-${transaction.documentId}`}
                  className="bg-gray-800 rounded-2xl p-5"
                >
                  <AspectRatioImage
                    src={processImageUrl(transaction.service.imageUrl)}
                    alt={transaction.service.title || "Service image"}
                    {...getImageConfig('SERVICE_CARD', { className: 'mb-4' })}
                  />

                  <h2 className="text-xl font-semibold mb-2">
                    {transaction.service?.title || "Service"}
                  </h2>

                  <div className="space-y-2 text-gray-300">
                    <p>Transaction Code: {transaction.transaction_code || "N/A"}</p>
                    <p>Amount Paid: ${transaction.price_paid || "0"}</p>
                    <p>Payment Method: {transaction.payment_method || "N/A"}</p>
                    <p>Status: 
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                        transaction.transaction_status === "Paid" 
                          ? "bg-green-600 text-green-100"
                          : transaction.transaction_status === "Pending"
                          ? "bg-yellow-600 text-yellow-100"
                          : "bg-red-600 text-red-100"
                      }`}>
                        {transaction.transaction_status || "Unknown"}
                      </span>
                    </p>
                    <p>Transaction Date: {transaction.createdAt}</p>
                    <p>Scheduled Time: {transaction.date} at {transaction.time}</p>
                    {transaction.booking?.booking_code && (
                      <p>Booking Code: {transaction.booking.booking_code}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === "booking-history" ? (
          // Booking History Content (All bookings regardless of status)
          bookings.length === 0 ? (
            <div className="text-center text-gray-400 mt-20">
              <p className="text-lg">No booking history found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bookings.map((booking) => (
                <div
                  key={`${booking.id}-${booking.documentId}`}
                  className="bg-gray-800 rounded-2xl p-5 cursor-pointer hover:bg-gray-750"
                  onClick={() => handleServiceCardClick(booking)}
                >
                  <AspectRatioImage
                    src={processImageUrl(booking.service.imageUrl)}
                    alt={booking.service.title || "Service image"}
                    {...getImageConfig('SERVICE_CARD', { className: 'mb-4' })}
                  />

                  <h2 className="text-xl font-semibold mb-2">
                    {booking.service?.title || "Service"}
                  </h2>

                  <div className="space-y-2 text-gray-300">
                    <p>Date: {booking.date}</p>
                    <p>Time: {booking.time}</p>
                    <p>Status: 
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                        booking.booking_status === "completed" 
                          ? "bg-green-600 text-green-100"
                          : booking.booking_status === "confirmed"
                          ? "bg-blue-600 text-blue-100"
                          : booking.booking_status === "pending"
                          ? "bg-yellow-600 text-yellow-100"
                          : "bg-red-600 text-red-100"
                      }`}>
                        {booking.booking_status}
                      </span>
                    </p>
                    <p>Booking Code: {booking.booking_code || "N/A"}</p>
                    <p>Total Price: ${booking.total_price || "0"}</p>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          // Current Bookings Content (filtered by status)
          filteredBookings.length === 0 ? (
            <div className="text-center text-gray-400 mt-20">
              <p className="text-lg">
                No {tabLabels[activeTab].toLowerCase()} bookings found.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBookings.map((booking) => (
                <div
                  key={`${booking.id}-${booking.documentId}`}
                  className="bg-gray-800 rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer hover:bg-gray-750"
                  onClick={() => handleServiceCardClick(booking)}
                >
                  <AspectRatioImage
                    src={processImageUrl(booking.service.imageUrl)}
                    alt={booking.service.title || "Service image"}
                    {...getImageConfig('SERVICE_CARD', { className: 'mb-4' })}
                  />

                  <h2 className="text-xl font-semibold mb-2">
                    {booking.service?.title || "Service"}
                  </h2>

                  <div className="space-y-2 text-gray-300">
                    <p>Date: {booking.date}</p>
                    <p>Time: {booking.time}</p>
                    <p>Status: {booking.booking_status}</p>
                    <p>Booking Code: {booking.booking_code || "N/A"}</p>
                    <p>Total Price: ${booking.total_price || "0"}</p>
                  </div>

                  {booking.booking_status === "pending" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent card click
                        handleCancel(booking.documentId);
                      }}
                      className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition"
                    >
                      Cancel Booking
                    </button>
                  )}

                  {booking.booking_status === "confirmed" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent card click
                        markBookingAsCompleted(booking.documentId);
                      }}
                      className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition"
                    >
                      Mark as Completed
                    </button>
                  )}

                  {booking.booking_status === "completed" && (
                    <>
                      {reviewedBookings.has(booking.documentId) ? (
                        <button
                          disabled
                          onClick={(e) => e.stopPropagation()} // Prevent card click
                          className="mt-4 bg-gray-600 text-gray-300 px-4 py-2 rounded-lg text-sm cursor-not-allowed"
                        >
                          ✓ Reviewed
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent card click
                            setSelectedBooking({
                              documentId: booking.documentId,
                              serviceId: booking.serviceId,
                              serviceTitle: booking.service?.title || "Service",
                            });
                            setShowReviewModal(true);
                          }}
                          className="mt-4 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition"
                        >
                          Leave a Review
                        </button>
                      )}
                    </>
                  )}

                </div>
              ))}
            </div>
          )
        )}

        {showModal && (
          <ConfirmModal
            title="Confirm Cancellation"
            message="Are you sure you want to cancel this booking?"
            onConfirm={confirmCancel}
            onCancel={closeModal}
          />
        )}

        {showReviewModal && (
          <ReviewModal
            booking={selectedBooking}
            onClose={() => setShowReviewModal(false)}
            onSubmitted={() => {
              console.log("Review submitted successfully!");
              // Mark this booking as reviewed
              setReviewedBookings(prev => new Set([...prev, selectedBooking.documentId]));
              setShowReviewModal(false);
            }}
          />
        )}

        {showBookingDetail && (
          <BookingDetailModal
            booking={selectedBookingDetail}
            onClose={closeBookingDetail}
          />
        )}

      </div>
    </ProtectedPage>
  );

}

// Booking Detail Modal Component
function BookingDetailModal({ booking, onClose }) {
  if (!booking) return null;

  const getStatusColor = (status) => {
    switch (status) {
      case "pending": return "text-yellow-400 bg-yellow-400/10 border-yellow-400/20";
      case "confirmed": return "text-blue-400 bg-blue-400/10 border-blue-400/20";
      case "completed": return "text-green-400 bg-green-400/10 border-green-400/20";
      case "cancelled": return "text-red-400 bg-red-400/10 border-red-400/20";
      default: return "text-gray-400 bg-gray-400/10 border-gray-400/20";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending": return "⏳";
      case "confirmed": return "✅";
      case "completed": return "📦";
      case "cancelled": return "❌";
      default: return "📋";
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 overflow-y-auto p-4">
      <div className="max-w-2xl mx-auto bg-gray-800 rounded-xl p-8 my-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Booking Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {/* Service Image and Title */}
          <div className="flex items-center gap-4">
            {booking.service.imageUrl && (
              <img
                src={booking.service.imageUrl}
                alt={booking.service.title || "Service image"}
                className="w-20 h-20 object-cover rounded-lg"
              />
            )}
            <div>
              <h3 className="text-xl font-semibold">{booking.service?.title || "Service"}</h3>
              <p className="text-gray-400">{booking.service?.description || ""}</p>
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center gap-3">
            <span className="text-lg">Status:</span>
            <span className={`px-3 py-1 rounded-full border text-sm font-medium ${getStatusColor(booking.booking_status)}`}>
              {getStatusIcon(booking.booking_status)} {booking.booking_status.charAt(0).toUpperCase() + booking.booking_status.slice(1)}
            </span>
          </div>

          {/* Booking Information */}
          <div className="bg-gray-700 rounded-lg p-6">
            <h4 className="text-lg font-semibold mb-4 text-blue-400">Booking Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Booking Code</label>
                <p className="text-white font-mono text-lg">{booking.booking_code || "N/A"}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Total Price</label>
                <p className="text-white text-lg font-semibold">${booking.total_price || "0"}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Service Date</label>
                <p className="text-white">{booking.date}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Service Time</label>
                <p className="text-white">{booking.time}</p>
              </div>
            </div>
          </div>

          {/* Merchant Information */}
          {booking.merchant && (
            <div className="bg-gray-700 rounded-lg p-6">
              <h4 className="text-lg font-semibold mb-4 text-blue-400">Service Provider</h4>
              <div className="flex items-center gap-4">
                <img
                  src={booking.merchant.profileImage}
                  alt={booking.merchant.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-gray-600"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h5 className="text-white font-semibold">{booking.merchant.businessName || booking.merchant.name}</h5>
                    {booking.merchant.isVerified && (
                      <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full">
                        Verified
                      </span>
                    )}
                  </div>
                  {booking.merchant.businessName && booking.merchant.name !== booking.merchant.businessName && (
                    <p className="text-gray-300 text-sm">Contact: {booking.merchant.name}</p>
                  )}
                  {booking.merchant.rating > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      <div className="flex">
                        {Array.from({ length: 5 }, (_, i) => (
                          <svg
                            key={i}
                            className={`w-4 h-4 ${
                              i < booking.merchant.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-400 fill-gray-400"
                            }`}
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="text-gray-300 text-sm">{booking.merchant.rating}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {booking.merchant.email && (
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Email</label>
                    <p className="text-gray-300 text-sm">{booking.merchant.email}</p>
                  </div>
                )}
                {booking.merchant.phone && (
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Phone</label>
                    <p className="text-gray-300 text-sm">{booking.merchant.phone}</p>
                  </div>
                )}
              </div>
              
              {booking.merchant.businessAddress && (
                <div className="mt-4">
                  <label className="block text-sm text-gray-400 mb-1">Business Address</label>
                  <p className="text-gray-300 text-sm">{booking.merchant.businessAddress}</p>
                </div>
              )}
            </div>
          )}

          {/* Additional Information */}
          {booking.customer_notes && (
            <div className="bg-gray-700 rounded-lg p-6">
              <h4 className="text-lg font-semibold mb-4 text-blue-400">Special Notes</h4>
              <p className="text-gray-300">{booking.customer_notes}</p>
            </div>
          )}

          {/* Location */}
          {booking.location && (
            <div className="bg-gray-700 rounded-lg p-6">
              <h4 className="text-lg font-semibold mb-4 text-blue-400">Service Location</h4>
              <p className="text-gray-300">{booking.location}</p>
            </div>
          )}

          {/* Close Button */}
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
