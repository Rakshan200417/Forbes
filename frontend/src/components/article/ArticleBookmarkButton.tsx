"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";

interface ArticleBookmarkButtonProps {
  slug: string;
  title: string;
  deck?: string;
  image?: string;
  category?: string;
  byline?: string;
  readTime?: string;
}

export default function ArticleBookmarkButton({
  slug,
  title,
  deck = "",
  image = "",
  category = "Business",
  byline = "Forbes Staff",
  readTime = "4 min read",
}: ArticleBookmarkButtonProps) {
  const router = useRouter();
  const [user, setUser] = useState<{ email: string; name?: string } | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const syncState = async () => {
      const raw = localStorage.getItem("user");
      if (!raw) {
        setUser(null);
        setIsSaved(false);
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        if (!parsed?.email) return;
        setUser(parsed);

        const cacheKey = `forbes_saved_${parsed.email}`;
        try {
          const cached = JSON.parse(localStorage.getItem(cacheKey) || "[]");
          if (Array.isArray(cached)) {
            setIsSaved(cached.some((a: any) => a.slug === slug));
          }
        } catch {}

        try {
          const res = await fetch(
            `/api/saved-articles?email=${encodeURIComponent(parsed.email)}`
          );
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.articles)) {
              setIsSaved(data.articles.some((a: any) => a.slug === slug));
              try {
                localStorage.setItem(cacheKey, JSON.stringify(data.articles));
              } catch {}
            }
          }
        } catch {
          // Keep local cache state if backend is temporarily unreachable
        }
      } catch {}
    };

    syncState();
    window.addEventListener("savedArticlesUpdated", syncState);
    window.addEventListener("userProfileUpdated", syncState);
    return () => {
      window.removeEventListener("savedArticlesUpdated", syncState);
      window.removeEventListener("userProfileUpdated", syncState);
    };
  }, [slug]);

  const handleToggle = async () => {
    // Reader must be registered / signed in before saving
    if (!user?.email) {
      router.push(`/login?path=${encodeURIComponent(`/news/${slug}`)}`);
      return;
    }

    if (busy) return;
    setBusy(true);

    const cacheKey = `forbes_saved_${user.email}`;
    const nextSaved = !isSaved;

    // Optimistic instant dark/light toggle
    setIsSaved(nextSaved);

    const payload = {
      user_email: user.email,
      slug,
      title,
      deck,
      image,
      category,
      byline,
      read_time: readTime,
    };

    // Update localStorage cache immediately
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || "[]");
      const list = Array.isArray(cached) ? cached : [];
      if (nextSaved) {
        const filtered = list.filter((a: any) => a.slug !== slug);
        localStorage.setItem(
          cacheKey,
          JSON.stringify([
            { ...payload, created_at: new Date().toISOString() },
            ...filtered,
          ])
        );
      } else {
        localStorage.setItem(
          cacheKey,
          JSON.stringify(list.filter((a: any) => a.slug !== slug))
        );
      }
    } catch {}

    window.dispatchEvent(new CustomEvent("savedArticlesUpdated"));

    // Persist to MySQL backend
    try {
      if (nextSaved) {
        await fetch("/api/saved-articles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch(
          `/api/saved-articles?email=${encodeURIComponent(user.email)}&slug=${encodeURIComponent(slug)}`,
          { method: "DELETE" }
        );
      }
    } catch (err) {
      console.warn("Could not sync bookmark with backend:", err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleToggle}
        disabled={busy}
        aria-pressed={isSaved}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-[4px] text-[13px] font-semibold border transition-all duration-150 ${
          isSaved
            ? "bg-[#181716] text-white border-[#181716] hover:bg-[#2F2E2D] shadow-sm"
            : "bg-white text-[#181716] border-[#CCCCCC] hover:border-[#181716]"
        }`}
      >
        <Bookmark
          className={`w-4 h-4 ${isSaved ? "text-white" : "text-[#007AC8]"}`}
          fill={isSaved ? "currentColor" : "none"}
        />
        <span>{isSaved ? "Bookmarked" : "Bookmark"}</span>
      </button>
    </div>
  );
}
