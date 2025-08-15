"use client";

import { useState, useEffect } from "react";
import { ToggleSwitch } from "./toggle-switch";

export function PreferencesSection({ onChange }) {
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    marketingEmails: false,
    bookingReminders: true,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedPreferences = localStorage.getItem("userPreferences");
    if (savedPreferences) {
      try {
        const parsed = JSON.parse(savedPreferences);
        setPreferences(prev => ({ ...prev, ...parsed }));
      } catch (err) {
        console.error("Error loading preferences:", err);
      }
    }
  }, []);

  const handleToggle = async (key, value) => {
    setIsLoading(true);
    setError("");
    
    try {
      const newPreferences = { ...preferences, [key]: value };
      setPreferences(newPreferences);
      
      // Save to localStorage
      localStorage.setItem("userPreferences", JSON.stringify(newPreferences));
      
      // Call parent callback if provided
      if (onChange) {
        onChange(key, value);
      }
      
      setSuccessMessage("Preferences updated successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError("Failed to update preferences");
      console.error("Error updating preferences:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Error and Success Messages */}
      {error && (
        <div className="mb-4 p-3 bg-red-900/50 border border-red-500 text-red-300 rounded-lg text-sm">
          {error}
        </div>
      )}
      
      {successMessage && (
        <div className="mb-4 p-3 bg-green-900/50 border border-green-500 text-green-300 rounded-lg text-sm">
          {successMessage}
        </div>
      )}

      <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
        <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-4">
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
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
            />
          </svg>
          Notification Preferences
        </h3>

        <div className="space-y-6">
          <div className="flex justify-between items-center py-5 border-b border-gray-700">
            <div>
              <h4 className="text-white text-lg font-medium mb-2">
                Email Notifications
              </h4>
              <p className="text-gray-400 text-sm">Receive updates and notifications via email</p>
            </div>
            <ToggleSwitch
              checked={preferences.emailNotifications}
              onChange={(value) => handleToggle("emailNotifications", value)}
            />
          </div>

          <div className="flex justify-between items-center py-5 border-b border-gray-700">
            <div>
              <h4 className="text-white text-lg font-medium mb-2">
                SMS Notifications
              </h4>
              <p className="text-gray-400 text-sm">Get text message alerts for important updates</p>
            </div>
            <ToggleSwitch
              checked={preferences.smsNotifications}
              onChange={(value) => handleToggle("smsNotifications", value)}
            />
          </div>

          <div className="flex justify-between items-center py-5 border-b border-gray-700">
            <div>
              <h4 className="text-white text-lg font-medium mb-2">
                Push Notifications
              </h4>
              <p className="text-gray-400 text-sm">Receive browser push notifications</p>
            </div>
            <ToggleSwitch
              checked={preferences.pushNotifications}
              onChange={(value) => handleToggle("pushNotifications", value)}
            />
          </div>

          <div className="flex justify-between items-center py-5 border-b border-gray-700">
            <div>
              <h4 className="text-white text-lg font-medium mb-2">
                Marketing Emails
              </h4>
              <p className="text-gray-400 text-sm">Receive promotional offers and newsletters</p>
            </div>
            <ToggleSwitch
              checked={preferences.marketingEmails}
              onChange={(value) => handleToggle("marketingEmails", value)}
            />
          </div>

          <div className="flex justify-between items-center py-5">
            <div>
              <h4 className="text-white text-lg font-medium mb-2">
                Booking Reminders
              </h4>
              <p className="text-gray-400 text-sm">Get reminders for upcoming appointments</p>
            </div>
            <ToggleSwitch
              checked={preferences.bookingReminders}
              onChange={(value) => handleToggle("bookingReminders", value)}
            />
          </div>
        </div>

        {isLoading && (
          <div className="mt-6 flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-400"></div>
            <span className="ml-2 text-gray-400">Updating preferences...</span>
          </div>
        )}
      </div>
    </>
  );
}
