"use client";

import { useState, useEffect } from "react";

export function EmailChangeModal({ isOpen, onClose, currentEmail, onSubmit }) {
  const [formData, setFormData] = useState({
    newEmail: "",
    confirmEmail: "",
    currentPassword: "",
  });

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.newEmail !== formData.confirmEmail) {
      alert("Email addresses do not match!");
      return;
    }

    if (formData.newEmail === currentEmail) {
      alert("New email cannot be the same as current email!");
      return;
    }

    if (onSubmit) {
      onSubmit(formData);
    }

    setFormData({ newEmail: "", confirmEmail: "", currentPassword: "" });
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-50 w-full max-w-md mx-4 bg-gray-800 border border-gray-700 rounded-lg shadow-lg">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <svg
                className="w-6 h-6 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              Change Email Address
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors text-2xl"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="currentEmail"
                className="block text-gray-400 text-sm mb-2"
              >
                Current Email
              </label>
              <input
                type="email"
                id="currentEmail"
                value={currentEmail}
                readOnly
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md text-white"
              />
            </div>

            <div>
              <label
                htmlFor="newEmail"
                className="block text-gray-400 text-sm mb-2"
              >
                New Email Address
              </label>
              <input
                type="email"
                id="newEmail"
                value={formData.newEmail}
                onChange={(e) => handleChange("newEmail", e.target.value)}
                placeholder="Enter new email"
                required
                className="w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-400"
              />
            </div>

            <div>
              <label
                htmlFor="confirmEmail"
                className="block text-gray-400 text-sm mb-2"
              >
                Confirm New Email
              </label>
              <input
                type="email"
                id="confirmEmail"
                value={formData.confirmEmail}
                onChange={(e) => handleChange("confirmEmail", e.target.value)}
                placeholder="Confirm new email"
                required
                className="w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-400"
              />
            </div>

            <div>
              <label
                htmlFor="currentPassword"
                className="block text-gray-400 text-sm mb-2"
              >
                Current Password
              </label>
              <input
                type="password"
                id="currentPassword"
                value={formData.currentPassword}
                onChange={(e) =>
                  handleChange("currentPassword", e.target.value)
                }
                placeholder="Enter your password"
                required
                className="w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-400"
              />
            </div>

            <div className="flex gap-4 justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 bg-transparent border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                Update Email
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
