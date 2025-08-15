export function HeroSection({
  title = "From Screws to Circuits - Fix It All with Fixie",
}) {
  return (
    <section className="bg-gradient-to-br from-gray-900 to-gray-800 py-12 sm:py-16 lg:py-24 border-b border-gray-800">
      <div className="container mx-auto px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight">
            {title}
          </h1>
        </div>
      </div>
    </section>
  );
}
