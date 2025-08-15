// Utility functions and custom hooks for location-related operations

import { useLocation } from '@/context/LocationContext';

/**
 * Custom hook that provides location utilities
 * @returns {Object} Location utilities and data
 */
export const useLocationUtils = () => {
  const { location, coordinates, isLoading, error, updateLocation } = useLocation();

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c; // Distance in kilometers
    return distance;
  };

  // Get distance to a service/merchant
  const getDistanceToLocation = (targetLat, targetLon) => {
    if (!coordinates || !targetLat || !targetLon) return null;
    return calculateDistance(coordinates.lat, coordinates.lon, targetLat, targetLon);
  };

  // Format distance for display
  const formatDistance = (distance) => {
    if (!distance) return 'Distance unknown';
    if (distance < 1) return `${Math.round(distance * 1000)}m away`;
    return `${distance.toFixed(1)}km away`;
  };

  // Check if location is available and valid
  const isLocationValid = () => {
    return location && location !== "Detecting..." && location !== "Location access denied" && location !== "Unable to detect location";
  };

  return {
    location,
    coordinates,
    isLoading,
    error,
    updateLocation,
    calculateDistance,
    getDistanceToLocation,
    formatDistance,
    isLocationValid
  };
};

/**
 * Get user's location for forms and API calls
 * @param {string} fallback - Fallback text if location is not available
 * @returns {string} Location string ready for use
 */
export const useLocationForAPI = (fallback = 'Location not available') => {
  const { location, isLocationValid } = useLocationUtils();
  return isLocationValid() ? location : fallback;
};

/**
 * Location status indicator component
 */
export const LocationStatus = ({ showRefresh = true, className = "" }) => {
  const { location, isLoading, error, updateLocation } = useLocation();

  if (isLoading) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="animate-spin w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full"></div>
        <span className="text-gray-400">Detecting location...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <span className="text-red-400">📍 {location}</span>
        {showRefresh && (
          <button onClick={updateLocation} className="text-blue-400 hover:text-blue-300">
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-green-400">📍 {location}</span>
      {showRefresh && (
        <button onClick={updateLocation} className="text-blue-400 hover:text-blue-300 text-sm">
          Update
        </button>
      )}
    </div>
  );
};
