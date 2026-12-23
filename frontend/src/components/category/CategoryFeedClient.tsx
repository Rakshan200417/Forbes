"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, TrendingUp } from "lucide-react";
import ShareSaveIcons from "@/components/article/ShareSaveIcons";
import { HomeArticle } from "@/data/mockHomeData";
import { slugifyName } from "@/lib/articleApi";

interface SubCatNavProps {
  mainCategoryName: string;
  mainCategorySlug: string;
  subcategories: { name: string; slug: string }[];
  activeSlug: string;
}

export function CategorySubNavBar({
  mainCategoryName,
  mainCategorySlug,
  subcategories,
  activeSlug,
}: SubCatNavProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const maxInline = 8;
  const visibleSubs = subcategories.slice(0, maxInline);
  const overflowSubs = subcategories.slice(maxInline);

  return (
    <div className="sticky top-[54px] sm:top-[56px] z-30 bg-white border-b border-[#E5E5E5]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-baseline gap-4 lg:gap-10">
        {/* Large Serif Main Category Heading */}
        <Link
          href={`/category/${mainCategorySlug}`}
          className="font-serif font-normal text-[32px] sm:text-[42px] leading-none text-[#181716] hover:text-[#DC0000] transition-colors shrink-0"
        >
          {mainCategoryName}
        </Link>

        {/* Horizontal Subcategories Straight Across From Main Category */}
        <nav className="flex items-center gap-x-6 gap-y-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0 flex-1">
          {visibleSubs.map((sub) => {
            const isActive = sub.slug === activeSlug;
            return (
              <Link
                key={sub.slug}
                href={`/category/${sub.slug}`}
                className={`text-[13.5px] whitespace-nowrap transition-colors ${
                  isActive
                    ? "font-bold text-[#DC0000] underline underline-offset-4"
                    : "font-medium text-[#333333] hover:text-[#181716] hover:underline"
                }`}
              >
                {sub.name}
              </Link>
            );
          })}

          {overflowSubs.length > 0 && (
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMoreOpen((p) => !p)}
                className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#333333] hover:text-[#181716]"
              >
                <span>More</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {moreOpen && (
                <div className="absolute right-0 top-full mt-2 w-[210px] bg-white border border-[#E2E2E2] shadow-lg py-1.5 z-40">
                  {overflowSubs.map((sub) => (
                    <Link
                      key={sub.slug}
                      href={`/category/${sub.slug}`}
                      onClick={() => setMoreOpen(false)}
                      className="block px-4 py-2 text-[13px] text-[#333333] hover:bg-[#F4F4F4]"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </nav>
      </div>
    </div>
  );
}

interface CategoryFeedClientProps {
  heading: string;
  articles: HomeArticle[];
}

export function CategoryFeedClient({
  heading,
  articles,
}: CategoryFeedClientProps) {
  const [visibleCount, setVisibleCount] = useState(8);
  const shown = articles.slice(0, visibleCount);
  const hasMore = visibleCount < articles.length;

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-12">
      <div className="border-b-[2px] border-[#181716] pb-3 mb-2">
        <h2 className="text-[20px] font-bold text-[#181716]">{heading}</h2>
      </div>

      <div className="divide-y divide-[#EAEAEA]">
        {shown.map((art, idx) => {
          const isTrending = idx === 0 || idx === 4;
          return (
            <article
              key={`${art.id}-${idx}`}
              className="py-6 flex flex-col-reverse sm:flex-row items-start justify-between gap-6"
            >
              <div className="flex-1 min-w-0">
                <p className="text-[11.5px] text-[#737373] mb-1.5 flex items-center gap-1.5">
                  {isTrending && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold uppercase tracking-wider text-[10.5px]">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>TRENDING</span>
                      <span className="text-[#CCCCCC] mx-0.5">•</span>
                    </span>
                  )}
                  <span>{art.timeAgo || `${idx + 1} hours ago`}</span>
                </p>

                <Link href={`/news/${art.slug}`} className="group block">
                  <h3 className="text-[19px] sm:text-[21px] font-bold leading-[1.3] text-[#181716] group-hover:underline">
                    {art.title}
                  </h3>
                </Link>

                {art.deck && (
                  <p className="text-[14px] leading-[1.55] text-[#4A4A4A] mt-2 line-clamp-2">
                    {art.deck}
                  </p>
                )}

                <p className="text-[12.5px] text-[#555555] mt-2.5">
                  By{" "}
                  <Link
                    href={`/author/${slugifyName(art.author)}`}
                    className="font-bold text-[#181716] hover:underline"
                  >
                    {art.author}
                  </Link>
                  {art.authorRole ? `, ${art.authorRole}` : ""}
                </p>

                {/* Save / Bookmark Icon Only (Forbes Category Feed style) */}
                <div className="mt-3 -ml-1.5">
                  <ShareSaveIcons
                    slug={art.slug}
                    title={art.title}
                    deck={art.deck}
                    image={art.image}
                    category={art.category}
                    byline={art.author}
                    showShare={false}
                    size="sm"
                  />
                </div>
              </div>

              {art.image && (
                <Link
                  href={`/news/${art.slug}`}
                  className="w-full sm:w-[220px] aspect-[16/10] bg-gray-100 shrink-0 overflow-hidden block"
                >
                  <img
                    src={art.image}
                    alt={art.title}
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                  />
                </Link>
              )}
            </article>
          );
        })}
      </div>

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
    </section>
  );
}
