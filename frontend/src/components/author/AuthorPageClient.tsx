"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Rss } from "lucide-react";
import Header from "@/components/common/Header";
import CompactFooter from "@/components/common/CompactFooter";
import ShareSaveIcons from "@/components/article/ShareSaveIcons";
import { HomeArticle } from "@/data/mockHomeData";

interface AuthorPageClientProps {
  authorSlug: string;
  profile: {
    name: string;
    role_title: string;
    edition: string;
    bio: string;
    avatar_url: string;
  };
  articles: HomeArticle[];
}

type AuthorTab = "latest" | "popular" | "archive";

export default function AuthorPageClient({
  authorSlug,
  profile,
  articles,
}: AuthorPageClientProps) {
  const [activeTab, setActiveTab] = useState<AuthorTab>("latest");
  const [bioExpanded, setBioExpanded] = useState(false);
  const [following, setFollowing] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    try {
      const list = JSON.parse(
        localStorage.getItem("forbes_followed_authors") || "[]"
      );
      setFollowing(Array.isArray(list) && list.includes(authorSlug));
    } catch {}
  }, [authorSlug]);

  const toggleFollow = () => {
    const next = !following;
    setFollowing(next);
    try {
      const list = JSON.parse(
        localStorage.getItem("forbes_followed_authors") || "[]"
      );
      const arr = Array.isArray(list) ? list : [];
      const updated = next
        ? Array.from(new Set([...arr, authorSlug]))
        : arr.filter((s: string) => s !== authorSlug);
      localStorage.setItem("forbes_followed_authors", JSON.stringify(updated));
    } catch {}
  };

  const sortedArticles = useMemo(() => {
    const copy = [...articles];
    if (activeTab === "archive") {
      return copy.reverse();
    }
    if (activeTab === "popular") {
      return copy.sort((a, b) => {
        const av = parseInt((a.viewsLabel || "0").replace(/\D/g, ""), 10) || 0;
        const bv = parseInt((b.viewsLabel || "0").replace(/\D/g, ""), 10) || 0;
        return bv - av;
      });
    }
    return copy;
  }, [articles, activeTab]);

  const visibleArticles = sortedArticles.slice(0, visibleCount);
  const hasMore = visibleCount < sortedArticles.length;
  const initials = profile.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <main className="flex-1 max-w-[1000px] w-full mx-auto px-4 sm:px-6 pt-10 pb-8">
        {/* Author Header */}
        <div className="flex flex-col sm:flex-row sm:items-start gap-5 sm:gap-6">
          {/* Circular Portrait */}
          <div className="w-[96px] h-[96px] sm:w-[110px] sm:h-[110px] rounded-full overflow-hidden bg-[#181716] text-white shrink-0 flex items-center justify-center font-serif font-bold text-[32px] border border-[#E5E5E5]">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          {/* Author Name, Follow Button, Role & RSS */}
          <div className="flex-1 min-w-0 pt-1">
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="font-serif font-normal text-[34px] sm:text-[44px] leading-[1.1] text-[#181716]">
                {profile.name}
              </h1>
              <button
                type="button"
                onClick={toggleFollow}
                className={`px-4 py-2 rounded-[4px] text-[13px] font-semibold border transition-colors ${
                  following
                    ? "bg-[#007AC8] text-white border-[#007AC8] hover:bg-[#005F9E]"
                    : "bg-white text-[#007AC8] border-[#007AC8] hover:bg-[#F0F8FF]"
                }`}
              >
                {following ? "Following" : "Follow Author"}
              </button>
            </div>

            <p className="text-[13.5px] text-[#555555] mt-2">
              {profile.role_title}
              <span className="mx-2 text-[#CCCCCC]">|</span>
              <span className="uppercase tracking-[0.06em] font-medium">
                {profile.edition || "ASIA"}
              </span>
            </p>

            <div className="mt-3 flex items-center gap-3 text-[#333333]">
              <Link
                href="/rss.xml"
                aria-label="Author RSS feed"
                className="hover:text-[#007AC8] transition-colors"
              >
                <Rss className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Author Bio with Read More */}
        <div className="mt-7 max-w-[760px] text-[15px] leading-[1.65] text-[#2B2B2B]">
          <p>
            {bioExpanded ? profile.bio : `${profile.bio.slice(0, 190)}...`}{" "}
            {profile.bio.length > 190 && (
              <button
                type="button"
                onClick={() => setBioExpanded((p) => !p)}
                className="font-bold text-[#181716] hover:underline ml-1"
              >
                {bioExpanded ? "Show Less" : "Read More"}
              </button>
            )}
          </p>
        </div>

        {/* Tabs: Latest | Popular | Archive */}
        <div className="mt-8 border-b border-[#DCDCDC] flex items-center gap-7">
          {(["latest", "popular", "archive"] as AuthorTab[]).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab);
                  setVisibleCount(6);
                }}
                className={`pb-3 text-[14px] capitalize transition-colors relative ${
                  isActive
                    ? "font-bold text-[#181716]"
                    : "font-normal text-[#555555] hover:text-[#181716]"
                }`}
              >
                {tab}
                {isActive && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#181716]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Author Articles Horizontal Feed */}
        <div className="divide-y divide-[#EAEAEA]">
          {visibleArticles.length === 0 ? (
            <p className="py-12 text-center text-[14px] text-[#666666]">
              No published articles by this author yet.
            </p>
          ) : (
            visibleArticles.map((art) => (
              <article
                key={art.id}
                className="py-7 flex flex-col-reverse sm:flex-row items-start justify-between gap-6"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] text-[#737373] mb-1.5">
                    {art.timeAgo || "Recently Published"}
                  </p>
                  <Link href={`/news/${art.slug}`} className="group block">
                    <h2 className="text-[19px] sm:text-[21px] font-bold leading-[1.3] text-[#181716] group-hover:underline">
                      {art.title}
                    </h2>
                  </Link>
                  {art.deck && (
                    <p className="text-[14px] leading-[1.55] text-[#4A4A4A] mt-2 line-clamp-2">
                      {art.deck}
                    </p>
                  )}
                  <div className="mt-3 -ml-1.5">
                    <ShareSaveIcons
                      slug={art.slug}
                      title={art.title}
                      deck={art.deck}
                      image={art.image}
                      category={art.category}
                      byline={profile.name}
                      showShare={false}
                      size="sm"
                    />
                  </div>
                </div>

                {art.image && (
                  <Link
                    href={`/news/${art.slug}`}
                    className="w-full sm:w-[240px] aspect-[16/10] bg-gray-100 shrink-0 overflow-hidden block"
                  >
                    <img
                      src={art.image}
                      alt={art.title}
                      className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                    />
                  </Link>
                )}
              </article>
            ))
          )}
        </div>

        {/* More Articles Button */}
        {hasMore && (
          <div className="pt-8 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 6)}
              className="bg-[#333333] hover:bg-[#181716] text-white text-[13.5px] font-semibold px-7 py-3 rounded-[4px] transition-colors"
            >
              More Articles
            </button>
          </div>
        )}
      </main>

      <CompactFooter />
    </div>
  );
}
