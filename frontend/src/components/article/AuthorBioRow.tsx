"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";

interface AuthorBioRowProps {
  authorName: string;
  authorSlug: string;
  authorRole?: string;
  authorBio?: string;
  publishedText?: string;
}

export default function AuthorBioRow({
  authorName,
  authorSlug,
  authorRole = "Forbes Staff",
  authorBio = "Financial journalist and reporter covering global business, leadership, markets, and innovation.",
  publishedText,
}: AuthorBioRowProps) {
  const [bioOpen, setBioOpen] = useState(false);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem("forbes_followed_authors") || "[]");
      setFollowing(Array.isArray(list) && list.includes(authorSlug));
    } catch {}
  }, [authorSlug]);

  const toggleFollow = () => {
    const next = !following;
    setFollowing(next);
    try {
      const list = JSON.parse(localStorage.getItem("forbes_followed_authors") || "[]");
      const arr = Array.isArray(list) ? list : [];
      const updated = next
        ? Array.from(new Set([...arr, authorSlug]))
        : arr.filter((s: string) => s !== authorSlug);
      localStorage.setItem("forbes_followed_authors", JSON.stringify(updated));
    } catch {}
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[13.5px] text-[#333333]">
        <p className="leading-snug">
          By{" "}
          <Link
            href={`/author/${authorSlug}`}
            className="font-bold text-[#181716] underline hover:text-[#007AC8]"
          >
            {authorName}
          </Link>
          <span>, {authorRole}.</span>
          {!bioOpen && (
            <span className="text-[#555555] ml-1 hidden sm:inline">
              {authorBio.slice(0, 48)}...
            </span>
          )}
        </p>

        <button
          type="button"
          onClick={() => setBioOpen((p) => !p)}
          aria-label="Toggle author bio"
          className="text-[#007AC8] hover:text-[#005F9E] p-0.5"
        >
          {bioOpen ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleFollow}
          className={`px-4 py-1.5 rounded-[4px] text-[12.5px] font-semibold border transition-colors ${
            following
              ? "bg-[#007AC8] text-white border-[#007AC8] hover:bg-[#005F9E]"
              : "bg-white text-[#007AC8] border-[#007AC8] hover:bg-[#F0F8FF]"
          }`}
        >
          {following ? "Following" : "Follow Author"}
        </button>
      </div>

      {bioOpen && (
        <p className="mt-2.5 p-3 bg-[#F8F8F8] border-l-2 border-[#007AC8] text-[13px] text-[#4A4A4A] leading-relaxed">
          {authorBio}{" "}
          <Link
            href={`/author/${authorSlug}`}
            className="text-[#007AC8] font-semibold hover:underline ml-1"
          >
            View author profile →
          </Link>
        </p>
      )}

      {publishedText && (
        <p className="text-[12px] text-[#666666] mt-2">{publishedText}</p>
      )}
    </div>
  );
}
