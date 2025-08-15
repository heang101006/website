"use client";

import Link from "next/link";

export function HeroHomeSection({
  title = "From Screws to Circuits—We've Got You.",
  subtitle = "Everything you own deserves expert care — we fix it all with precision, speed, and reliability. Book your service today!",
  backgroundImage = "/placeholder.svg?height=600&width=1200",
  onServicesClick,
}) {
  return (
    <section
      className="relative py-8 sm:py-10 lg:py-16 text-center border-b border-gray-800 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <div className="absolute inset-0 bg-black/50"></div>
      <div className="relative container mx-auto px-4 ">
        <div className="max-w-4xl mx-auto ">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 sm:mb-8 leading-tight">
            {title}
          </h1>
          <div className="mb-6 sm:mb-8">
            <Link href="/services">
              <button className="border-2 border-blue-500 text-white hover:bg-blue-500/10 px-6 py-3 rounded-md transition-all duration-300 hover:-translate-y-1">
                Our Services
              </button>
            </Link>
          </div>
          <p className="text-base sm:text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
