"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function useAuth(redirectTo = '/home') {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("jwt") || localStorage.getItem("token");
      
      if (!token) {
        console.log("No token found, redirecting to", redirectTo);
        router.replace(redirectTo);
        return;
      }

      try {
        // Verify token with API
        const response = await fetch("http://localhost:1337/api/users/me", {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const userData = await response.json();
          
          // Check if user has the correct role for customer site
          const userRole = userData.role?.name || userData.role?.type || '';
          
          // Prevent merchants from accessing customer site
          if (userRole.toLowerCase() === 'merchant') {
            console.log("Merchant detected, clearing auth and redirecting");
            clearAuthData();
            router.replace(redirectTo);
            return;
          }

          // Only allow customers or authenticated users (fallback for users without specific roles)
          if (userRole && userRole.toLowerCase() !== 'customer' && userRole.toLowerCase() !== 'authenticated') {
            console.log("Invalid role for customer site:", userRole);
            clearAuthData();
            router.replace(redirectTo);
            return;
          }

          setUser(userData);
          setIsAuthenticated(true);
          setIsLoading(false);
        } else {
          // Token is invalid, clear it and redirect
          clearAuthData();
          console.log("Invalid token, redirecting to", redirectTo);
          router.replace(redirectTo);
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        // Clear potentially corrupted data and redirect
        clearAuthData();
        router.replace(redirectTo);
      }
    };

    checkAuth();

    // Listen for storage changes (sign out from other tabs)
    const handleStorageChange = (e) => {
      if (e.key === 'jwt' && !e.newValue) {
        console.log("JWT removed, redirecting to", redirectTo);
        setIsAuthenticated(false);
        setUser(null);
        router.replace(redirectTo);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [router, redirectTo]);

  const clearAuthData = () => {
    localStorage.removeItem("jwt");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userPreferences");
  };

  const signOut = () => {
    clearAuthData();
    
    // Trigger storage event to notify other components
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'jwt',
      newValue: null,
      oldValue: localStorage.getItem('jwt')
    }));
    
    setIsAuthenticated(false);
    setUser(null);
    
    // Force redirect to home page
    window.location.href = redirectTo;
  };

  return {
    isAuthenticated,
    isLoading,
    user,
    signOut,
    clearAuthData
  };
}
