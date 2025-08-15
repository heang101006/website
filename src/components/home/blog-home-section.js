import Image from "next/image";
import Link from "next/link";

const defaultBlogPosts = [
  {
    id: 1,
    title: "Powering Up: The Future of Phone Repair and Technology",
    category: "Electronic Devices",
    date: "December 29, 2024",
    author: "Alex Johnson",
    image: "/placeholder.svg?height=200&width=300",
    href: "/blog/phone-repair-future",
  },
  {
    id: 2,
    title: "Driving Change: Trends Shaping the Automotive Industry",
    category: "Vehicle",
    date: "December 12, 2024",
    author: "Alex Johnson",
    image: "/placeholder.svg?height=200&width=300",
    href: "/blog/automotive-trends",
  },
  {
    id: 3,
    title:
      "Beneath the Surface: Exploring the Latest in Water Repair Technology",
    category: "House Complex",
    date: "December 7, 2024",
    author: "Alex Johnson",
    image: "/placeholder.svg?height=200&width=300",
    href: "/blog/water-repair-tech",
  },
];

export function BlogHomeSection({
  sectionHeader = "Blogs",
  title = "From broken to like new",
  subtitle = "Stay ahead of the curve with expert analysis, in-depth reviews, and the latest trends in the technology era.",
  blogPosts = defaultBlogPosts,
}) {
  return (
    <section className="py-16 bg-gray-800 border-b border-gray-700">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-blue-400 font-semibold text-sm uppercase tracking-wide mb-2">
            {sectionHeader}
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            {title}
          </h2>
          <p className="text-gray-400 text-lg max-w-3xl mx-auto">{subtitle}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map((post) => (
            <Link key={post.id} href={post.href} className="group">
              <article className="bg-gray-700 rounded-lg overflow-hidden border border-gray-600 hover:border-blue-500 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={post.image || "/placeholder.svg"}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-6">
                  <span className="inline-block bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-medium mb-3">
                    {post.category}
                  </span>

                  <h3 className="text-lg font-semibold text-white mb-4 group-hover:text-blue-400 transition-colors">
                    {post.title}
                  </h3>

                  <div className="flex justify-between text-gray-400 text-sm">
                    <span>{post.date}</span>
                    <span>{post.author}</span>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
