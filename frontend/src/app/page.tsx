export const dynamic = "force-dynamic";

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
import { fetchLiveCategory, fetchLivePlacement } from "@/lib/articleApi";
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
  HomeArticle,
} from "@/data/mockHomeData";

function mergeLiveAndMock(live: HomeArticle[], mock: HomeArticle[], limit: number): HomeArticle[] {
  const seen = new Set<string>();
  const combined = [...live, ...mock].filter((item) => {
    if (seen.has(item.slug)) return false;
    seen.add(item.slug);
    return true;
  });
  return combined.slice(0, limit);
}

export default async function HomePage() {
  // Fetch live published articles from MySQL (gracefully falls back to mock preview data if DB is empty/offline)
  const [
    liveBreaking,
    liveCover,
    liveHeroSubs,
    liveNewForYou,
    liveTrending,
    liveEditors,
    liveFeatured,
    ...liveBandResults
  ] = await Promise.all([
    fetchLivePlacement("Home - Breaking News", 6),
    fetchLivePlacement("Home - Cover Story", 1),
    fetchLivePlacement("Home - Hero Sub-Stories", 2),
    fetchLivePlacement("Home - New For You", 6),
    fetchLivePlacement("Home - Trending", 7),
    fetchLivePlacement("Home - Editors' Picks", 7),
    fetchLivePlacement("Home - Featured Carousel", 5),
    ...HOMEPAGE_CATEGORY_BANDS.map((band) =>
      fetchLiveCategory(band.category, band.count, true, true)
    ),
  ]);

  const breakingArticles = mergeLiveAndMock(liveBreaking, BREAKING_NEWS_MOCK, 6);
  const coverStory = liveCover[0] || COVER_STORY_MOCK;
  const heroSubStories = mergeLiveAndMock(liveHeroSubs, HERO_SUB_STORIES_MOCK, 2);
  const newForYouArticles = mergeLiveAndMock(liveNewForYou, NEW_FOR_YOU_MOCK, 6);
  const trendingArticles = mergeLiveAndMock(liveTrending, TRENDING_MOCK, 7);
  const editorsPicksArticles = mergeLiveAndMock(liveEditors, EDITORS_PICKS_MOCK, 7);
  const featuredArticles = mergeLiveAndMock(liveFeatured, FEATURED_CAROUSEL_MOCK, 5);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Sticky Dark Masthead Header */}
      <Header />

      {/* Top Leaderboard Advertisement */}
      <AdBanner variant="top-leaderboard" slotLabel="Top Banner 1280 × 250" />

      {/* Breaking News Horizontal Strip */}
      <BreakingNewsBar articles={breakingArticles} />

      <main className="flex-1">
        {/* Hero Fold: Cover Story + Sub-Stories + Newsletter | New For You + Trending/Editors' Picks */}
        <HeroSection
          coverStory={coverStory}
          subStories={heroSubStories}
          newForYou={newForYouArticles}
          trending={trendingArticles}
          editorsPicks={editorsPicksArticles}
        />

        {/* Featured 3-Card Carousel */}
        <FeaturedCarousel articles={featuredArticles} />

        {/* Mid-Page Advertisement */}
        <AdBanner variant="mid-leaderboard" slotLabel="Mid Banner 970 × 200" />

        {/* Quote of the Day */}
        <QuoteOfTheDay
          quote={QUOTE_OF_THE_DAY_MOCK.quote}
          author={QUOTE_OF_THE_DAY_MOCK.author}
          role={QUOTE_OF_THE_DAY_MOCK.role}
        />

        {/* Config-Driven Alternating Category Sections (Live DB articles lead #1 automatically!) */}
        {HOMEPAGE_CATEGORY_BANDS.map((band, idx) => {
          const liveBand = liveBandResults[idx] || [];
          const mockBand = CATEGORY_BAND_MOCKS[band.category] || [];
          const bandArticles = mergeLiveAndMock(liveBand, mockBand, band.count);

          return (
            <React.Fragment key={band.id}>
              <CategoryBand
                category={band.category}
                slug={band.slug}
                layout={band.layout}
                count={band.count}
                articles={bandArticles}
              />
              {band.showAdAfter && (
                <AdBanner
                  variant="in-feed"
                  slotLabel={`In-Feed Ad After ${band.category}`}
                />
              )}
            </React.Fragment>
          );
        })}
      </main>

      {/* Light-Gray Editorial Footer */}
      <Footer />
    </div>
  );
}
