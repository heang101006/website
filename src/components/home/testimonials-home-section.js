import Image from "next/image";

const defaultTestimonials = [
  {
    id: 1,
    name: "Albert Flores",
    text: "For years, I've trusted my broken iPhone to Fixie, and they've never let me down. The specialist is not only friendly but also incredibly knowledgeable, taking the time to walk me through every repair.",
    image: "/placeholder.svg?height=60&width=60",
    rating: 5,
  },
  {
    id: 2,
    name: "Robert Fox",
    text: "When I faced a sudden issue with my vehicle, Fixie managed to fit me in for an appointment on the same day. Their team quickly diagnosed the problem and had my car back on the road in no time.",
    image: "/placeholder.svg?height=60&width=60",
    rating: 5,
  },
  {
    id: 3,
    name: "Eleanor Pena",
    text: "I encountered an urgent problem with my vehicle and was fortunate to secure a same-day appointment at Fixie. The staff swiftly identified the issue and got my car running again in no time.",
    image: "/placeholder.svg?height=60&width=60",
    rating: 5,
  },
  {
    id: 4,
    name: "Eleanor Pena",
    text: "I encountered an urgent problem with my vehicle and was fortunate to secure a same-day appointment at Fixie. The staff swiftly identified the issue and got my car running again in no time.",
    image: "/placeholder.svg?height=60&width=60",
    rating: 5,
  },
];

export function TestimonialsHomeSection({
  sectionHeader = "Feedbacks",
  title = "What Customers Are Saying",
  subtitle = "Read what our satisfied customers have to say about our services",
  testimonials = defaultTestimonials,
}) {
  return (
    <section className="py-16 bg-gray-900 border-b border-gray-800">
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

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-blue-500 transition-colors"
            >
              <div className="w-15 h-15 rounded-full overflow-hidden mx-auto mb-4 border-2 border-blue-500">
                <Image
                  src={testimonial.image || "/placeholder.svg"}
                  alt={testimonial.name}
                  width={60}
                  height={60}
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="text-gray-400 italic mb-6 leading-relaxed text-sm">
                {testimonial.text}
              </p>

              <h4 className="text-white font-semibold mb-2">
                {testimonial.name}
              </h4>

              <div className="text-yellow-400 text-sm">
                {"★".repeat(testimonial.rating)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
