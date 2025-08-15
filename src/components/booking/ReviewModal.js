"use client";

import { useState } from "react";

export default function ReviewModal({ booking, onClose, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const token = localStorage.getItem("jwt");
      if (!token) {
        throw new Error("You must be logged in to leave a review.");
      }

      // Get current user id
      const userRes = await fetch("http://localhost:1337/api/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const userData = await userRes.json();
      const userId = userData.id;

      // Post review to Strapi with booking relation
      const res = await fetch("http://localhost:1337/api/service-reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          data: {
            rating,
            comment,
            service: booking.serviceId,
            user: userId,
            booking: booking.id || booking.documentId, // Link to specific booking
          },
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to submit review.");
      }

      onSubmitted?.();
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50">
      <div className="bg-gray-900 rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-white mb-4">
          Leave a Review for {booking.serviceTitle}
        </h2>

        <label className="block mb-2 text-gray-300">Rating</label>
        <div className="flex gap-2 mb-4">
          {[1, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              onClick={() => setRating(num)}
              className={`text-2xl ${
                num <= rating ? "text-yellow-400" : "text-gray-500"
              }`}
            >
              ★
            </button>
          ))}
        </div>

        <label className="block mb-2 text-gray-300">Comment</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows="4"
          className="w-full p-2 rounded bg-gray-800 text-white mb-4"
          placeholder="Write your review here..."
        />

        {errorMsg && <p className="text-red-500 mb-3">{errorMsg}</p>}

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      </div>
    </div>
  );
}
