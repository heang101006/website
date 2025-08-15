"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

export function AccountActionsSection({ onAction }) {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState({
    changePassword: false,
    signOut: false,
  });
  const [error, setError] = useState(null);

  // Show dropdown for change password (instead of modal)
  const [showChangePasswordDropdown, setShowChangePasswordDropdown] = useState(false);

  // Inputs state for change password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [dropdownError, setDropdownError] = useState("");
  const [dropdownLoading, setDropdownLoading] = useState(false);

  // Ref for dropdown container to detect outside clicks
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowChangePasswordDropdown(false);
        clearDropdownForm();
      }
    }
    if (showChangePasswordDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showChangePasswordDropdown]);

  const clearDropdownForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setDropdownError("");
    setDropdownLoading(false);
  };

  const actions = [
    {
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
          />
        </svg>
      ),
      label: "Change Password",
      action: "changePassword",
      danger: false,
    },
    {
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
          />
        </svg>
      ),
      label: "Sign Out",
      action: "signOut",
      danger: true,
    },
  ];

  const handleAction = async (action) => {
    try {
      setIsLoading((prev) => ({ ...prev, [action]: true }));
      setError(null);

      switch (action) {
        case "changePassword":
          setShowChangePasswordDropdown((prev) => !prev);
          break;
        case "signOut":
          await handleSignOut();
          break;
        default:
          if (onAction) onAction(action);
      }
    } catch (err) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading((prev) => ({ ...prev, [action]: false }));
    }
  };

  const handleSignOut = async () => {
    const confirmSignOut = confirm("Are you sure you want to sign out?");
    if (!confirmSignOut) return;

    try {
      // Clear all possible token keys
      localStorage.removeItem("jwt");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("userPreferences");
      
      // Trigger storage event to notify other components
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'jwt',
        newValue: null,
        oldValue: localStorage.getItem('jwt')
      }));
      
      // Force redirect to home page
      window.location.href = "/home";
      
    } catch (error) {
      console.warn("Sign out error:", error);
      // Still proceed with sign out even if there's an error
      window.location.href = "/home";
    }
  };

const handleChangePasswordSubmit = async (e) => {
  e.preventDefault();
  setDropdownError("");

  // Validate inputs
  if (!currentPassword || !newPassword || !confirmPassword) {
    setDropdownError("All fields are required");
    return;
  }

  if (newPassword.length < 6) {
    setDropdownError("New password must be at least 6 characters");
    return;
  }

  if (newPassword !== confirmPassword) {
    setDropdownError("Passwords do not match");
    return;
  }

  setDropdownLoading(true);

  try {
    const token = localStorage.getItem('jwt') || localStorage.getItem('token');
    if (!token) throw new Error("Not authenticated");

    const response = await fetch('http://localhost:1337/api/auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        currentPassword,
        password: newPassword,
        passwordConfirmation: confirmPassword,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.error?.message || "Password change failed");
    }

    alert("Password changed successfully!");
    setShowChangePasswordDropdown(false);
    clearDropdownForm();
  } catch (err) {
    setDropdownError(err.message || "Failed to change password");
  } finally {
    setDropdownLoading(false);
  }
};
  return (
    <div className="bg-gray-800 rounded-xl p-8 border border-red-500/30 relative">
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
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
        Account Actions
      </h3>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-md">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {actions.map((action) => (
          <div key={action.action} className="relative">
            <button
              onClick={() => handleAction(action.action)}
              disabled={isLoading[action.action]}
              className={`w-full bg-gray-700 border border-gray-600 hover:bg-gray-600 hover:border-blue-400 text-white p-4 rounded-md transition-all duration-300 flex items-center gap-4 ${
                action.danger
                  ? "text-red-400 border-red-500/50 hover:bg-red-500/10 hover:border-red-400"
                  : ""
              } ${isLoading[action.action] ? "opacity-70 cursor-not-allowed" : ""}`}
            >
              {isLoading[action.action] ? (
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : (
                action.icon
              )}
              {action.label}
            </button>

            {/* Dropdown form for Change Password */}
            {action.action === "changePassword" && showChangePasswordDropdown && (
              <div
                ref={dropdownRef}
                className="absolute top-full left-0 mt-2 w-full bg-gray-700 p-4 rounded-md shadow-lg z-50"
              >
                {dropdownError && (
                  <div className="mb-2 text-red-400 font-medium">{dropdownError}</div>
                )}
                <form onSubmit={handleChangePasswordSubmit} className="space-y-3">
                  <input
                    type="password"
                    placeholder="Current Password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full p-2 rounded border border-gray-500 bg-gray-800 text-white"
                    required
                    autoFocus
                  />
                  <input
                    type="password"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full p-2 rounded border border-gray-500 bg-gray-800 text-white"
                    required
                  />
                  <input
                    type="password"
                    placeholder="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full p-2 rounded border border-gray-500 bg-gray-800 text-white"
                    required
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowChangePasswordDropdown(false);
                        clearDropdownForm();
                      }}
                      disabled={dropdownLoading}
                      className="px-4 py-2 rounded bg-gray-600 hover:bg-gray-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={dropdownLoading}
                      className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      {dropdownLoading ? "Changing..." : "Change Password"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
