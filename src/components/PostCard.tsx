"use client";

import { useState } from "react";

export default function PostCard({ post, currentUser }: { post: any; currentUser: any }) {
  const [likes, setLikes] = useState(post.likesCount || post.likes?.length || 0);
  const [hasLiked, setHasLiked] = useState(
    post.likes?.some((l: any) => l.userId === currentUser?.id) || false
  );
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(post.comments || []);
  const [commentText, setCommentText] = useState("");

  const handleLike = async () => {
    const nextState = !hasLiked;
    setHasLiked(nextState);
    setLikes((prev: number) => (nextState ? prev + 1 : prev - 1));

    await fetch(`/api/posts/${post.id}/likes`, {
      method: nextState ? "POST" : "DELETE",
    });
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const res = await fetch(`/api/posts/${post.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: commentText }),
    });

    if (res.ok) {
      const newComment = await res.json();
      setComments((prev: any[]) => [...prev, newComment]);
      setCommentText("");
    }
  };

  return (
    <div className="p-4 border-b border-gray-100 hover:bg-gray-50/50 transition">
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold uppercase">
          {post.author?.handle?.[0] || "U"}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-900">{post.author?.displayName || post.author?.handle}</span>
            <span className="text-gray-500 text-sm">@{post.author?.handle}</span>
          </div>
          <p className="mt-1 text-gray-800">{post.content}</p>

          {/* Actions */}
          <div className="flex gap-6 mt-3 text-gray-500 text-sm">
            <button
              onClick={() => setShowComments(!showComments)}
              className="hover:text-blue-500 flex items-center gap-1"
            >
              💬 {comments.length}
            </button>
            <button
              onClick={handleLike}
              className={`flex items-center gap-1 ${hasLiked ? "text-red-500 font-bold" : "hover:text-red-500"}`}
            >
              ❤️ {likes}
            </button>
          </div>

          
          {showComments && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <form onSubmit={handleComment} className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder="Post your reply"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 border rounded-full px-3 py-1 text-sm outline-none focus:border-blue-500"
                />
                <button type="submit" className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  Reply
                </button>
              </form>
              <div className="space-y-2">
                {comments.map((c: any) => (
                  <div key={c.id} className="text-sm bg-gray-50 p-2 rounded-lg">
                    <span className="font-semibold text-gray-800">@{c.author?.handle || "user"}: </span>
                    <span className="text-gray-700">{c.content}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}