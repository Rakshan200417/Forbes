"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Headphones } from "lucide-react";
import Header from "@/components/common/Header";
import CompactFooter from "@/components/common/CompactFooter";
import AuthorBioRow from "@/components/article/AuthorBioRow";
import ShareSaveIcons from "@/components/article/ShareSaveIcons";
import ArticleAudioPlayer from "@/components/article/ArticleAudioPlayer";
import { FullArticle, slugifyName, formatArticleTimestamp } from "@/lib/articleApi";
import { HomeArticle } from "@/data/mockHomeData";

interface TopArticleViewProps {
  article: FullArticle;
  relatedArticles: HomeArticle[];
}

export default function TopArticleView({
  article,
  relatedArticles,
}: TopArticleViewProps) {
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const authorSlug = slugifyName(article.writer_name);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setShowStickyBar(y > 520);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0;
      setScrollPct(pct);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const gridRelated = relatedArticles.slice(0, 4);
  const listRelated = relatedArticles.slice(4, 7);
  const featureRelated = relatedArticles[7] || relatedArticles[0];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      {/* Sticky Reading Progress Header (appears after scrolling past hero banner) */}
      {showStickyBar && (
        <div className="fixed top-[54px] sm:top-[56px] inset-x-0 z-30 bg-white border-b border-[#E5E5E5] shadow-sm">
          <div className="w-full h-[50px] px-4 sm:px-6 flex items-center justify-between gap-4">
            <p className="text-[13px] sm:text-[13.5px] font-bold text-[#181716] truncate">
              {article.title}
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden md:inline text-[12.5px] text-[#555555]">
                By{" "}
                <Link
                  href={`/author/${authorSlug}`}
                  className="font-semibold text-[#181716] underline"
                >
                  {article.writer_name}
                </Link>
              </span>
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById("article-audio-player")
                    ?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
                aria-label="Jump to audio player"
                className="p-1.5 rounded-full text-[#007AC8] hover:bg-[#007AC8]/10"
              >
                <Headphones className="w-[18px] h-[18px]" />
              </button>
              <ShareSaveIcons
                slug={article.slug}
                title={article.title}
                deck={article.deck}
                image={article.image}
                category={article.category}
                byline={article.writer_name}
                readTime={article.read_time}
                size="sm"
              />
            </div>
          </div>
          <div className="w-full h-[3px] bg-[#EFEFEF]">
            <div
              className="h-full bg-[#007AC8] transition-all duration-100"
              style={{ width: `${scrollPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Full-Bleed Cover Image */}
      {article.image && (
        <section className="relative w-full h-[52vh] sm:h-[68vh] min-h-[340px] max-h-[680px] bg-[#141312] overflow-hidden">
          <img
            src={article.image}
            alt={article.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />
          <div className="absolute top-4 left-4 sm:left-6">
            <Link
              href={`/category/${article.category.toLowerCase().replace(/\s+/g, "-")}`}
              className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/90 hover:text-white"
            >
              {article.category}
            </Link>
          </div>
        </section>
      )}

      {/* Signature Dark Black Hero Headline Banner */}
      <section className="w-full bg-[#080808] text-white py-10 sm:py-16 px-4 text-center">
        <div className="max-w-[920px] mx-auto">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#E6A373] mb-4">
            {article.topLabel || "EDITORS' PICK"}
          </p>
          <h1 className="font-serif font-normal text-[30px] sm:text-[46px] lg:text-[52px] leading-[1.15] text-[#D8B59B]">
            {article.title}
          </h1>
          {article.deck && (
            <p className="font-serif text-[16px] sm:text-[18px] leading-[1.55] text-white/75 max-w-[700px] mx-auto mt-5">
              {article.deck}
            </p>
          )}
        </div>
      </section>

      {/* Main Long-Form Editorial Column */}
      <main className="flex-1 max-w-[720px] w-full mx-auto px-4 sm:px-6 pt-5">
        {/* Caption & Photo Credit */}
        {(article.image_caption || article.image_credit) && (
          <div className="text-[11.5px] text-[#555555] pb-5 mb-5 border-b border-[#EFEFEF]">
            {article.image_caption && <p>{article.image_caption}</p>}
            {article.image_credit && (
              <p className="uppercase tracking-[0.06em] text-[10px] font-semibold text-[#767676] mt-0.5">
                {article.image_credit}
              </p>
            )}
          </div>
        )}

        {/* Author Bio + Follow Author + Timestamp */}
        <AuthorBioRow
          authorName={article.writer_name}
          authorSlug={authorSlug}
          authorRole={article.writer_role}
          publishedText={formatArticleTimestamp(article.created_at)}
        />

        {/* Share & Save/Bookmark Icon Bar (NO separate bulky button) */}
        <div className="mt-4 pt-3 border-t border-[#EFEFEF] flex items-center justify-between">
          <ShareSaveIcons
            slug={article.slug}
            title={article.title}
            deck={article.deck}
            image={article.image}
            category={article.category}
            byline={article.writer_name}
            readTime={article.read_time}
          />
          <span className="text-[12px] text-[#737373]">{article.read_time || "5 min read"}</span>
        </div>

        {/* Audio Player */}
        <ArticleAudioPlayer
          title={article.title}
          contentHtml={article.content}
          readTime={article.read_time}
        />

        {/* Editorial Body with First-Letter Drop Cap */}
        <article
          className="article-body-prose max-w-none font-serif text-[17px] text-[#181716] leading-[1.85] mt-8 first:[&>p:first-of-type]:first-letter:float-left first:[&>p:first-of-type]:first-letter:text-[56px] first:[&>p:first-of-type]:first-letter:leading-[0.82] first:[&>p:first-of-type]:first-letter:font-bold first:[&>p:first-of-type]:first-letter:mr-2.5 first:[&>p:first-of-type]:first-letter:mt-1"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        {/* Editorial Footer Note */}
        <div className="mt-12 pt-6 border-t border-[#E5E5E5] flex items-center justify-between">
          <ShareSaveIcons
            slug={article.slug}
            title={article.title}
            deck={article.deck}
            image={article.image}
            category={article.category}
            byline={article.writer_name}
            readTime={article.read_time}
          />
          <div className="text-[12px] text-[#666666] space-x-3">
            <Link href="/editorial-policy" className="hover:underline">
              Editorial Standards
            </Link>
            <span>|</span>
            <Link href="/contact-us" className="hover:underline">
              Send a Tip
            </Link>
          </div>
        </div>
      </main>

      {/* Related Stories Section (2x2 Grid + 3-Left / 1-Large-Right Showcase) */}
      {gridRelated.length > 0 && (
        <section className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 mt-16 pt-10 border-t-[3px] border-[#181716]">
          <h2 className="text-[20px] font-bold text-[#181716] mb-6">
            More From {article.category}
          </h2>

          {/* 2x2 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10 pb-10 border-b border-[#E5E5E5]">
            {gridRelated.map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className="group block"
              >
                {item.image && (
                  <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                )}
                <h3 className="text-[18px] font-bold leading-[1.3] text-[#181716] group-hover:underline">
                  {item.title}
                </h3>
                <p className="text-[12px] text-[#555555] mt-1.5">
                  By <span className="underline text-[#181716]">{item.author}</span>
                  {item.authorRole ? `, ${item.authorRole}` : ""}
                </p>
              </Link>
            ))}
          </div>

          {/* 3-Left Stacked + 1-Large-Right Showcase */}
          {listRelated.length > 0 && featureRelated && (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-8 pt-10">
              <div className="space-y-6">
                {listRelated.map((item) => (
                  <Link
                    key={item.id}
                    href={`/news/${item.slug}`}
                    className="group flex items-start gap-4"
                  >
                    {item.image && (
                      <div className="w-[140px] sm:w-[160px] aspect-[16/10] bg-gray-100 shrink-0 overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-[15.5px] font-bold leading-[1.3] text-[#181716] group-hover:underline">
                        {item.title}
                      </h4>
                      <p className="text-[11.5px] text-[#555555] mt-1.5">
                        By <span className="underline text-[#181716]">{item.author}</span>
                      </p>
                    </div>
                  </Link>
                ))}
              </div>

              <Link
                href={`/news/${featureRelated.slug}`}
                className="group block"
              >
                {featureRelated.image && (
                  <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                    <img
                      src={featureRelated.image}
                      alt={featureRelated.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                )}
                <h3 className="text-[22px] font-bold leading-[1.28] text-[#181716] group-hover:underline">
                  {featureRelated.title}
                </h3>
                <p className="text-[12.5px] text-[#555555] mt-2">
                  By{" "}
                  <span className="underline text-[#181716]">
                    {featureRelated.author}
                  </span>
                </p>
              </Link>
            </div>
          )}
        </section>
      )}

      <CompactFooter />
    </div>
  );
}
