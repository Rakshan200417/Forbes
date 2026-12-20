import React from "react";
import Header from "@/components/common/Header";
import AdBanner from "@/components/common/AdBanner";
import BreakingNewsBar from "@/components/home/BreakingNewsBar";
import HeroSection from "@/components/home/HeroSection";
import FeaturedCarousel from "@/components/home/FeaturedCarousel";
import QuoteOfTheDay from "@/components/home/QuoteOfTheDay";
import CategoryBand from "@/components/home/CategoryBand";
import Footer from "@/components/common/Footer";
import { HOMEPAGE_CATEGORY_BANDS } from "@/config/homepageConfig";
import {
  BREAKING_NEWS_MOCK,
  CATEGORY_BAND_MOCKS,
  COVER_STORY_MOCK,
  EDITORS_PICKS_MOCK,
  FEATURED_CAROUSEL_MOCK,
  HERO_SUB_STORIES_MOCK,
  NEW_FOR_YOU_MOCK,
  QUOTE_OF_THE_DAY_MOCK,
  TRENDING_MOCK,
} from "@/data/mockHomeData";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Sticky Dark Masthead Header */}
      <Header />

      {/* Top Leaderboard Advertisement */}
      <AdBanner variant="top-leaderboard" slotLabel="Top Banner 1280 × 250" />

      {/* Breaking News Horizontal Strip */}
      <BreakingNewsBar articles={BREAKING_NEWS_MOCK} />

      <main className="flex-1">
        {/* Hero Fold: Cover Story + Sub-Stories + Newsletter | New For You + Trending/Editors' Picks */}
        <HeroSection
          coverStory={COVER_STORY_MOCK}
          subStories={HERO_SUB_STORIES_MOCK}
          newForYou={NEW_FOR_YOU_MOCK}
          trending={TRENDING_MOCK}
          editorsPicks={EDITORS_PICKS_MOCK}
        />

        {/* Featured 3-Card Carousel */}
        <FeaturedCarousel articles={FEATURED_CAROUSEL_MOCK} />

        {/* Mid-Page Advertisement */}
        <AdBanner variant="mid-leaderboard" slotLabel="Mid Banner 970 × 200" />

        {/* Quote of the Day */}
        <QuoteOfTheDay
          quote={QUOTE_OF_THE_DAY_MOCK.quote}
          author={QUOTE_OF_THE_DAY_MOCK.author}
          role={QUOTE_OF_THE_DAY_MOCK.role}
        />

        {/* Config-Driven Alternating Category Sections (Money, Innovation, Lifestyle, Billionaires, Leadership) */}
        {HOMEPAGE_CATEGORY_BANDS.map((band) => (
          <React.Fragment key={band.id}>
            <CategoryBand
              category={band.category}
              slug={band.slug}
              layout={band.layout}
              count={band.count}
              articles={CATEGORY_BAND_MOCKS[band.category] || []}
            />
            {band.showAdAfter && (
              <AdBanner
                variant="in-feed"
                slotLabel={`In-Feed Ad After ${band.category}`}
              />
            )}
          </React.Fragment>
        ))}
      </main>

      {/* Light-Gray Editorial Footer */}
      <Footer />
    </div>
  );
}
