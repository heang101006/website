"use client";

export function CTASection({
  sectionHeader = "Blogs",
  title = "See More Services in Action",
  videoSrc = "your-video.mp4",
  videoPoster = "/placeholder.svg?height=400&width=800",
  primaryButtonText = "Book Appointment",
  secondaryButtonText = "Contact Us",
  onPrimaryClick,
  onSecondaryClick,
}) {
  return (
    <section className="py-12 sm:py-16 bg-gray-800 border-b border-gray-700">
      <div className="container mx-auto px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <p className="text-blue-400 font-semibold text-sm uppercase tracking-wide mb-2">
            {sectionHeader}
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-6 sm:mb-8">
            {title}
          </h2>

          <div className="rounded-lg overflow-hidden shadow-2xl mb-6 sm:mb-8">
            <video className="w-full" controls poster={videoPoster}>
              <source src={videoSrc} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 sm:px-8 py-3 rounded-md transition-colors"
              onClick={onPrimaryClick}
            >
              {primaryButtonText}
            </button>
            <button
              className="border border-blue-500 text-blue-400 hover:bg-blue-500/10 px-6 sm:px-8 py-3 bg-transparent rounded-md transition-colors"
              onClick={onSecondaryClick}
            >
              {secondaryButtonText}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
