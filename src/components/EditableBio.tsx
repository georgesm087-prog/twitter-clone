"use client";
 
import { useState } from "react";
 
interface EditableBioProps {
  handle: string;
  initialBio: string;
  isOwnProfile: boolean;
}
 
export default function EditableBio({ handle, initialBio, isOwnProfile }: EditableBioProps) {
  const [bio, setBio] = useState(initialBio);
  const [draft, setDraft] = useState(initialBio);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
 
  async function handleSave() {
    setSaving(true);
    setError("");
 
    const res = await fetch(`/api/users/${handle}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bio: draft }),
    });
    const data = await res.json();
    setSaving(false);
 
    if (!res.ok) {
      setError(data.error || "Could not save bio.");
      return;
    }
 
    setBio(data.user.bio);
    setEditing(false);
  }
 
  if (!isOwnProfile) {
    return bio ? <p className="px-4 text-[15px]">{bio}</p> : null;
  }
 
  if (!editing) {
    return (
      <div className="px-4">
        {bio ? <p className="text-[15px] mb-1">{bio}</p> : (
          <p className="text-gray-500 text-[15px] mb-1 italic">No bio yet.</p>
        )}
        <button
          onClick={() => {
            setDraft(bio);
            setEditing(true);
          }}
          className="text-sky-500 text-sm font-semibold hover:underline"
        >
          Edit bio
        </button>
      </div>
    );
  }
 
  return (
    <div className="px-4">
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        maxLength={160}
        rows={3}
        className="w-full border border-gray-300 rounded-md p-2 text-[15px] focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 resize-none"
        placeholder="Tell people about yourself"
      />
      <div className="flex items-center justify-between mt-1">
        <span className="text-xs text-gray-500">{draft.length}/160</span>
        <div className="flex gap-2">
          <button
            onClick={() => setEditing(false)}
            className="px-4 py-1.5 rounded-full border border-gray-300 text-sm font-semibold hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-1.5 rounded-full bg-black text-white text-sm font-semibold hover:bg-gray-800 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
}