"use client";
import { SearchWidget } from "./search-widget";
import { RecentPostsWidget } from "./recent-posts-widget";
import { TagsWidget } from "./tags-widget";

export function BlogSidebar({ onSearch }) {
  return (
    <div className="flex flex-col gap-6">
      <SearchWidget onSearch={onSearch} />
      <RecentPostsWidget />
      <TagsWidget />
    </div>
  );
}
