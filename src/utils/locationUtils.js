/**
 * Location utility functions for formatting and handling address data
 */

/**
 * Format detailed location object into different address formats
 */
export const formatAddress = (detailedLocation, format = 'full') => {
  if (!detailedLocation) return 'Location not available';

  const { street, houseNumber, neighborhood, city, state, country, postcode } = detailedLocation;

  switch (format) {
    case 'short':
      return `${city}, ${country}`;
    
    case 'medium':
      return `${neighborhood || city}, ${state || country}`;
    
    case 'detailed':
      // Show comprehensive address details: street, neighborhood, district, city, state, postcode, country
      const parts = [];
      if (houseNumber && street) parts.push(`${houseNumber} ${street}`);
      else if (street) parts.push(street);
      if (detailedLocation.neighborhood && detailedLocation.neighborhood !== city) parts.push(detailedLocation.neighborhood);
      if (detailedLocation.district && detailedLocation.district !== city && detailedLocation.district !== detailedLocation.neighborhood) parts.push(detailedLocation.district);
      if (city) parts.push(city);
      if (state && state !== city && state !== country) parts.push(state);
      if (postcode) parts.push(postcode);
      if (country) parts.push(country);
      return parts.filter(part => part && part.trim()).join(', ') || 'Address not available';
    
    case 'full':
      return detailedLocation.fullAddress || `${houseNumber} ${street}, ${city}, ${country}`.trim().replace(/^,\s*/, '');
    
    case 'street':
      return `${houseNumber} ${street}`.trim() || 'Street not specified';
    
    case 'city-state':
      return state ? `${city}, ${state}` : city;
    
    case 'formatted':
      return detailedLocation.formatted || 'Address not available';
    
    default:
      return detailedLocation.fullAddress || `${city}, ${country}`;
  }
};

/**
 * Get distance between two coordinates (Haversine formula)
 */
export const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in kilometers
  return d;
};

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

/**
 * Get address suggestions from OpenStreetMap Nominatim API
 */
export const getAddressSuggestions = async (query) => {
  if (!query || query.trim().length < 3) return [];

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
    );
    const data = await response.json();

    return data.map(item => ({
      street: item.address?.road || item.address?.street || "",
      houseNumber: item.address?.house_number || "",
      neighborhood: item.address?.neighbourhood || item.address?.suburb || "",
      district: item.address?.city_district || item.address?.district || "",
      city: item.address?.city || item.address?.town || item.address?.village || "",
      state: item.address?.state || item.address?.region || "",
      postcode: item.address?.postcode || "",
      country: item.address?.country || "",
      countryCode: item.address?.country_code || "",
      formatted: item.display_name || "",
      fullAddress: item.display_name || "",
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon)
    }));
  } catch (error) {
    console.error('Error fetching address suggestions:', error);
    return [];
  }
};

/**
 * Geocode an address to get coordinates
 */
export const geocodeAddress = async (address) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&addressdetails=1`
    );
    const data = await response.json();
    
    if (data.length > 0) {
      const item = data[0];
      return {
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
        address: {
          street: item.address?.road || item.address?.street || "",
          houseNumber: item.address?.house_number || "",
          neighborhood: item.address?.neighbourhood || item.address?.suburb || "",
          district: item.address?.city_district || item.address?.district || "",
          city: item.address?.city || item.address?.town || item.address?.village || "",
          state: item.address?.state || item.address?.region || "",
          postcode: item.address?.postcode || "",
          country: item.address?.country || "",
          countryCode: item.address?.country_code || "",
          formatted: item.display_name || "",
          fullAddress: item.display_name || ""
        }
      };
    }
    return null;
  } catch (error) {
    console.error('Error geocoding address:', error);
    return null;
  }
};
