"use client";

import { useAuth } from "@/hooks/useAuth";

export function ProtectedPage({ children, redirectTo = "/home" }) {
  const { isAuthenticated, isLoading } = useAuth(redirectTo);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated (redirect will happen in useAuth)
  if (!isAuthenticated) {
    return null;
  }

  return children;
}
