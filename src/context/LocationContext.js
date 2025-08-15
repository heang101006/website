"use client";
import { createContext, useContext, useState, useEffect } from 'react';

const LocationContext = createContext();

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState("Detecting...");
  const [coordinates, setCoordinates] = useState(null);
  const [detailedLocation, setDetailedLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load stored location on mount
  useEffect(() => {
    const storedLocation = localStorage.getItem('userLocation');
    const storedCoordinates = localStorage.getItem('userCoordinates');
    const storedDetailedLocation = localStorage.getItem('userDetailedLocation');
    
    if (storedLocation && storedCoordinates && storedDetailedLocation) {
      setLocation(storedLocation);
      setCoordinates(JSON.parse(storedCoordinates));
      setDetailedLocation(JSON.parse(storedDetailedLocation));
    } else {
      fetchLocation();
    }
  }, []);

  const fetchLocation = async () => {
    setIsLoading(true);
    setError(null);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };

          // Reverse geocoding to get detailed address
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}&zoom=18&addressdetails=1`
            );
            const data = await response.json();
            
            // Extract detailed location information
            const address = data.address || {};
            const city = address.city || address.town || address.village || "Unknown";
            const country = address.country || "";
            const locationString = `${city}, ${country}`;

            // Create detailed location object
            const detailed = {
              street: address.road || address.street || "",
              houseNumber: address.house_number || "",
              neighborhood: address.neighbourhood || address.suburb || address.quarter || "",
              district: address.city_district || address.district || "",
              city: city,
              state: address.state || address.region || address.province || "",
              postcode: address.postcode || "",
              country: country,
              countryCode: address.country_code || "",
              formatted: data.display_name || locationString,
              fullAddress: `${address.house_number || ''} ${address.road || ''}, ${city}, ${country}`.trim().replace(/^,\s*/, ''),
              // Additional detailed fields
              village: address.village || "",
              town: address.town || "",
              municipality: address.municipality || "",
              county: address.county || "",
            };

            // Store in state
            setLocation(locationString);
            setCoordinates(coords);
            setDetailedLocation(detailed);

            // Store in localStorage for persistence
            localStorage.setItem('userLocation', locationString);
            localStorage.setItem('userCoordinates', JSON.stringify(coords));
            localStorage.setItem('userDetailedLocation', JSON.stringify(detailed));

          } catch (geocodeError) {
            console.warn('Geocoding failed, using coordinates only:', geocodeError);
            setLocation(`${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`);
            setCoordinates(coords);
            
            // Store basic location info
            localStorage.setItem('userLocation', `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`);
            localStorage.setItem('userCoordinates', JSON.stringify(coords));
          }

          setIsLoading(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setLocation("Location access denied");
          setError("Location access denied");
          setIsLoading(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 600000 // Cache for 10 minutes
        }
      );
    } else {
      setLocation("Geolocation not supported");
      setError("Geolocation not supported");
      setIsLoading(false);
    }
  };

  const updateLocation = async () => {
    // Clear stored location and fetch fresh
    localStorage.removeItem('userLocation');
    localStorage.removeItem('userCoordinates');
    localStorage.removeItem('userDetailedLocation');
    setDetailedLocation(null);
    await fetchLocation();
  };

  const clearLocation = () => {
    setLocation("Detecting...");
    setCoordinates(null);
    setDetailedLocation(null);
    setError(null);
    localStorage.removeItem('userLocation');
    localStorage.removeItem('userCoordinates');
    localStorage.removeItem('userDetailedLocation');
  };

  const value = {
    location,
    coordinates,
    detailedLocation,
    isLoading,
    error,
    updateLocation,
    clearLocation,
    fetchLocation
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};
