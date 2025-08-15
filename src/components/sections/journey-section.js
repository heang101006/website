import Image from "next/image";

export function JourneySection({
  sectionHeader = "Our Journey",
  title = "The Fixie Journey",
  subtitle = "Reliable Fixing, Simplified",
  description = "At Fixie, our journey began with a shared passion for solving everyday problems and a mission to make all types of fixing services easier, more accessible, and more reliable. What started as a small team of hands-on enthusiasts has grown into a trusted platform where customers can find skilled fixers for anything from home repairs to tech support—backed by a commitment to quality service and expert knowledge.",
  backgroundImage = "/background-image.png",
  // frontImage = "/fixie-logo.png",
}) {
  return (
    <section className="py-12 sm:py-16 bg-gray-800 border-b border-gray-700">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center max-w-6xl mx-auto">
          <div className="order-2 lg:order-1">
            <p className="text-blue-400 font-semibold text-sm uppercase tracking-wide mb-2">
              {sectionHeader}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">
              {title}
            </h2>
            <p className="text-gray-400 mb-4 sm:mb-6">{subtitle}</p>
            <div className="text-gray-300 leading-relaxed text-sm sm:text-base">
              <p>{description}</p>
            </div>
          </div>
          <div className="order-1 lg:order-2 relative">
            <div className="relative max-w-lg mx-auto">
              <Image
                src={backgroundImage || "/placeholder.svg"}
                alt="Background image"
                width={600}
                height={400}
                className="w-full rounded-3xl"
              />
              {/* <Image
                src={frontImage || "/placeholder.svg"}
                alt="Front image"
                width={200}
                height={200}
                className="absolute bottom-0 left-0 w-1/3 rounded-3xl border-4 border-gray-800"
              /> */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
