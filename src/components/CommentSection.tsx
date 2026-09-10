"use client";

import { useEffect, useState } from "react";
import Avatar from "./Avatar";
import { relativeTime } from "@/lib/format";

type CommentUser = {
  id: string;
  displayName?: string | null;
  handle?: string | null;
  avatarUrl?: string | null;
};

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  user: CommentUser;
};

type CommentSectionProps = {
  postId: string;
  currentUser?: CommentUser | null;
  onCommentAdded?: () => void;
};

export default function CommentSection({
  postId,
  currentUser,
  onCommentAdded,
}: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/posts/${postId}/comments`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setComments(data.comments || []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [postId]);

  return (
    <div className="comment-section">
   
    </div>
  );
}