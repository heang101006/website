import Image from "next/image";

const defaultSteps = [
  {
    number: "01",
    title: "Preview & Check",
    description:
      "Easily book your repair appointment online. Select your preferred time and location, and get your broken item back in top shape—fast and hassle-free.",
  },
  {
    number: "02",
    title: "Talk to a Specialist",
    description:
      "Quick and easy way to share details about your problem. Let us know what's wrong, and we'll make sure to address it with precision and care.",
  },
  {
    number: "03",
    title: "Book Appointment",
    description:
      "Choose where you'd like your service: at your home (mobile service) or at the service center. Pick the option that suits you, and we'll take care of everything!",
  },
  {
    number: "04",
    title: "Repair Phase",
    description:
      "Specialist will repair your broken stuff in the according time that you set, then the payment could be an online payment or physical payment, it is your choice",
  },
  {
    number: "05",
    title: "Walk Away Confidently",
    description:
      "Drive away with confidence. After our expert repairs, your things is ready to be used again.",
  },
];

export function ProcessSection({
  sectionHeader = "Service Processes",
  title = "Why Choose Fixie?",
  subtitle = "A smooth and transparent process for all your repair needs.",
  steps = defaultSteps,
  processImage = "/fixie-logo.png",
}) {
  return (
    <section className="py-16 bg-gradient-to-br from-gray-800 to-gray-900 border-b border-gray-700">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-blue-400 font-semibold text-sm uppercase tracking-wide mb-2">
            {sectionHeader}
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            {title}
          </h2>
          <p className="text-gray-400 text-lg">{subtitle}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          {/* Steps */}
          <div className="space-y-8">
            {steps.map((step) => (
              <div key={step.number} className="flex gap-4">
                <div className="text-2xl font-bold text-blue-400 min-w-[50px]">
                  {step.number}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-gray-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Process Image */}
          <div className="order-first lg:order-last">
            <div className="rounded-lg overflow-hidden shadow-2xl border border-gray-700">
              <Image
                src={processImage || "/placeholder.svg"}
                alt="Repair Process"
                width={600}
                height={400}
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
