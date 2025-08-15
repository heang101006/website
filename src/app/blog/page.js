"use client";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { BlogGrid } from "@/components/blog/blog-grid";
import { BlogSidebar } from "@/components/blog/blog-sidebar";

export default function BlogPage() {
  const handleSearch = (query) => {
    console.log("Blog search:", query);
    // Handle blog search logic
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <Header activeLink="blog" />

      <main className="bg-gray-900 text-gray-100 p-4 sm:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_250px] gap-4 sm:gap-6">
            <BlogGrid />
            <BlogSidebar onSearch={handleSearch} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
