"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignupModal } from "./signup-modal";
import { LoginModal } from "./login-modal";
import { AspectRatioImage } from "@/components/ui/AspectRatioImage";
import { processImageUrl, getImageConfig } from "@/lib/image-utils";

export function Header({ activeLink = "about", hideMyBookings = false }) {
  const [isSignupOpen, setIsSignupOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const router = useRouter();

  // Check auth status
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("jwt");
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        // Fetch user with profile_image populated
        const response = await fetch("http://localhost:1337/api/users/me?populate=profile_image", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const userData = await response.json();
          // Add profile image URL if it exists
          if (userData.profile_image?.url) {
            userData.photoURL = `http://localhost:1337${userData.profile_image.url}`;
          }
          setUser(userData);
        } else {
          localStorage.removeItem("jwt");
        }
      } catch (error) {
        console.error("Auth check failed:", error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
    window.addEventListener("storage", (e) => e.key === "jwt" && checkAuth());
    return () => window.removeEventListener("storage", checkAuth);
  }, []);

  const handleLogout = () => {
    // Clear all authentication data
    localStorage.removeItem("jwt");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userPreferences");
    localStorage.removeItem("customerRememberMe"); // Clear remember me data
    
    // Trigger storage event to notify other components
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'jwt',
      newValue: null,
      oldValue: localStorage.getItem('jwt')
    }));
    
    setUser(null);
    setShowUserDropdown(false);
    
    // Force redirect to home page
    window.location.href = "/home";
  };

  const navLinks = [
    { href: "/home", label: "Home" },
    { href: "/services", label: "Services" },
    { href: "/contact", label: "Contact" },
    { href: "/about", label: "About" },
  ];

  if (isLoading) {
    return (
      <header className="border-b border-gray-800 bg-gray-900 sticky top-0 z-40">
        <nav className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="text-xl font-bold text-white">Fixie Web</div>
            <div className="animate-pulse h-10 w-32 rounded bg-gray-700" />
          </div>
        </nav>
      </header>
    );
  }

  return (
    <header className="border-b border-gray-800 bg-gray-900 sticky top-0 z-40">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/home" className="text-xl font-bold text-white hover:text-blue-400 transition-colors">
            Fixie Web
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors ${
                  activeLink === link.label.toLowerCase()
                    ? "text-blue-400 font-medium"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop Auth Section */}
          <div className="hidden lg:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                {user.role?.name === "merchant" && (
                  <Link 
                    href="/merchant-dashboard" 
                    className="text-blue-400 hover:text-blue-600 transition-colors"
                  >
                    Merchant Dashboard
                  </Link>
                )}

                {!hideMyBookings && (
                  <button
                    onClick={() => router.push("/booked")}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-semibold transition-colors"
                  >
                    My Bookings
                  </button>
                )}

                <div className="relative">
                  <button
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors overflow-hidden"
                    title="Account Settings"
                  >
                    {user.photoURL ? (
                      <AspectRatioImage
                        src={processImageUrl(user.photoURL)}
                        alt="Profile"
                        {...getImageConfig('PROFILE', { className: 'w-full h-full rounded-full' })}
                      />
                    ) : (
                      <span className="flex items-center justify-center w-full h-full">
                        {user.username?.charAt(0).toUpperCase() || 
                         user.email?.charAt(0).toUpperCase() || "U"}
                      </span>
                    )}
                  </button>

                  {/* Dropdown Menu */}
                  {showUserDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-xl py-2 z-50">
                      <div className="px-4 py-3 border-b border-gray-700">
                        <p className="text-sm font-medium text-white">{user.username || 'User'}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                      
                      <Link
                        href="/setting"
                        className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                        onClick={() => setShowUserDropdown(false)}
                      >
                        Account Settings
                      </Link>
                      
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 hover:text-red-300 transition-colors"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setIsLoginOpen(true)}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => setIsSignupOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-semibold transition-colors"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu toggle button */}
          <button
            className="lg:hidden text-white p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden mt-4 pb-4 border-t border-gray-700 pt-4">
            <div className="flex flex-col space-y-4 px-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition-colors ${
                    activeLink === link.label.toLowerCase()
                      ? "text-blue-400 font-medium"
                      : "text-gray-300 hover:text-white"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}

              {user ? (
                <div className="flex flex-col space-y-4 pt-4 border-t border-gray-700">
                  {user.role?.name === "merchant" && (
                    <Link
                      href="/merchant-dashboard"
                      className="text-blue-400 hover:text-blue-600 transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Merchant Dashboard
                    </Link>
                  )}
                  {!hideMyBookings && (
                    <button
                      onClick={() => {
                        router.push("/booked");
                        setIsMobileMenuOpen(false);
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-semibold transition-colors text-left"
                    >
                      My Bookings
                    </button>
                  )}
                  <Link
                    href="/setting"
                    className="text-gray-300 hover:text-white transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Account Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-red-400 hover:text-red-300 transition-colors text-left"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col space-y-4 pt-4 border-t border-gray-700">
                  <button
                    onClick={() => {
                      setIsLoginOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="text-gray-300 hover:text-white transition-colors text-left"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setIsSignupOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

        <SignupModal isOpen={isSignupOpen} onClose={() => setIsSignupOpen(false)} />
        <LoginModal
          isOpen={isLoginOpen}
          onClose={() => setIsLoginOpen(false)}
          onSwitchToSignup={() => {
            setIsLoginOpen(false);
            setIsSignupOpen(true);
          }}
        />
      </header>
    );
}