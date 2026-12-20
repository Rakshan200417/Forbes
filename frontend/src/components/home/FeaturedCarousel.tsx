"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HomeArticle } from "@/data/mockHomeData";

interface FeaturedCarouselProps {
  articles: HomeArticle[];
}

export default function FeaturedCarousel({ articles }: FeaturedCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(
    articles.length > 1 ? 1 : 0
  );

  if (!articles.length) return null;

  const total = articles.length;
  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;

  const prevArticle = articles[prevIndex];
  const currentArticle = articles[activeIndex];
  const nextArticle = articles[nextIndex];

  return (
    <section className="w-full bg-white py-6">
      <div className="max-w-[1280px] 2xl:max-w-[1380px] mx-auto px-4 sm:px-6">
        {/* Thick Black Top Rule */}
        <div className="border-t-[3px] border-[#181716] pt-4 mb-6">
          <h2 className="text-[22px] font-bold tracking-[-0.01em] text-[#181716]">
            Featured
          </h2>
        </div>

        {/* 3-Card Editorial Carousel */}
        <div className="relative flex items-center justify-center gap-5 lg:gap-7">
          {/* Left Preview Card */}
          <div className="hidden md:block w-[24%] shrink-0 relative">
            <div className="aspect-[16/10] bg-gray-100 overflow-hidden opacity-55 transition-opacity hover:opacity-75">
              {prevArticle.image && (
                <img
                  src={prevArticle.image}
                  alt={prevArticle.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => setActiveIndex(prevIndex)}
              aria-label="Previous featured story"
              className="absolute left-6 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#4A4A4A]/90 hover:bg-[#181716] text-white flex items-center justify-center shadow-md transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Center Active Feature Card */}
          <div className="w-full md:w-[50%] shrink-0">
            <Link href={`/news/${currentArticle.slug}`} className="group block">
              <div className="aspect-[16/10] bg-gray-100 overflow-hidden">
                {currentArticle.image && (
                  <img
                    src={currentArticle.image}
                    alt={currentArticle.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                )}
              </div>
              <h3 className="font-serif font-bold text-[20px] sm:text-[23px] leading-[1.28] text-[#181716] text-center mt-4 px-2 group-hover:underline">
                {currentArticle.title}
              </h3>
            </Link>

            {/* Mobile Carousel Controls */}
            <div className="flex md:hidden items-center justify-center gap-4 mt-4">
              <button
                type="button"
                onClick={() => setActiveIndex(prevIndex)}
                aria-label="Previous featured story"
                className="w-10 h-10 rounded-full bg-[#4A4A4A] active:bg-[#181716] text-white flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-[12px] text-[#6F6F6F] min-w-[44px] text-center">
                {activeIndex + 1} / {total}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex(nextIndex)}
                aria-label="Next featured story"
                className="w-10 h-10 rounded-full bg-[#DC0000] active:bg-[#B30000] text-white flex items-center justify-center"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Preview Card */}
          <div className="hidden md:block w-[24%] shrink-0 relative">
            <div className="aspect-[16/10] bg-gray-100 overflow-hidden opacity-55 transition-opacity hover:opacity-75">
              {nextArticle.image && (
                <img
                  src={nextArticle.image}
                  alt={nextArticle.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => setActiveIndex(nextIndex)}
              aria-label="Next featured story"
              className="absolute right-6 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#E03120] hover:bg-[#B30000] text-white flex items-center justify-center shadow-md transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
