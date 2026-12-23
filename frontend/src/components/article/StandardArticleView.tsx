"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import Header from "@/components/common/Header";
import CompactFooter from "@/components/common/CompactFooter";
import AuthorBioRow from "@/components/article/AuthorBioRow";
import ShareSaveIcons from "@/components/article/ShareSaveIcons";
import { FullArticle, slugifyName, formatArticleTimestamp } from "@/lib/articleApi";
import { HomeArticle } from "@/data/mockHomeData";
import { siteConfig } from "@/config/siteConfig";

interface StandardArticleViewProps {
  article: FullArticle;
  relatedArticles: HomeArticle[];
}

export default function StandardArticleView({
  article,
  relatedArticles,
}: StandardArticleViewProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const authorSlug = slugifyName(article.writer_name);

  useEffect(() => {
    try {
      setIsLoggedIn(Boolean(localStorage.getItem("user")));
    } catch {
      setIsLoggedIn(false);
    }
  }, []);

  const sidebarStories = relatedArticles.slice(0, 5);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 pt-8">
        {/* Kicker: BREAKING | CATEGORY */}
        <div className="text-[11px] font-bold uppercase tracking-[0.12em] mb-3 flex items-center gap-2">
          <span className="text-[#DC0000]">BREAKING</span>
          <span className="text-[#CCCCCC]">|</span>
          <Link
            href={`/category/${article.category.toLowerCase().replace(/\s+/g, "-")}`}
            className="text-[#555555] hover:text-[#181716]"
          >
            {article.category}
          </Link>
        </div>

        {/* Large Serif Headline */}
        <h1 className="font-serif font-normal text-[32px] sm:text-[42px] lg:text-[46px] leading-[1.16] text-[#181716] max-w-[920px]">
          {article.title}
        </h1>

        {/* Author Row + Timestamp */}
        <div className="mt-5">
          <AuthorBioRow
            authorName={article.writer_name}
            authorSlug={authorSlug}
            authorRole={article.writer_role}
            publishedText={formatArticleTimestamp(article.created_at)}
          />
        </div>

        {/* Share & Save Icons Bar (NO bulky button) */}
        <div className="mt-5 pb-5 border-b border-[#EFEFEF] flex items-center justify-between">
          <ShareSaveIcons
            slug={article.slug}
            title={article.title}
            deck={article.deck}
            image={article.image}
            category={article.category}
            byline={article.writer_name}
            readTime={article.read_time}
          />
          <span className="text-[12px] text-[#737373]">{article.read_time || "4 min read"}</span>
        </div>

        {/* 2-Column Content Layout (Left Article + Right Ad/Trending Sidebar — NO Video Section) */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-10 pt-6">
          {/* LEFT MAIN ARTICLE COLUMN */}
          <div className="min-w-0 overflow-x-hidden">
            {/* Signature TOPLINE Tinted Summary Box */}
            {(article.deck || (article.image && !/<img\b/i.test(article.content || ""))) && (
              <div className="bg-[#FCF5F2] p-5 sm:p-7 rounded-[2px]">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D84315] mb-2.5">
                  TOPLINE
                </p>
                {article.deck && (
                  <p className="font-serif text-[16.5px] sm:text-[17.5px] leading-[1.6] text-[#181716] mb-5 break-words">
                    {article.deck}
                  </p>
                )}

                {article.image && !/<img\b/i.test(article.content || "") && (
                  <figure>
                    <div className="w-full aspect-[16/10] bg-gray-100 overflow-hidden">
                      <img
                        src={article.image}
                        alt={article.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {(article.image_caption || article.image_credit) && (
                      <figcaption className="mt-2 text-[11.5px] text-[#555555]">
                        {article.image_caption && <p>{article.image_caption}</p>}
                        {article.image_credit && (
                          <p className="uppercase tracking-[0.05em] text-[10px] font-semibold text-[#737373] mt-0.5">
                            {article.image_credit}
                          </p>
                        )}
                      </figcaption>
                    )}
                  </figure>
                )}
              </div>
            )}

            {/* Key Facts + Full Article Body */}
            <div className="mt-8 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D84315] mb-3">
                KEY FACTS
              </p>
              <article
                className="article-body-prose max-w-none font-serif text-[17px] text-[#181716] leading-[1.8]"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />
            </div>

            {/* Logged-Out Reader Account CTA (matching Other Article screenshot) */}
            {!isLoggedIn && (
              <div className="mt-12 pt-10 border-t border-[#E5E5E5] text-center">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#666666]">
                  CREATE YOUR ACCOUNT
                </p>
                <h2 className="font-serif font-normal text-[32px] sm:text-[38px] text-[#181716] mt-2">
                  Keep Reading — It&apos;s Free
                </h2>
                <p className="text-[14px] text-[#4A4A4A] max-w-[520px] mx-auto mt-2.5">
                  Create a free account or sign in to unlock more from {siteConfig.brandName}, save stories to your Reading List, and follow authors you care about.
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] font-medium text-[#181716]">
                  {[
                    "Save stories to your Reading List",
                    "Follow your favorite authors",
                    "1-Click Newsletter Signup",
                  ].map((item) => (
                    <span key={item} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#181716]" />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>

                <Link
                  href="/register"
                  className="inline-block mt-6 bg-[#DC0000] hover:bg-[#B30000] text-white text-[14px] font-semibold px-7 py-3 rounded-[4px] transition-colors"
                >
                  Create your account
                </Link>
                <p className="mt-3 text-[13px] text-[#4A4A4A]">
                  Already created an account?{" "}
                  <Link href="/login" className="underline font-semibold text-[#181716]">
                    Sign in
                  </Link>
                </p>
              </div>
            )}

            {/* Editorial Standards Tip Line */}
            <div className="mt-10 pt-6 border-t border-[#E5E5E5]">
              <p className="text-[14px] font-bold text-[#181716]">
                Got a tip? Share confidential information with {siteConfig.brandName}.
              </p>
              <div className="mt-2 flex items-center gap-4 text-[12px] text-[#666666]">
                <Link href="/editorial-policy" className="hover:underline">
                  Editorial Standards
                </Link>
                <span>|</span>
                <Link href="/contact-us" className="hover:underline">
                  Contact Us
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR RAIL (Ad Slot + Related/Trending — NO Video Player) */}
          <aside className="space-y-8">
            <div className="border border-dashed border-[#D9D9D9] bg-[#FAFAFA] h-[250px] flex flex-col items-center justify-center text-center p-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#888888]">
                ADVERTISEMENT
              </span>
              <p className="text-[12px] text-[#AAAAAA] mt-1">300 × 250 Slot</p>
            </div>

            {sidebarStories.length > 0 && (
              <div className="border-t-[3px] border-[#181716] pt-4">
                <h3 className="text-[16px] font-bold text-[#181716] mb-3">
                  More To Read
                </h3>
                <ol className="divide-y divide-[#EFEFEF]">
                  {sidebarStories.map((item, idx) => (
                    <li key={item.id} className="py-3.5 flex items-start gap-3">
                      <span className="font-serif text-[22px] leading-none text-[#DC0000] w-6 shrink-0">
                        {idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={`/news/${item.slug}`}
                          className="text-[13.5px] font-semibold leading-[1.35] text-[#181716] hover:underline block"
                        >
                          {item.title}
                        </Link>
                        <p className="text-[11px] text-[#666666] mt-1">
                          By {item.author}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </aside>
        </div>
      </main>

      <CompactFooter />
    </div>
  );
}
