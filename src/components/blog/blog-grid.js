"use client";

import { BlogCard } from "./blog-card";

const defaultBlogPosts = [
  {
    id: 1,
    category: "Car Repairing",
    title: "5 Common Car Problems",
    date: "Dec 29",
    author: "Alex Johnson",
    description: "Learn how to diagnose and solve common car issues...",
    videoSrc: "your-video.mp4",
    videoPoster: "/placeholder.svg?height=169&width=300",
    href: "/blog/car-problems",
  },
  {
    id: 2,
    category: "Gaming Handheld",
    title: "Time to Upgrade?",
    date: "Dec 29",
    author: "John Sey",
    description: "Which handheld suits you best...",
    videoSrc: "your-video.mp4",
    videoPoster: "/placeholder.svg?height=169&width=300",
    href: "/blog/gaming-upgrade",
  },
  {
    id: 3,
    category: "Laptops",
    title: "3 Things Before Buying",
    date: "Dec 29",
    author: "Alex Johnson",
    description: "Main factors for work/study laptops...",
    videoSrc: "your-video.mp4",
    videoPoster: "/placeholder.svg?height=169&width=300",
    href: "/blog/laptop-buying-guide",
  },
  {
    id: 4,
    category: "Automobile",
    title: "5 New Bike Owner Mistakes",
    date: "Dec 29",
    author: "Alex Johnson",
    description: "Mistakes to avoid with new bikes...",
    videoSrc: "your-video.mp4",
    videoPoster: "/placeholder.svg?height=169&width=300",
    href: "/blog/bike-owner-mistakes",
  },
];

export function BlogGrid({ blogPosts = defaultBlogPosts }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {blogPosts.map((post) => (
        <BlogCard key={post.id} post={post} />
      ))}
    </div>
  );
}
