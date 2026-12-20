import React from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import {
  BREAKING_NEWS_MOCK,
  CATEGORY_BAND_MOCKS,
  COVER_STORY_MOCK,
  FEATURED_CAROUSEL_MOCK,
  TRENDING_MOCK,
} from "@/data/mockHomeData";

export default function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const query = (searchParams?.q || "").trim();
  const qLower = query.toLowerCase();

  const allArticles = [
    COVER_STORY_MOCK,
    ...BREAKING_NEWS_MOCK,
    ...TRENDING_MOCK,
    ...FEATURED_CAROUSEL_MOCK,
    ...Object.values(CATEGORY_BAND_MOCKS).flat(),
  ];

  const seen = new Set<string>();
  const results = allArticles.filter((art) => {
    if (seen.has(art.slug)) return false;
    const matches =
      !qLower ||
      art.title.toLowerCase().includes(qLower) ||
      art.category.toLowerCase().includes(qLower) ||
      art.author.toLowerCase().includes(qLower) ||
      (art.deck && art.deck.toLowerCase().includes(qLower));
    if (matches) seen.add(art.slug);
    return matches;
  });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 max-w-[1000px] w-full mx-auto px-4 sm:px-6 py-10">
        <div className="border-b-[3px] border-[#181716] pb-4 mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#737373]">
            Search Results
          </p>
          <h1 className="font-serif font-bold text-[26px] sm:text-[30px] text-[#181716] mt-1">
            {query ? `"${query}"` : "All Stories"}
          </h1>
          <p className="text-[13px] text-[#555555] mt-1">
            Showing {results.length} matching {results.length === 1 ? "article" : "articles"}
          </p>
        </div>

        {results.length === 0 ? (
          <div className="py-12 text-center border border-[#E6E6E6] bg-[#FAFAFA]">
            <p className="font-serif text-[18px] text-[#181716]">
              No articles matched &ldquo;{query}&rdquo;.
            </p>
            <Link
              href="/"
              className="inline-block mt-4 text-[13px] font-semibold text-[#007AC8] hover:underline"
            >
              Return to Homepage →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#E6E6E6]">
            {results.map((art) => (
              <article key={art.id} className="py-5 flex items-start gap-5">
                {art.image && (
                  <Link
                    href={`/news/${art.slug}`}
                    className="w-[140px] sm:w-[190px] aspect-[16/10] bg-gray-100 shrink-0 overflow-hidden block"
                  >
                    <img
                      src={art.image}
                      alt={art.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                )}
                <div className="flex-1 min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC0000]">
                    {art.category}
                  </span>
                  <Link href={`/news/${art.slug}`} className="group block mt-1">
                    <h2 className="font-serif font-bold text-[18px] sm:text-[20px] leading-snug text-[#181716] group-hover:underline">
                      {art.title}
                    </h2>
                  </Link>
                  {art.deck && (
                    <p className="font-serif text-[13.5px] text-[#4A4A4A] mt-1.5 line-clamp-2">
                      {art.deck}
                    </p>
                  )}
                  <p className="text-[12px] text-[#555555] mt-2">
                    By <span className="underline text-[#181716]">{art.author}</span>
                    {art.authorRole ? `, ${art.authorRole}` : ""}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
