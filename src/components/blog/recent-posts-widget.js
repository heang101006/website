import Link from "next/link";

const defaultRecentPosts = [
  {
    id: 1,
    title: "Car Engine Maintenance Guide",
    date: "Dec 29, 2024",
    href: "/blog/car-engine-maintenance",
  },
  {
    id: 2,
    title: "2024 Toyota Camry Review",
    date: "Dec 29, 2024",
    href: "/blog/toyota-camry-review",
  },
  {
    id: 3,
    title: "Choosing Family Cars",
    date: "Dec 29, 2024",
    href: "/blog/choosing-family-cars",
  },
];

export function RecentPostsWidget({ recentPosts = defaultRecentPosts }) {
  return (
    <div className="bg-gray-800 rounded-md p-4 shadow-lg">
      <h3 className="text-white text-base mb-4 pb-2 border-b border-blue-500 flex items-center gap-2">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
          />
        </svg>
        Recent Posts
      </h3>

      <div className="space-y-3">
        {recentPosts.map((post, index) => (
          <div
            key={post.id}
            className={`pb-3 ${
              index !== recentPosts.length - 1 ? "border-b border-gray-700" : ""
            }`}
          >
            <Link
              href={post.href}
              className="block text-gray-200 text-sm leading-tight hover:text-blue-400 transition-colors"
            >
              {post.title}
            </Link>
            <div className="text-gray-400 text-xs mt-1">{post.date}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
