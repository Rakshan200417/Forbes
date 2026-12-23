"use client";

import React, { useState, useEffect } from "react";
import { X, Upload, Loader2, User } from "lucide-react";
import { formatRoleLabel } from "@/lib/roleRouting";

interface ProfileSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    email: string;
    name?: string;
    role: string;
    avatar_url?: string;
  };
  onProfileUpdated?: (updated: {
    email: string;
    name: string;
    role: string;
    avatar_url: string;
  }) => void;
}

export default function ProfileSettingsModal({
  isOpen,
  onClose,
  user,
  onProfileUpdated,
}: ProfileSettingsModalProps) {
  const isReader = (user?.role || "").toLowerCase() === "reader";

  const [fullName, setFullName] = useState(user?.name || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || "");
  const [bio, setBio] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen || !user?.email) return;
    setStatusMsg(null);
    setLoading(true);
    fetch(`/api/profile?email=${encodeURIComponent(user.email)}&_t=${Date.now()}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.profile) {
          setFullName(data.profile.full_name || user.name || "");
          setAvatarUrl(data.profile.avatar_url || user.avatar_url || "");
          setBio(data.profile.bio || "");
          setLinkedinUrl(data.profile.linkedin_url || "");
        } else {
          setFullName(user.name || "");
          setAvatarUrl(user.avatar_url || "");
        }
      })
      .catch(() => {
        setFullName(user.name || "");
        setAvatarUrl(user.avatar_url || "");
      })
      .finally(() => setLoading(false));
  }, [isOpen, user?.email, user?.name, user?.avatar_url]);

  if (!isOpen) return null;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          full_name: fullName.trim() || user.email.split("@")[0],
          avatar_url: avatarUrl,
          bio: bio.trim(),
          linkedin_url: isReader ? "" : linkedinUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({
          type: "err",
          text: data?.error || "Failed to save profile.",
        });
        setSaving(false);
        return;
      }

      const updatedUser = {
        ...user,
        name: data.profile.full_name,
        avatar_url: data.profile.avatar_url,
      };
      try {
        localStorage.setItem("user", JSON.stringify(updatedUser));
      } catch {}
      window.dispatchEvent(new CustomEvent("userProfileUpdated"));
      onProfileUpdated?.(updatedUser);

      setStatusMsg({ type: "ok", text: "Profile saved to database!" });
      setTimeout(() => {
        onClose();
      }, 700);
    } catch {
      setStatusMsg({
        type: "err",
        text: "Could not reach backend server.",
      });
    } finally {
      setSaving(false);
    }
  };

  const initials = (fullName || user.email || "U")
    .charAt(0)
    .toUpperCase();

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/60 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Profile Settings"
    >
      <div
        className="bg-white w-full max-w-[490px] max-h-[90vh] overflow-y-auto rounded-[6px] shadow-2xl border border-[#E5E5E5]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EFEFEF] flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-[20px] text-[#181716]">
              Profile Settings
            </h2>
            <p className="text-[11.5px] text-[#6F6F6F] mt-0.5">
              {user.email} •{" "}
              <span className="font-semibold text-[#DC0000]">
                {formatRoleLabel(user.role)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile settings"
            className="p-1.5 rounded-full hover:bg-gray-100 text-[#555555]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="p-12 flex items-center justify-center text-[#666666] gap-2 text-[13px]">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading profile...</span>
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-6 space-y-5">
            {/* Avatar Upload */}
            <div className="flex items-center gap-4">
              <div className="w-[72px] h-[72px] rounded-full overflow-hidden bg-[#181716] text-white shrink-0 flex items-center justify-center font-serif font-bold text-[26px] border border-[#E2E2E2]">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={fullName}
                    className="w-full h-full object-cover"
                  />
                ) : initials ? (
                  <span>{initials}</span>
                ) : (
                  <User className="w-7 h-7" />
                )}
              </div>

              <div className="flex-1 space-y-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F4F4F4] hover:bg-[#E8E8E8] border border-[#DCDCDC] rounded-[4px] text-[12px] font-semibold text-[#181716] cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image Icon</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl("")}
                    className="block text-[11.5px] text-red-600 hover:underline"
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your display name"
                className="w-full h-[42px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14px] focus:outline-none focus:border-[#181716]"
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write a short bio about yourself..."
                className="w-full p-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#181716]"
              />
            </div>

            {/* LinkedIn URL (Hidden for Readers; shown for Writers, Contributors, Admins, Super Admins) */}
            {!isReader && (
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                  LinkedIn Profile URL
                </label>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://www.linkedin.com/in/your-profile"
                  className="w-full h-[42px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#181716]"
                />
              </div>
            )}

            {statusMsg && (
              <div
                className={`p-3 rounded-[4px] text-[12.5px] font-medium ${
                  statusMsg.type === "ok"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {statusMsg.text}
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-[13px] font-semibold text-[#555555] hover:text-[#181716]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#181716] hover:bg-[#333333] text-white text-[13px] font-semibold rounded-[4px] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
