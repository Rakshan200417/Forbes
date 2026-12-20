"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { TAXONOMY } from "@/config/taxonomy";
import {
  BREAKING_NEWS_MOCK,
  CATEGORY_BAND_MOCKS,
  COVER_STORY_MOCK,
  FEATURED_CAROUSEL_MOCK,
  TRENDING_MOCK,
  HomeArticle,
} from "@/data/mockHomeData";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const FEATURED_LINKS = [
  { name: "Breaking News", href: "/#breaking" },
  { name: "White House Watch", href: "/category/business" },
  { name: "Daily Cover Stories", href: `/news/${COVER_STORY_MOCK.slug}` },
  { name: `${siteConfig.brandName} Daily Briefing Video Series`, href: "/category/innovation" },
  { name: "Meet The 30 Under 30 Class Of 2027", href: "/category/lists" },
  { name: "Editors' Picks", href: "/#hero" },
];

export default function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);

  const allMockArticles: HomeArticle[] = useMemo(() => {
    const bandArticles = Object.values(CATEGORY_BAND_MOCKS).flat();
    return [
      COVER_STORY_MOCK,
      ...BREAKING_NEWS_MOCK,
      ...TRENDING_MOCK,
      ...FEATURED_CAROUSEL_MOCK,
      ...bandArticles,
    ];
  }, []);

  const liveMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const seen = new Set<string>();
    return allMockArticles
      .filter((art) => {
        if (seen.has(art.slug)) return false;
        const match =
          art.title.toLowerCase().includes(q) ||
          art.category.toLowerCase().includes(q) ||
          art.author.toLowerCase().includes(q);
        if (match) seen.add(art.slug);
        return match;
      })
      .slice(0, 6);
  }, [query, allMockArticles]);

  if (!isOpen) return null;

  const toggleExpand = (id: string) => {
    setExpandedCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onClose();
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterDone(true);
    setNewsletterEmail("");
  };

  const highlights = FEATURED_CAROUSEL_MOCK;
  const activeHighlight = highlights[highlightIndex % highlights.length];

  // Combine Featured + all TAXONOMY categories for the 3-column directory grid
  const directoryBlocks = [
    {
      id: "featured-block",
      name: "Featured",
      href: "/",
      items: FEATURED_LINKS,
    },
    ...TAXONOMY.map((cat) => ({
      id: cat.id,
      name: cat.name,
      href: `/category/${cat.slug}`,
      items: cat.subcategories.map((sub) => ({
        name: sub.name,
        href: `/category/${sub.slug}`,
      })),
    })),
  ];

  // Chunk into rows of 3 for crisp horizontal borders like Forbes
  const directoryRows: (typeof directoryBlocks)[] = [];
  for (let i = 0; i < directoryBlocks.length; i += 3) {
    directoryRows.push(directoryBlocks.slice(i, i + 3));
  }

  return (
    <div
      className="fixed inset-0 top-[54px] sm:top-[56px] z-40 bg-[#181716] text-white overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Search and Navigation Directory"
    >
      <div className="max-w-[1380px] 2xl:max-w-[1480px] mx-auto px-4 sm:px-8 pt-5 sm:pt-6 pb-12">
        {/* Top Row: White Search Bar + Quick Action Pills */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div className="relative w-full lg:max-w-[440px]">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${siteConfig.brandName} for news, articles, and more...`}
                className="w-full h-[46px] bg-white text-[#181716] placeholder:text-[#6F6F6F] pl-4 pr-11 rounded-[4px] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#007AC8]"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#333333] hover:text-[#181716]"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {/* Instant Live Search Suggestions Dropdown */}
            {liveMatches.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#222120] border border-white/15 rounded-[4px] shadow-2xl z-50 divide-y divide-white/10">
                {liveMatches.map((art) => (
                  <Link
                    key={art.id}
                    href={`/news/${art.slug}`}
                    onClick={onClose}
                    className="block px-4 py-3 hover:bg-white/5 transition-colors"
                  >
                    <span className="text-[10px] uppercase tracking-wider text-[#DC0000] font-semibold">
                      {art.category}
                    </span>
                    <p className="text-[13px] font-serif font-bold text-white leading-snug mt-0.5">
                      {art.title}
                    </p>
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="w-full text-left px-4 py-2.5 text-[12px] font-semibold text-[#58A6FF] hover:bg-white/5"
                >
                  View all results for &ldquo;{query.trim()}&rdquo; →
                </button>
              </div>
            )}
          </div>

          {/* Right Quick Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/newsletters"
              onClick={onClose}
              className="bg-[#2B2A29] hover:bg-[#3A3938] text-white text-[12px] font-semibold px-4 py-2 rounded-[4px] transition-colors"
            >
              Sign Up For Newsletters
            </Link>
            <Link
              href="/category/lists"
              onClick={onClose}
              className="bg-[#2B2A29] hover:bg-[#3A3938] text-white text-[12px] font-semibold px-4 py-2 rounded-[4px] transition-colors"
            >
              Lists
            </Link>
            <Link
              href="/contact-us"
              onClick={onClose}
              className="bg-[#2B2A29] hover:bg-[#3A3938] text-white text-[12px] font-semibold px-4 py-2 rounded-[4px] transition-colors"
            >
              Share a News Tip
            </Link>
          </div>
        </div>

        {/* Main 2-Column Content: 3-Col Directory (Left) + Highlights/Newsletter Rail (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_330px] gap-10 lg:gap-0 pt-6">
          {/* LEFT: 3-Column Category & Subcategory Directory */}
          <div className="lg:pr-10 lg:border-r lg:border-white/10 divide-y divide-white/10">
            {directoryRows.map((row, rowIdx) => (
              <div
                key={`dir-row-${rowIdx}`}
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-8 py-7 first:pt-2"
              >
                {row.map((block) => {
                  const isExpanded = expandedCategories.includes(block.id);
                  const hasMore = block.items.length > 5;
                  const visibleItems = isExpanded
                    ? block.items
                    : block.items.slice(0, 5);

                  return (
                    <div key={block.id}>
                      <Link
                        href={block.href}
                        onClick={onClose}
                        className="inline-flex items-center gap-1.5 text-[18px] font-bold text-white hover:underline mb-4"
                      >
                        <span>{block.name}</span>
                      </Link>

                      <ul className="space-y-3">
                        {visibleItems.map((sub) => (
                          <li key={sub.name}>
                            <Link
                              href={sub.href}
                              onClick={onClose}
                              className="text-[13.5px] font-medium text-white/90 hover:text-white hover:underline leading-snug block"
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>

                      {hasMore && (
                        <button
                          type="button"
                          onClick={() => toggleExpand(block.id)}
                          className="mt-4 inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.08em] text-white/80 hover:text-white"
                        >
                          <span>{isExpanded ? "SEE LESS" : "SEE MORE"}</span>
                          <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center">
                            {isExpanded ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Bottom Utility Row: Newsletters | Lists | More From Brand */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-8 py-8">
              <div>
                <h3 className="text-[18px] font-bold text-white mb-4">
                  Newsletters
                </h3>
                <ul className="space-y-3 text-[13.5px] font-medium text-white/90">
                  <li>
                    <Link href="/newsletters" onClick={onClose} className="hover:underline">
                      {siteConfig.brandName} Daily
                    </Link>
                  </li>
                  <li>
                    <Link href="/newsletters" onClick={onClose} className="hover:underline">
                      Editorial Newsletters
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <Link
                  href="/category/lists"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-[18px] font-bold text-white hover:underline mb-4"
                >
                  <span>{siteConfig.brandName} Lists</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <ul className="space-y-3 text-[13.5px] font-medium text-white/90">
                  <li>
                    <Link href="/category/billionaires" onClick={onClose} className="hover:underline">
                      World&apos;s Billionaires
                    </Link>
                  </li>
                  <li>
                    <Link href="/category/lists" onClick={onClose} className="hover:underline">
                      30 Under 30
                    </Link>
                  </li>
                  <li>
                    <Link href="/category/lists" onClick={onClose} className="hover:underline">
                      Top Companies
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[18px] font-bold text-white mb-4">
                  More From {siteConfig.brandName}
                </h3>
                <ul className="space-y-3 text-[13.5px] font-medium text-white/90">
                  <li>
                    <Link href="/subscribe" onClick={onClose} className="hover:underline">
                      {siteConfig.brandName} Magazine
                    </Link>
                  </li>
                  <li>
                    <Link href="/leadership" onClick={onClose} className="hover:underline">
                      Leadership &amp; Team
                    </Link>
                  </li>
                  <li>
                    <Link href="/advertise" onClick={onClose} className="hover:underline">
                      Advertise With Us
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* RIGHT RAIL: Today's Highlights + Dark Newsletter Box */}
          <aside className="lg:pl-8 space-y-8">
            {/* Today's Highlights Carousel */}
            <div className="pb-7 border-b border-white/10">
              <h3 className="text-[18px] font-bold text-white mb-4">
                Today&apos;s Highlights
              </h3>

              {activeHighlight && (
                <div>
                  <Link
                    href={`/news/${activeHighlight.slug}`}
                    onClick={onClose}
                    className="group block"
                  >
                    {activeHighlight.image && (
                      <div className="w-full aspect-[16/10] bg-white/5 overflow-hidden mb-3">
                        <img
                          src={activeHighlight.image}
                          alt={activeHighlight.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                    )}
                    <h4 className="font-serif font-bold text-[17px] leading-[1.35] text-white group-hover:underline">
                      {activeHighlight.title}
                    </h4>
                  </Link>

                  {/* Dots + Prev/Next Arrows */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {highlights.map((h, i) => (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => setHighlightIndex(i)}
                          aria-label={`Highlight ${i + 1}`}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            i === highlightIndex ? "bg-[#007AC8]" : "bg-white/25"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setHighlightIndex(
                            (prev) => (prev - 1 + highlights.length) % highlights.length
                          )
                        }
                        aria-label="Previous highlight"
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHighlightIndex((prev) => (prev + 1) % highlights.length)
                        }
                        aria-label="Next highlight"
                        className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Dark Daily Newsletter Signup */}
            <div className="pb-7 border-b border-white/10">
              <p className="text-[12px] font-semibold text-white/80 mb-2">
                Subscribe to the Daily Newsletter
              </p>
              <h4 className="font-serif font-bold text-[21px] leading-[1.3] text-white mb-4">
                Our Best Stories, Exclusive Reporting And {siteConfig.brandName} Perspectives On The Day&apos;s Top News.
              </h4>

              {newsletterDone ? (
                <div className="p-3 bg-white/10 border border-white/20 rounded-[4px] text-[12.5px] text-white">
                  Subscribed! Welcome to {siteConfig.newsletter.name}.
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Email Address"
                    className="flex-1 h-[40px] bg-[#222120] border border-white/20 rounded-[4px] px-3 text-[13px] text-white placeholder:text-white/50 focus:outline-none focus:border-white/50"
                  />
                  <button
                    type="submit"
                    className="h-[40px] px-4 bg-[#2E2D2C] hover:bg-[#3E3D3C] text-white text-[12.5px] font-semibold rounded-[4px] transition-colors whitespace-nowrap"
                  >
                    Sign Up
                  </button>
                </form>
              )}

              <p className="text-[10.5px] leading-[1.45] text-white/55 mt-3">
                By signing up, you agree to receive this newsletter and accept our{" "}
                <Link href="/terms" onClick={onClose} className="text-[#58A6FF] hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" onClick={onClose} className="text-[#58A6FF] hover:underline">
                  Privacy Statement
                </Link>
                .
              </p>
            </div>

            {/* Featured Quick Cards */}
            <div>
              <h4 className="text-[16px] font-bold text-white mb-3.5">
                {siteConfig.brandName} Featured
              </h4>
              <div className="space-y-3">
                {[
                  {
                    title: "Daily Briefing",
                    sub: "Top headlines in 2 minutes.",
                    badge: "NEW",
                    bg: "bg-[#1F4B7A]",
                    href: "/newsletters",
                  },
                  {
                    title: "Special Reports",
                    sub: "Deep-dive rankings & lists.",
                    badge: "",
                    bg: "bg-[#156E5E]",
                    href: "/category/lists",
                  },
                ].map((card) => (
                  <Link
                    key={card.title}
                    href={card.href}
                    onClick={onClose}
                    className={`relative block ${card.bg} rounded-[6px] p-4 hover:opacity-95 transition-opacity`}
                  >
                    {card.badge && (
                      <span className="absolute top-2.5 right-2.5 bg-white text-[#181716] text-[9px] font-bold px-1.5 py-0.5 rounded-[2px]">
                        {card.badge}
                      </span>
                    )}
                    <p className="text-[15px] font-bold text-white">{card.title}</p>
                    <p className="text-[12px] text-white/80 mt-0.5">{card.sub}</p>
                    <span className="inline-block mt-3 bg-white text-[#181716] text-[11px] font-semibold px-3 py-1 rounded-[4px]">
                      Explore Now
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom Copyright & Legal Bar inside Overlay */}
        <div className="mt-10 pt-6 border-t border-white/15 text-[11px] text-white/70 space-y-2.5">
          <p>
            © {new Date().getFullYear()} {siteConfig.legalName}. All Rights Reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {[
              { label: `Advertise with ${siteConfig.brandName}`, href: "/advertise" },
              { label: "Editorial Values and Standards", href: "/editorial-policy" },
              { label: "Site Feedback", href: "/contact-us" },
              { label: "Contact Us", href: "/contact-us" },
              { label: "Privacy Statement", href: "/privacy" },
              { label: "Cookie Preferences", href: "/cookies" },
              { label: "Terms of Service", href: "/terms" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={onClose}
                className="hover:text-white hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
