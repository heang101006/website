"use client";

import { SessionProvider } from "next-auth/react";
import { LocationProvider } from "@/context/LocationContext";
import { AuthProvider } from "@/context/AuthContext";

export function Providers({ children }) {
  return (
    <SessionProvider>
      <AuthProvider>
        <LocationProvider>
          {children}
        </LocationProvider>
      </AuthProvider>
    </SessionProvider>
  );
}