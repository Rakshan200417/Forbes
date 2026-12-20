"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { HomeArticle } from "@/data/mockHomeData";

interface BreakingNewsBarProps {
  articles: HomeArticle[];
}

export default function BreakingNewsBar({ articles }: BreakingNewsBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);

  const handleScroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const delta = direction === "right" ? container.clientWidth * 0.75 : -container.clientWidth * 0.75;
    container.scrollBy({ left: delta, behavior: "smooth" });
  };

  const handleScrollEvent = () => {
    if (!scrollRef.current) return;
    setCanScrollLeft(scrollRef.current.scrollLeft > 8);
  };

  return (
    <section
      id="breaking"
      className="w-full bg-white border-t border-b border-[#EFEFEF] shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
    >
      <div className="relative max-w-[1440px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-14 lg:px-16 py-4 sm:py-5">
        {/* Left Circular Arrow Button (Desktop/Tablet) */}
        <button
          type="button"
          onClick={() => handleScroll("left")}
          aria-label="Scroll breaking news left"
          className={`hidden sm:flex absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full items-center justify-center transition-colors shadow-sm ${
            canScrollLeft
              ? "bg-[#A8A8A8] hover:bg-[#7A7A7A] text-white"
              : "bg-[#CCCCCC] hover:bg-[#AEAEAE] text-white"
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        {/* Red BREAKING badge + Mobile inline arrows */}
        <div className="mb-2.5 flex items-center justify-between">
          <span className="inline-block bg-[#DC0000] text-white text-[10.5px] font-bold uppercase tracking-[0.08em] px-2.5 py-[4px] rounded-[2px]">
            BREAKING
          </span>
          <div className="flex sm:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => handleScroll("left")}
              aria-label="Scroll breaking news left"
              className="w-8 h-8 rounded-full bg-[#CCCCCC] active:bg-[#9E9E9E] text-white flex items-center justify-center"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll("right")}
              aria-label="Scroll breaking news right"
              className="w-8 h-8 rounded-full bg-[#CCCCCC] active:bg-[#9E9E9E] text-white flex items-center justify-center"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal 4-Column Carousel Track */}
        <div className="relative">
          <div
            ref={scrollRef}
            onScroll={handleScrollEvent}
            className="flex overflow-x-auto no-scrollbar divide-x divide-[#EAEAEA] scroll-smooth"
          >
            {articles.map((item, idx) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className={`group shrink-0 w-[82vw] max-w-[290px] sm:w-[300px] sm:max-w-none lg:w-[25%] ${
                  idx === 0 ? "pr-5 sm:pr-6" : "px-5 sm:px-6"
                } block`}
              >
                {item.timeAgo && (
                  <p className="text-[11.5px] text-[#767676] mb-1.5 font-sans">
                    {item.timeAgo}
                  </p>
                )}
                <h3 className="text-[15px] sm:text-[15.5px] leading-[1.38] font-serif font-bold text-[#181716] group-hover:underline line-clamp-2">
                  {item.title}
                </h3>
              </Link>
            ))}
          </div>

          {/* Subtle right fade edge */}
          <div className="pointer-events-none hidden sm:block absolute top-0 right-0 bottom-0 w-16 bg-gradient-to-l from-white to-transparent z-10" />
        </div>

        {/* Right Circular Arrow Button (Desktop/Tablet) */}
        <button
          type="button"
          onClick={() => handleScroll("right")}
          aria-label="Scroll breaking news right"
          className="hidden sm:flex absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#CCCCCC] hover:bg-[#9E9E9E] text-white items-center justify-center shadow-sm transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
