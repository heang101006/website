import Link from "next/link";

const defaultTags = [
  { name: "Automotive", href: "/blog/tag/automotive" },
  { name: "Electronics", href: "/blog/tag/electronics" },
  { name: "Gaming", href: "/blog/tag/gaming" },
  { name: "Tech", href: "/blog/tag/tech" },
  { name: "Motor", href: "/blog/tag/motor" },
  { name: "Guides", href: "/blog/tag/guides" },
  { name: "Reviews", href: "/blog/tag/reviews" },
];

export function TagsWidget({ tags = defaultTags }) {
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
            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.99 1.99 0 013 12V7a4 4 0 014-4z"
          />
        </svg>
        Popular Tags
      </h3>

      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Link
            key={tag.name}
            href={tag.href}
            className="inline-block bg-gray-700 text-gray-300 px-3 py-1 rounded-full text-xs hover:bg-blue-500 hover:text-white transition-all duration-300"
          >
            {tag.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
