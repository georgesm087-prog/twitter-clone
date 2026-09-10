"use client";

import { useState } from "react";
import Avatar from "./Avatar";

const MAX_LEN = 280;

type UserProps = {
  id: string;
  handle?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
};

type PostProps = {
  id: string;
  content: string;
  createdAt: string;
  user: UserProps;
  likesCount?: number;
  commentsCount?: number;
};

type PostComposerProps = {
  user?: UserProps | null;
  currentUser?: UserProps | null;
  onPosted?: (newPost: PostProps) => void;
};

export default function PostComposer({
  user,
  currentUser,
  onPosted,
}: PostComposerProps) {
  const activeUser = user || currentUser;
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const remaining = MAX_LEN - content.length;
  const over = remaining < 0;

  async function handleSubmit() {
    if (!content.trim() || over || submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim() }),
      });
      const data = await res.json();

      setSubmitting(false);

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      setContent("");
      if (onPosted) onPosted(data.post);
    } catch (err) {
      setSubmitting(false);
      setError("An unexpected error occurred.");
    }
  }

  return (
    <div className="border-b border-gray-200 dark:border-gray-800 p-4">
      <div className="flex gap-3">
        <Avatar user={activeUser} size={40} />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What is happening?!"
            rows={3}
            className="w-full resize-none bg-transparent outline-none text-lg placeholder-gray-500"
          />

          {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

          <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-3 mt-2">
            <span
              className={`text-sm ${
                over
                  ? "text-red-500 font-bold"
                  : remaining <= 20
                  ? "text-amber-500"
                  : "text-gray-400"
              }`}
            >
              {remaining}
            </span>

            <button
              onClick={handleSubmit}
              disabled={!content.trim() || over || submitting}
              className="bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white font-bold px-4 py-1.5 rounded-full text-sm transition"
            >
              {submitting ? "Posting..." : "Post"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}