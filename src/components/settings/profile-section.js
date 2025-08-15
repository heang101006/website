"use client";

import Image from "next/image";
import { EmailChangeModal } from "./email-change-modal";
import { useState, useRef, useEffect } from "react";
import { AspectRatioImage } from "@/components/ui/AspectRatioImage";
import { processImageUrl, getImageConfig } from "@/lib/image-utils";

export function ProfileSection() {
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [profileData, setProfileData] = useState({
    id: null,
    username: "",
    displayName: "",
    email: "",
    phone: "",
    photoURL: ""
  });
  const [originalUsername, setOriginalUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const fileInputRef = useRef(null);

  // Fetch user data on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      setIsLoading(true);
      setError("");
      
      try {
        // Try both token keys for compatibility
        const token = localStorage.getItem("jwt") || localStorage.getItem("token");
        if (!token) throw new Error("No authentication token found");

        // Fetch with profile_image populated
        const response = await fetch("http://localhost:1337/api/users/me?populate=profile_image", {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error?.message || `Failed to fetch user data (${response.status})`);
        }

        const userData = await response.json();
        console.log("Fetched User Data:", userData);

        // Get profile image URL correctly, prepend host if url exists
        const photoURL = userData.profile_image?.url
          ? `http://localhost:1337${userData.profile_image.url}`
          : "/fallback-icon.png";

        setProfileData({
          id: userData.id,
          username: userData.username || "",
          displayName: userData.displayName || userData.username || "",
          email: userData.email || "",
          phone: userData.phone_number || "",
          photoURL
        });
        setOriginalUsername(userData.username || "");
      } catch (err) {
        console.error("Error fetching user data:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const updateUser = async (data) => {
    // Try both token keys for compatibility
    const token = localStorage.getItem("jwt") || localStorage.getItem("token");
    if (!token) throw new Error("No authentication token found");
    if (!profileData.id) throw new Error("User ID not loaded yet");

    const response = await fetch(
      `http://localhost:1337/api/users/${profileData.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(data)
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Failed to update profile");
    }

    return await response.json();
  };

  const handleUsernameEdit = () => {
    setOriginalUsername(profileData.username);
    setIsEditingUsername(true);
  };

  const handleUsernameSave = async () => {
    if (!profileData.username.trim()) {
      setError("Username cannot be empty!");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await updateUser({
        username: profileData.username,
        displayName: profileData.displayName
      });

      setIsEditingUsername(false);
      setSuccessMessage("Profile updated successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.message);
      setProfileData((prev) => ({ ...prev, username: originalUsername }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleUsernameCancel = () => {
    setProfileData({ ...profileData, username: originalUsername });
    setIsEditingUsername(false);
  };

  const handleInputChange = (field, value) => {
    setProfileData({ ...profileData, [field]: value });
  };

  const handleEmailChange = async (newEmailData) => {
    setIsLoading(true);
    setError("");

    try {
      await updateUser({
        email: newEmailData.newEmail,
        currentPassword: newEmailData.currentPassword
      });

      setIsEmailModalOpen(false);
      setSuccessMessage(
        "Email updated successfully! A verification email has been sent."
      );
      setTimeout(() => setSuccessMessage(""), 3000);
      setProfileData((prev) => ({ ...prev, email: newEmailData.newEmail }));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAllChanges = async () => {
    setIsLoading(true);
    setError("");

    try {
      await updateUser({
        username: profileData.username,
        displayName: profileData.displayName,
        phone_number: profileData.phone
      });

      setIsEditingUsername(false);
      setSuccessMessage("Profile updated successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a valid image (JPEG, PNG, GIF, WEBP)");
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError("File size must be less than 5MB");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("jwt") || localStorage.getItem("token");
      if (!token) throw new Error("No authentication token found");

      const formData = new FormData();
      formData.append("files", file);

      const uploadResponse = await fetch(
        "http://localhost:1337/api/upload",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData
        }
      );

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(errorData.error?.message || "Failed to upload image");
      }

      const [uploadedFile] = await uploadResponse.json();
      console.log("Uploaded file:", uploadedFile);

      await updateUser({
        profile_image: uploadedFile.id
      });

      setProfileData((prev) => ({
        ...prev,
        photoURL: `http://localhost:1337${uploadedFile.url}?${Date.now()}`
      }));

      setSuccessMessage("Profile picture updated successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.message || "Failed to update profile picture");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePhotoClick = () => {
    fileInputRef.current?.click();
  };

  // Show loading state while fetching initial profile data
  if (isLoading && !profileData.id) {
    return (
      <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading profile data...</p>
          </div>
        </div>
      </div>
    );
  }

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

    {/* Hidden file input */}
    <input
      type="file"
      accept="image/*"
      ref={fileInputRef}
      className="hidden"
      onChange={handleFileChange}
      disabled={isLoading}
    />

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
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
        Profile Information
      </h3>

      {/* Profile Picture */}
      <div className="flex items-end gap-8 mb-8">
        <div className="relative">
          <div className="w-[120px] h-[120px] rounded-full border-4 border-blue-400 overflow-hidden bg-gray-700">
            <AspectRatioImage
              src={processImageUrl(profileData.photoURL)}
              alt="Profile Picture"
              {...getImageConfig('PROFILE', { className: 'w-full h-full' })}
            />
          </div>
          {isLoading && (
            <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
            </div>
          )}
        </div>
        <button
          onClick={handleChangePhotoClick}
          disabled={isLoading}
          className={`bg-transparent border border-blue-400 text-blue-400 px-6 py-3 rounded-md transition-all duration-300 flex items-center gap-3 ${
            isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-400/10'
          }`}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          {isLoading ? 'Uploading...' : 'Change Photo'}
        </button>
      </div>

      {/* Form */}
      <form className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Username */}
          <div className="space-y-3">
            <label htmlFor="username" className="block text-gray-400 text-sm">
              Username
            </label>
            <div className="relative">
              <svg
                className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <input
                type="text"
                id="username"
                value={profileData.username}
                onChange={(e) =>
                  handleInputChange("username", e.target.value)
                }
                readOnly={!isEditingUsername || isLoading}
                disabled={isLoading}
                className={`w-full pl-12 pr-4 py-4 bg-gray-900 border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-400 read-only:bg-gray-800 ${
                  isLoading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              />
            </div>
            <div className="flex gap-3">
              {!isEditingUsername ? (
                <button
                  type="button"
                  onClick={handleUsernameEdit}
                  disabled={isLoading}
                  className={`bg-blue-400/10 text-blue-400 px-3 py-2 rounded text-sm flex items-center gap-2 ${
                    isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-400/20'
                  } transition-colors`}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                  Edit
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleUsernameSave}
                    disabled={isLoading}
                    className={`bg-blue-500 text-white px-3 py-2 rounded text-sm flex items-center gap-2 ${
                      isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-600'
                    } transition-colors`}
                  >
                    {isLoading ? (
                      'Saving...'
                    ) : (
                      <>
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Save
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleUsernameCancel}
                    disabled={isLoading}
                    className={`bg-gray-600 text-gray-300 px-3 py-2 rounded text-sm flex items-center gap-2 ${
                      isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-500'
                    } transition-colors`}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Display Name */}
          <div className="space-y-3">
            <label
              htmlFor="displayName"
              className="block text-gray-400 text-sm"
            >
              Display Name
            </label>
            <div className="relative">
              <svg
                className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
              </svg>
              <input
                type="text"
                id="displayName"
                value={profileData.displayName}
                onChange={(e) =>
                  handleInputChange("displayName", e.target.value)
                }
                disabled={isLoading}
                className={`w-full pl-12 pr-4 py-4 bg-gray-900 border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-400 ${
                  isLoading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-3">
            <label htmlFor="email" className="block text-gray-400 text-sm">
              Email Address
            </label>
            <div className="relative">
              <svg
                className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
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
              <input
                type="email"
                id="email"
                value={profileData.email}
                readOnly
                className="w-full pl-12 pr-4 py-4 bg-gray-800 border border-gray-600 rounded-md text-white"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsEmailModalOpen(true)}
                disabled={isLoading}
                className={`bg-blue-400/10 text-blue-400 px-3 py-2 rounded text-sm flex items-center gap-2 ${
                  isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-400/20'
                } transition-colors`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                Change Email
              </button>
              <button
                type="button"
                className="bg-green-500/10 text-green-400 px-3 py-2 rounded text-sm flex items-center gap-2"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Verified
              </button>
            </div>
          </div>

          {/* Phone */}
          <div className="space-y-3">
            <label htmlFor="phone" className="block text-gray-400 text-sm">
              Phone Number
            </label>
            <div className="relative">
              <svg
                className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              <input
                type="tel"
                id="phone"
                value={profileData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                disabled={isLoading}
                className={`w-full pl-12 pr-4 py-4 bg-gray-900 border border-gray-600 rounded-md text-white focus:outline-none focus:border-blue-400 ${
                  isLoading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              />
            </div>
          </div>
        </div>

        {/* Save All Changes Button */}
        <div className="pt-4">
          <button
            type="button"
            onClick={handleSaveAllChanges}
            disabled={isLoading}
            className={`w-full md:w-auto px-6 py-3 rounded-lg font-medium transition-colors ${
              isLoading
                ? 'bg-blue-700 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            } text-white flex justify-center items-center gap-2`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save All Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>

    <EmailChangeModal
      isOpen={isEmailModalOpen}
      onClose={() => setIsEmailModalOpen(false)}
      currentEmail={profileData.email}
      onSubmit={handleEmailChange}
      isLoading={isLoading}
    />
  </>
)}