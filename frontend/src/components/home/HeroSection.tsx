"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bookmark, ChevronDown, RefreshCw, TrendingUp } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { HomeArticle } from "@/data/mockHomeData";

interface HeroSectionProps {
  coverStory: HomeArticle;
  subStories: HomeArticle[];
  newForYou: HomeArticle[];
  trending: HomeArticle[];
  editorsPicks: HomeArticle[];
  onOpenSignIn?: () => void;
}

export default function HeroSection({
  coverStory,
  subStories,
  newForYou,
  trending,
  editorsPicks,
  onOpenSignIn,
}: HeroSectionProps) {
  const [editionOpen, setEditionOpen] = useState(false);
  const [selectedEdition, setSelectedEdition] = useState(
    siteConfig.editions.find((e) => e.id === siteConfig.defaultEdition) ||
      siteConfig.editions[0]
  );
  const [activeTab, setActiveTab] = useState<"trending" | "editors">("trending");
  const [shufflePage, setShufflePage] = useState(0);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const pageSize = 2;
  const totalShufflePages = Math.max(1, Math.ceil(newForYou.length / pageSize));
  const visibleNewForYou = newForYou.slice(
    shufflePage * pageSize,
    shufflePage * pageSize + pageSize
  );

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const activeList = activeTab === "trending" ? trending : editorsPicks;

  return (
    <section className="w-full bg-white pt-4 pb-8">
      <div className="max-w-[1280px] 2xl:max-w-[1380px] mx-auto px-4 sm:px-6">
        {/* Edition Dropdown */}
        <div className="relative inline-block mb-3">
          <button
            type="button"
            onClick={() => setEditionOpen((prev) => !prev)}
            className="flex items-center gap-1.5 text-[12px] font-medium text-[#525252] hover:text-[#181716] transition-colors"
          >
            <span>{selectedEdition.fullLabel}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                editionOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {editionOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-[150px] bg-white border border-[#E2E2E2] shadow-lg z-30 py-1">
              {siteConfig.editions.map((ed) => (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => {
                    setSelectedEdition(ed);
                    setEditionOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-[13px] hover:bg-[#F4F4F4] transition-colors ${
                    selectedEdition.id === ed.id
                      ? "font-semibold text-[#181716]"
                      : "text-[#525252]"
                  }`}
                >
                  {ed.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Hairline Divider */}
        <div className="border-t border-[#DCDCDC] mb-6" />

        {/* Asymmetric 2-Column Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] 2xl:grid-cols-[minmax(0,1fr)_380px] gap-8 lg:gap-0">
          {/* LEFT MAIN COLUMN (~68%) */}
          <div className="lg:pr-8 lg:border-r lg:border-[#E6E6E6]">
            {/* Cover Story */}
            <article className="pb-7 border-b border-[#E6E6E6]">
              <Link href={`/news/${coverStory.slug}`} className="group block">
                <div className="relative w-full aspect-[16/10] bg-[#181716] overflow-hidden">
                  {coverStory.image && (
                    <img
                      src={coverStory.image}
                      alt={coverStory.title}
                      className="w-full h-full object-cover group-hover:scale-[1.015] transition-transform duration-500"
                    />
                  )}
                  {coverStory.badge && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 bg-[#525252]/90 text-white text-[10px] font-semibold tracking-[0.1em] uppercase px-3 py-1">
                      {coverStory.badge}
                    </span>
                  )}
                </div>

                <div className="text-center max-w-[700px] mx-auto mt-5 px-2">
                  <h1 className="font-serif font-bold text-[24px] sm:text-[30px] leading-[1.2] text-[#181716] group-hover:underline">
                    {coverStory.title}
                  </h1>
                  <p className="text-[12px] text-[#555555] mt-2.5">
                    By{" "}
                    <span className="underline text-[#181716] font-medium">
                      {coverStory.author}
                    </span>
                    {coverStory.authorRole ? `, ${coverStory.authorRole}` : ""}
                  </p>
                  {coverStory.deck && (
                    <p className="font-serif text-[14px] leading-[1.55] text-[#333333] mt-2.5">
                      {coverStory.deck}
                    </p>
                  )}
                </div>
              </Link>
            </article>

            {/* 2-Column Sub-Stories below Cover Story */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 sm:py-7 border-b border-[#E6E6E6] divide-y divide-[#E6E6E6] sm:divide-y-0 sm:divide-x">
              {subStories.map((story, index) => (
                <article
                  key={story.id}
                  className={index === 1 ? "pt-6 sm:pt-0 sm:pl-6" : ""}
                >
                  <Link href={`/news/${story.slug}`} className="group block">
                    {story.image && (
                      <div className="w-full aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                        <img
                          src={story.image}
                          alt={story.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                    )}
                    <h2 className="font-serif font-bold text-[18px] leading-[1.3] text-[#181716] group-hover:underline">
                      {story.title}
                    </h2>
                    {story.deck && (
                      <p className="font-serif text-[13.5px] leading-[1.5] text-[#4A4A4A] mt-2">
                        {story.deck}
                      </p>
                    )}
                  </Link>
                </article>
              ))}
            </div>

            {/* Inline Daily Newsletter Signup Box */}
            <div className="pt-7">
              <p className="text-[14px] font-semibold leading-[1.45] text-[#181716] mb-3.5">
                {siteConfig.newsletter.headline}
              </p>

              {subscribed ? (
                <div className="p-3.5 bg-[#F0F8FF] border border-[#007AC8]/30 text-[#005F9E] text-[13px] font-medium rounded-[4px]">
                  Thanks for subscribing to {siteConfig.newsletter.name}! Check your inbox soon.
                </div>
              ) : (
                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="flex-1 h-[44px] px-3.5 border border-[#CCCCCC] rounded-[4px] text-[14px] text-[#181716] placeholder:text-[#767676] focus:outline-none focus:border-[#007AC8]"
                  />
                  <button
                    type="submit"
                    className="w-full sm:w-auto h-[44px] px-7 bg-[#007AC8] hover:bg-[#005F9E] text-white text-[14px] font-semibold rounded-[4px] transition-colors whitespace-nowrap"
                  >
                    Sign Up
                  </button>
                </form>
              )}

              <p className="text-[11px] leading-[1.5] text-[#6F6F6F] mt-3">
                {siteConfig.newsletter.legal}
              </p>
            </div>
          </div>

          {/* RIGHT SIDEBAR COLUMN (~32%) */}
          <aside className="lg:pl-7 flex flex-col">
            {/* Widget 1: New For You */}
            <div className="pb-6 border-b border-[#E6E6E6]">
              <h2 className="font-serif font-bold text-[18px] text-[#181716]">
                New For You
              </h2>
              <p className="text-[12.5px] leading-[1.45] text-[#555555] mt-1.5 mb-3.5">
                Sign in or Create an account for tailored recommendations based on your interests and preferences.
              </p>
              {onOpenSignIn ? (
                <button
                  type="button"
                  onClick={onOpenSignIn}
                  className="w-full sm:w-auto text-center bg-[#007AC8] hover:bg-[#005F9E] text-white text-[13px] font-semibold px-4 py-2.5 sm:py-2 rounded-[4px] transition-colors mb-5"
                >
                  Sign In Or Register
                </button>
              ) : (
                <Link
                  href="/login"
                  className="block sm:inline-block w-full sm:w-auto text-center bg-[#007AC8] hover:bg-[#005F9E] text-white text-[13px] font-semibold px-4 py-2.5 sm:py-2 rounded-[4px] transition-colors mb-5"
                >
                  Sign In Or Register
                </Link>
              )}

              <div className="divide-y divide-[#EFEFEF]">
                {visibleNewForYou.map((item) => {
                  const isSaved = savedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="py-3.5 first:pt-0 flex items-start justify-between gap-3"
                    >
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <Link
                          href={`/news/${item.slug}`}
                          className="font-serif font-bold text-[14px] leading-[1.35] text-[#181716] hover:underline line-clamp-3"
                        >
                          {item.title}
                        </Link>
                        <div className="mt-2.5 flex justify-end">
                          <button
                            type="button"
                            onClick={() => toggleSave(item.id)}
                            aria-label="Save article"
                            className="p-2 -m-2 text-[#007AC8] hover:text-[#005F9E] transition-colors"
                          >
                            <Bookmark
                              className="w-4 h-4"
                              fill={isSaved ? "currentColor" : "none"}
                            />
                          </button>
                        </div>
                      </div>
                      {item.image && (
                        <Link
                          href={`/news/${item.slug}`}
                          className="w-[82px] h-[64px] shrink-0 bg-gray-100 overflow-hidden block"
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Pagination + Smart Shuffle */}
              <div className="mt-3 flex items-center justify-end gap-3">
                <span className="text-[11px] text-[#737373]">
                  {shufflePage + 1} of {totalShufflePages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setShufflePage((prev) => (prev + 1) % totalShufflePages)
                  }
                  className="inline-flex items-center gap-1.5 border border-[#E0E0E0] hover:border-[#BDBDBD] bg-white px-3 py-1.5 rounded-[4px] text-[12px] font-semibold text-[#181716] shadow-2xs transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Smart Shuffle</span>
                </button>
              </div>
            </div>

            {/* Widget 2: Trending | Editors' Picks */}
            <div className="pt-6">
              <div className="flex items-center gap-5 border-b border-[#E6E6E6] mb-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("trending")}
                  className={`pb-2.5 font-serif text-[17px] transition-colors relative ${
                    activeTab === "trending"
                      ? "font-bold text-[#181716]"
                      : "font-normal text-[#6F6F6F] hover:text-[#181716]"
                  }`}
                >
                  Trending
                  {activeTab === "trending" && (
                    <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#DC0000]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("editors")}
                  className={`pb-2.5 font-serif text-[17px] transition-colors relative ${
                    activeTab === "editors"
                      ? "font-bold text-[#181716]"
                      : "font-normal text-[#6F6F6F] hover:text-[#181716]"
                  }`}
                >
                  Editors&apos; Picks
                  {activeTab === "editors" && (
                    <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#DC0000]" />
                  )}
                </button>
              </div>

              <ol className="divide-y divide-[#EFEFEF]">
                {activeList.map((item, idx) => {
                  const isSaved = savedIds.includes(item.id);
                  return (
                    <li
                      key={item.id}
                      className="py-3.5 flex items-start gap-3.5"
                    >
                      <span className="font-serif text-[26px] leading-none text-[#DC0000] w-7 shrink-0 text-left">
                        {idx + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/news/${item.slug}`}
                          className="text-[13.5px] font-semibold leading-[1.35] text-[#181716] hover:underline block"
                        >
                          {item.title}
                        </Link>
                        {item.viewsLabel ? (
                          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#555555]">
                            <TrendingUp className="w-3.5 h-3.5 text-[#007AC8]" />
                            <span>{item.viewsLabel}</span>
                          </p>
                        ) : (
                          <p className="mt-1.5 text-[11px] text-[#555555]">
                            By{" "}
                            <span className="underline text-[#181716]">
                              {item.author}
                            </span>
                            {item.authorRole ? `, ${item.authorRole}` : ""}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSave(item.id)}
                        aria-label="Bookmark story"
                        className="p-2 -m-1 text-[#007AC8] hover:text-[#005F9E] mt-0.5 shrink-0"
                      >
                        <Bookmark
                          className="w-4 h-4"
                          fill={isSaved ? "currentColor" : "none"}
                        />
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
