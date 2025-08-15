"use client";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/sections/hero-section";
import { JourneySection } from "@/components/sections/journey-section";
import { FeaturesSection } from "@/components/sections/features-section";
import { StatsSection } from "@/components/sections/stats-section";
import { TeamSection } from "@/components/sections/team-section";
import { CTASection } from "@/components/sections/cta-section";

export default function AboutPage() {
  const handleBookAppointment = () => {
    // Handle booking logic
    console.log("Book appointment clicked");
  };

  const handleContactUs = () => {
    // Handle contact logic
    console.log("Contact us clicked");
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <Header activeLink="about" />

      <HeroSection />

      <JourneySection />

      {/* Dynamic Features Section - Shows real-time service statistics */}
      <FeaturesSection 
        useDynamicData={true}
        sectionHeader="Platform Statistics"
        title="Real-Time Service Platform Analytics"
      />

      {/* Dynamic Stats Section - Shows live platform metrics */}
      <StatsSection useDynamicData={true} />

      <TeamSection />

      {/* <CTASection
        onPrimaryClick={handleBookAppointment}
        onSecondaryClick={handleContactUs}
      /> */}

      <Footer />
    </div>
  );
}
