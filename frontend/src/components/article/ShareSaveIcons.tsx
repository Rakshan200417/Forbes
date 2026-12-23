"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Share2, Check, Copy, Mail } from "lucide-react";

interface ShareSaveIconsProps {
  slug: string;
  title: string;
  deck?: string;
  image?: string;
  category?: string;
  byline?: string;
  readTime?: string;
  showShare?: boolean;
  size?: "sm" | "md";
}

export default function ShareSaveIcons({
  slug,
  title,
  deck = "",
  image = "",
  category = "Business",
  byline = "Forbes Staff",
  readTime = "4 min read",
  showShare = true,
  size = "md",
}: ShareSaveIconsProps) {
  const router = useRouter();
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);

  const iconCls = size === "sm" ? "w-4 h-4" : "w-[18px] h-[18px]";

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
        } catch {}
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

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) {
        setShareOpen(false);
      }
    };
    if (shareOpen) document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [shareOpen]);

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user?.email) {
      router.push(`/login?path=${encodeURIComponent(`/news/${slug}`)}`);
      return;
    }

    if (busy) return;
    setBusy(true);

    const cacheKey = `forbes_saved_${user.email}`;
    const nextSaved = !isSaved;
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
    } catch {} finally {
      setBusy(false);
    }
  };

  const getShareUrl = () => {
    if (typeof window === "undefined") return `/news/${slug}`;
    return `${window.location.origin}/news/${slug}`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setShareOpen(false);
      }, 1500);
    } catch {}
  };

  return (
    <div className="inline-flex items-center gap-3 relative" ref={shareRef}>
      {showShare && (
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShareOpen((prev) => !prev);
            }}
            aria-label="Share article"
            title="Share"
            className="p-1.5 rounded-full text-[#007AC8] hover:bg-[#007AC8]/10 transition-colors flex items-center justify-center"
          >
            <Share2 className={iconCls} strokeWidth={2} />
          </button>

          {shareOpen && (
            <div className="absolute left-0 top-full mt-2 w-[200px] bg-white border border-[#E2E2E2] shadow-xl rounded-[4px] py-1.5 z-50 text-[13px] text-[#181716]">
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full px-3.5 py-2 hover:bg-[#F4F4F4] flex items-center gap-2.5 text-left"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4 text-[#555555]" />
                )}
                <span>{copied ? "Link Copied!" : "Copy Link"}</span>
              </button>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(getShareUrl())}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShareOpen(false)}
                className="w-full px-3.5 py-2 hover:bg-[#F4F4F4] flex items-center gap-2.5"
              >
                <span className="w-4 text-center font-bold">𝕏</span>
                <span>Share on X</span>
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(getShareUrl())}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShareOpen(false)}
                className="w-full px-3.5 py-2 hover:bg-[#F4F4F4] flex items-center gap-2.5"
              >
                <span className="w-4 text-center font-bold text-[#0A66C2]">in</span>
                <span>Share on LinkedIn</span>
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(getShareUrl())}`}
                onClick={() => setShareOpen(false)}
                className="w-full px-3.5 py-2 hover:bg-[#F4F4F4] flex items-center gap-2.5"
              >
                <Mail className="w-4 h-4 text-[#555555]" />
                <span>Email Story</span>
              </a>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleToggleSave}
        disabled={busy}
        aria-label={isSaved ? "Remove bookmark" : "Save article"}
        aria-pressed={isSaved}
        title={isSaved ? "Saved to Reading List" : "Save to Reading List"}
        className={`p-1.5 rounded-full transition-colors flex items-center justify-center ${
          isSaved
            ? "text-[#181716] hover:bg-black/10"
            : "text-[#007AC8] hover:bg-[#007AC8]/10"
        }`}
      >
        <Bookmark
          className={iconCls}
          strokeWidth={2}
          fill={isSaved ? "currentColor" : "none"}
        />
      </button>
    </div>
  );
}
