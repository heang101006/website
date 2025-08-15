"use client";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ProfileSection } from "@/components/settings/profile-section";
import { AccountActionsSection } from "@/components/settings/account-actions-section";
import { ProtectedPage } from "@/components/auth/ProtectedPage";

export default function SettingsPage() {
  const handleProfileUpdate = (profileData) => {
    console.log("Profile updated:", profileData);
    // Handle profile update logic
  };

  const handleAccountAction = (action) => {
    console.log("Account action:", action);
    // Account actions are handled by the AccountActionsSection
  };

  return (
    <ProtectedPage redirectTo="/home">
      <div className="min-h-screen bg-gray-900 text-gray-100">
        <Header activeLink="setting" />

        <main className="py-6 sm:py-10">
          <section className="py-6 sm:py-10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="mb-6 sm:mb-8">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4 flex items-center gap-3 sm:gap-4">
                  <svg
                    className="w-6 h-6 sm:w-8 sm:h-8 text-blue-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  Account Settings
                </h2>
                <p className="text-gray-400 text-base sm:text-lg">
                  Manage your profile, preferences, and security settings
                </p>
              </div>

              <div className="space-y-5 sm:space-y-7">
                <ProfileSection onUpdate={handleProfileUpdate} />
                <AccountActionsSection onAction={handleAccountAction} />
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </ProtectedPage>
  );
}
