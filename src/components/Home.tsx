"use client";

import { useEffect, useState } from "react";
import PostComposer from "./PostComposer";
import PostCard from "./PostCard";

export default function HomeFeed({ user }: { user: any }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/posts");
      const data = await res.json();
      setPosts(Array.isArray(data) ? data : data.posts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePosted = (newPost: any) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  return (
    <div className="max-w-2xl border-x border-gray-100 min-h-screen">
      <PostComposer user={user} onPosted={handlePosted} />
      
      <div className="border-t border-gray-100">
        {loading ? (
          <p className="p-4 text-center text-gray-500">Loading posts...</p>
        ) : posts.length === 0 ? (
          <p className="p-4 text-center text-gray-500">No posts yet. Write something above!</p>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} post={post} currentUser={user} />
          ))
        )}
      </div>
    </div>
  );
}