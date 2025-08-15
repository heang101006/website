"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import ConfirmModal from "@/components/sections/ConfirmModal";
import ReviewModal from "./ReviewModal";
import ReceiptModal from "./ReceiptModal";

export default function BookedPage() {
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedServiceForReview, setSelectedServiceForReview] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [selectedBookingForReceipt, setSelectedBookingForReceipt] = useState(null);
  const [transactionData, setTransactionData] = useState(null);

  const router = useRouter();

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

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const userId = await fetchCurrentUserId();
      if (!userId) throw new Error("User not logged in");

      const url = `http://localhost:1337/api/bookings?filters[booked_by][id][$eq]=${userId}&populate[service][populate]=image`;
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
      });
      const data = await response.json();

      if (Array.isArray(data.data)) {
        const formattedBookings = data.data.map((item) => {
          const rawStatus = item.booking_status || "pending";
          const normalizedStatus = rawStatus.trim().toLowerCase();

          const serviceData = item.service?.data?.attributes || {};
          const imageArray = serviceData.image || [];
          const firstImage = imageArray[0] || null;
          const imageUrl = firstImage?.url
            ? firstImage.url.startsWith("http")
              ? firstImage.url
              : `http://localhost:1337${firstImage.url}`
            : null;

          return {
            id: item.id,
            documentId: item.documentId,
            booking_status: normalizedStatus,
            booking_code: item.booking_code,
            total_price: item.total_price,
            service_date: item.booking_date || item.service_date,
            service_time: item.service_time,
            service: {
              id: serviceData.id,
              title: serviceData.title,
              description: serviceData.description,
              imageUrl: imageUrl,
            },
            date: formatDate(item.booking_date || item.service_date),
            time: formatTime(item.service_time),
          };
        });

        setBookings(formattedBookings);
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

      const url = `http://localhost:1337/api/transactions?filters[paid_by][id][$eq]=${userId}&populate[service][populate]=image&populate[booking]=*&populate[paid_by]=*`;
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
      });
      const data = await response.json();

      if (Array.isArray(data.data)) {
        const formattedTransactions = data.data.map((item) => {
          const serviceData = item.service?.data?.attributes || item.service || {};
          const bookingData = item.booking?.data?.attributes || item.booking || {};
          const imageArray = serviceData.image || [];
          const firstImage = imageArray[0] || null;
          const imageUrl = firstImage?.url
            ? firstImage.url.startsWith("http")
              ? firstImage.url
              : `http://localhost:1337${firstImage.url}`
            : null;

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
              title: serviceData.title,
              description: serviceData.description,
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

        setTransactions(formattedTransactions);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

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

  const filteredBookings = bookings.filter(
    (b) => b.booking_status === activeTab
  );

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

  const handleCancel = (bookingId) => {
    setSelectedBookingId(bookingId);
    setShowCancelModal(true);
  };

  const confirmCancel = async () => {
    try {
      const response = await fetch(
        `http://localhost:1337/api/bookings/${selectedBookingId}`,
        {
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
        }
      );

      if (!response.ok) throw new Error("Failed to cancel booking");

      await fetchBookings();
      setShowCancelModal(false);
      setSelectedBookingId(null);
    } catch (error) {
      console.error("Error cancelling booking:", error);
      alert("Failed to cancel booking");
    }
  };

  const closeCancelModal = () => {
    setShowCancelModal(false);
    setSelectedBookingId(null);
  };

  const handleReviewClick = (booking) => {
    setSelectedServiceForReview(booking);
    setShowReviewModal(true);
  };

  const fetchTransactionData = async (bookingId) => {
    try {
      const token = localStorage.getItem("jwt");
      if (!token) throw new Error("No auth token found");

      // Fetch transaction data for the specific booking
      const response = await fetch(
        `http://localhost:1337/api/transactions?filters[booking][id][$eq]=${bookingId}&populate[service]=*&populate[paid_by]=*&populate[booking]=*`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch transaction data");

      const data = await response.json();
      return data.data?.[0] || null;
    } catch (error) {
      console.error("Error fetching transaction data:", error);
      return null;
    }
  };

  const handleReceiptClick = async (booking) => {
    try {
      setSelectedBookingForReceipt(booking);
      const transaction = await fetchTransactionData(booking.id);
      setTransactionData(transaction);
      setShowReceiptModal(true);
    } catch (error) {
      console.error("Error generating receipt:", error);
      alert("Failed to generate receipt. Please try again.");
    }
  };

  const handleTransactionReceiptClick = (transaction) => {
    try {
      // Create a booking-like object from transaction data
      const bookingData = {
        id: transaction.booking?.id || transaction.id,
        documentId: transaction.booking?.documentId || transaction.documentId,
        booking_code: transaction.booking?.booking_code || transaction.transaction_code,
        total_price: transaction.price_paid,
        service: transaction.service,
        date: transaction.date,
        time: transaction.time,
        booking_status: transaction.booking?.booking_status || "completed"
      };

      // Create transaction data object
      const transactionDataForReceipt = {
        id: transaction.id,
        transaction_code: transaction.transaction_code,
        price_paid: transaction.price_paid,
        transaction_status: transaction.transaction_status,
        payment_method: transaction.payment_method,
        scheduled_time: transaction.scheduled_time,
        service: transaction.service,
        booking: transaction.booking,
        paid_by: {
          username: "Current User", // This will be populated from the current user
          email: "user@example.com"  // This will be populated from the current user
        }
      };

      setSelectedBookingForReceipt(bookingData);
      setTransactionData(transactionDataForReceipt);
      setShowReceiptModal(true);
    } catch (error) {
      console.error("Error generating transaction receipt:", error);
      alert("Failed to generate receipt. Please try again.");
    }
  };

  const handleSubmitReview = async (reviewData) => {
    try {
      const response = await fetch("http://localhost:1337/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("jwt")}`,
        },
        body: JSON.stringify({
          data: reviewData,
        }),
      });

      if (!response.ok) throw new Error("Failed to submit review");

      alert("Review submitted successfully!");
      setShowReviewModal(false);
    } catch (error) {
      console.error("Review submission error:", error);
      alert("Failed to submit review");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white px-4 py-6 sm:px-8">
        <div className="flex justify-center items-center h-64">
          <p>Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white px-4 py-6 sm:px-8">
      <button
        onClick={() => router.back()}
        className="flex items-center text-sm text-gray-300 hover:text-white hover:-translate-x-1 transition-transform mb-6"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Back to Previous Page
      </button>

      <h1 className="text-3xl font-bold mb-6">My Bookings</h1>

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
                className="bg-gray-800 rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow duration-300 border-l-4 border-green-500"
              >
                {transaction.service.imageUrl && (
                  <img
                    src={transaction.service.imageUrl}
                    alt={transaction.service.title || "Service image"}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                  />
                )}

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

                <div className="mt-4">
                  <button
                    onClick={() => handleTransactionReceiptClick(transaction)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    View Receipt
                  </button>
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
                className="bg-gray-800 rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow duration-300 border-l-4 border-blue-500"
              >
                {booking.service.imageUrl && (
                  <img
                    src={booking.service.imageUrl}
                    alt={booking.service.title || "Service image"}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                  />
                )}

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

                <div className="mt-4 space-y-2">
                  {booking.booking_status === "completed" && (
                    <button
                      onClick={() => handleReceiptClick(booking)}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Generate Receipt
                    </button>
                  )}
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
                className="bg-gray-800 rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                {booking.service.imageUrl && (
                  <img
                    src={booking.service.imageUrl}
                    alt={booking.service.title || "Service image"}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                  />
                )}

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

                <div className="mt-4 space-y-2">
                  {booking.booking_status === "pending" && (
                    <button
                      onClick={() => handleCancel(booking.documentId)}
                      className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition"
                    >
                      Cancel Booking
                    </button>
                  )}

                  {booking.booking_status === "completed" && (
                    <>
                      <button
                        onClick={() => handleReviewClick(booking)}
                        className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition"
                      >
                        Write Review
                      </button>
                      <button
                        onClick={() => handleReceiptClick(booking)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition flex items-center justify-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Generate Receipt
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {showCancelModal && (
        <ConfirmModal
          title="Confirm Cancellation"
          message="Are you sure you want to cancel this booking?"
          onConfirm={confirmCancel}
          onCancel={closeCancelModal}
        />
      )}

      {showReviewModal && (
        <ReviewModal
          service={selectedServiceForReview}
          onClose={() => setShowReviewModal(false)}
          onSubmit={handleSubmitReview}
        />
      )}

      {showReceiptModal && (
        <ReceiptModal
          booking={selectedBookingForReceipt}
          transaction={transactionData}
          onClose={() => {
            setShowReceiptModal(false);
            setSelectedBookingForReceipt(null);
            setTransactionData(null);
          }}
        />
      )}
    </div>
  );
}
