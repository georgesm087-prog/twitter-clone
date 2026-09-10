"use client";

import { useEffect, useState } from "react";
import PostCard from "./PostCard";

interface ProfileViewProps {
  handle: string;
  currentUser?: { id: string; handle: string } | null;
}

export default function ProfileView({ handle, currentUser }: ProfileViewProps) {
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

 useEffect(() => {
  let cancelled = false;
  setLoading(true);
  setNotFound(false);

  fetch(`/api/users/${handle}`)
    .then(async (r) => {
      if (!r.ok) {
        if (!cancelled) setNotFound(true);
        return null;
      }
      return r.json();
    })
    .then((data) => {
      if (!cancelled && data) {
        
        const userData = data.user || data; 
        if (!userData || !userData.handle) {
          setNotFound(true);
        } else {
          setProfile(userData);
          setPosts(data.posts || []);
        }
      }
    })
    .catch(() => {
      if (!cancelled) setNotFound(true);
    })
    .finally(() => {
      if (!cancelled) setLoading(false);
    });

  return () => {
    cancelled = true;
  };
}, [handle]);

  if (loading) {
    return <div className="p-6 text-center text-gray-500">Loading profile...</div>;
  }

  if (notFound || !profile) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold text-gray-800">User not found</h2>
        <p className="text-gray-500 mt-1">The account @{handle} does not exist.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto border-x border-gray-200 min-h-screen pb-12">
     
      <div className="h-32 bg-slate-700"></div>

     
      <div className="px-4 pb-4 border-b border-gray-200 relative">
        <div className="flex justify-between items-end -mt-12 mb-4">
          <div className="w-24 h-24 rounded-full bg-slate-900 border-4 border-white flex items-center justify-center text-white text-3xl font-bold uppercase">
            {profile.displayName?.[0] || profile.handle?.[0] || "U"}
          </div>
          {currentUser && currentUser.handle === profile.handle && (
            <button className="px-4 py-1.5 border border-gray-300 rounded-full font-semibold hover:bg-gray-50 text-sm">
              Edit Profile
            </button>
          )}
        </div>

        <h1 className="text-xl font-bold text-gray-900 leading-tight">
          {profile.displayName || profile.handle}
        </h1>
        <p className="text-sm text-gray-500">@{profile.handle}</p>

        {profile.bio && <p className="mt-3 text-gray-800 text-sm">{profile.bio}</p>}

        <div className="flex gap-4 mt-3 text-xs text-gray-500">
          <span>
            Joined{" "}
            {profile.createdAt
              ? new Date(profile.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                })
              : "Recently"}
          </span>
        </div>
      </div>

  
      <div>
        <div className="px-4 py-3 font-semibold border-b border-gray-200 text-gray-700">
          Posts
        </div>
        {posts.length === 0 ? (
          <p className="p-6 text-center text-gray-500 text-sm">No posts yet.</p>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} post={post} currentUser={currentUser} />
          ))
        )}
      </div>
    </div>
  );
}