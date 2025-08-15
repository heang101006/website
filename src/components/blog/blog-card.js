"use client";

import Link from "next/link";

export function BlogCard({ post }) {
  return (
    <div className="bg-gray-800 rounded-md overflow-hidden shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/20">
      {/* Video Section */}
      <div className="relative bg-black" style={{ paddingTop: "56.25%" }}>
        <video
          className="absolute top-0 left-0 w-full h-full object-cover"
          controls
          poster={post.videoPoster}
        >
          <source src={post.videoSrc} type="video/mp4" />
        </video>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-blue-400 text-3xl opacity-70 pointer-events-none">
          ▶
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4">
        <span className="inline-block text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1">
          {post.category}
        </span>

        <h3 className="text-white text-base font-medium mb-2 leading-tight">
          {post.title}
        </h3>

        <div className="flex gap-3 text-xs text-gray-400 mb-3">
          <span className="flex items-center gap-1">
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            {post.date}
          </span>
          <span className="flex items-center gap-1">
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            {post.author}
          </span>
        </div>

        <p className="text-gray-300 text-sm leading-relaxed mb-4 line-clamp-2">
          {post.description}
        </p>

        <Link href={post.href}>
          <button className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white border-none px-4 py-2 rounded text-sm font-medium cursor-pointer transition-all duration-300 flex items-center gap-2">
            Read More
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </button>
        </Link>
      </div>
    </div>
  );
}
