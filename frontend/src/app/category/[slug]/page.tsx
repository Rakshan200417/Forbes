export const dynamic = "force-dynamic";

import React from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import CompactFooter from "@/components/common/CompactFooter";
import {
  CategorySubNavBar,
  CategoryFeedClient,
} from "@/components/category/CategoryFeedClient";
import { TAXONOMY } from "@/config/taxonomy";
import { siteConfig } from "@/config/siteConfig";
import {
  fetchLiveCategory,
  getAllMockArticles,
  slugifyName,
} from "@/lib/articleApi";

function resolveTaxonomyNode(slug: string) {
  const s = slug.toLowerCase().trim();
  // 1. Check main category
  for (const cat of TAXONOMY) {
    if (cat.slug.toLowerCase() === s) {
      return {
        isSubcategory: false,
        mainCategory: cat,
        displayName: cat.name,
        activeSlug: cat.slug,
      };
    }
  }
  // 2. Check subcategory
  for (const cat of TAXONOMY) {
    for (const sub of cat.subcategories) {
      if (sub.slug.toLowerCase() === s) {
        return {
          isSubcategory: true,
          mainCategory: cat,
          displayName: sub.name,
          activeSlug: sub.slug,
        };
      }
    }
  }
  // 3. Fallback
  const pretty = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return {
    isSubcategory: false,
    mainCategory: {
      id: s,
      slug: s,
      name: pretty,
      subcategories: [],
    },
    displayName: pretty,
    activeSlug: s,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: { slug: string };
}) {
  const node = resolveTaxonomyNode(params.slug);
  const { mainCategory, displayName, isSubcategory, activeSlug } = node;

  // Fetch live published articles from MySQL (includes subcategories when on Main Category)
  const dbArticles = await fetchLiveCategory(displayName, 24, false, false);

  // Merge gracefully with mock stories when DB has fewer items so layout always looks rich
  const mockPool = getAllMockArticles().filter((a) => a.image);
  const sameCatMocks = mockPool.filter(
    (a) =>
      a.category.toLowerCase() === displayName.toLowerCase() ||
      a.category.toLowerCase() === mainCategory.name.toLowerCase()
  );
  const combinedRaw = [
    ...dbArticles,
    ...sameCatMocks,
    ...mockPool,
  ];
  const seen = new Set<string>();
  const allArticles = combinedRaw.filter((item) => {
    if (seen.has(item.slug)) return false;
    seen.add(item.slug);
    return true;
  });

  const leadArticle = allArticles[0];
  const rightSideArticles = allArticles.slice(1, 3);
  const compactGrid = allArticles.slice(3, 6);
  const threeColRow = allArticles.slice(6, 9);
  const feedArticles = allArticles.slice(9);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      {/* Breadcrumb */}
      <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 pt-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373] flex items-center gap-2">
        <Link href="/" className="hover:text-[#181716]">
          {siteConfig.brandName.toUpperCase()}
        </Link>
        <span>&gt;</span>
        <Link
          href={`/category/${mainCategory.slug}`}
          className={!isSubcategory ? "text-[#181716]" : "hover:text-[#181716]"}
        >
          {mainCategory.name.toUpperCase()}
        </Link>
        {isSubcategory && (
          <>
            <span>&gt;</span>
            <span className="text-[#181716]">{displayName.toUpperCase()}</span>
          </>
        )}
      </div>

      {/* Main Category Title + Horizontal Subcategories Bar (Sticky) */}
      <CategorySubNavBar
        mainCategoryName={mainCategory.name}
        mainCategorySlug={mainCategory.slug}
        subcategories={mainCategory.subcategories}
        activeSlug={activeSlug}
      />

      <main className="flex-1 pt-7">
        {/* Top Lead Asymmetric Grid (2/3 Lead + Compact Cards | 1/3 2 Stacked Cards) */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-8 lg:gap-0 pb-8 border-b border-[#EAEAEA]">
            {/* LEFT 2/3 */}
            <div className="lg:pr-7 lg:border-r lg:border-[#EAEAEA]">
              {leadArticle && (
                <article className="pb-6 border-b border-[#EAEAEA]">
                  <Link href={`/news/${leadArticle.slug}`} className="group block">
                    {leadArticle.image && (
                      <div className="w-full aspect-[16/10] bg-gray-100 overflow-hidden">
                        <img
                          src={leadArticle.image}
                          alt={leadArticle.title}
                          className="w-full h-full object-cover group-hover:scale-[1.015] transition-transform duration-500"
                        />
                      </div>
                    )}
                    <div className="text-center mt-5 px-2">
                      <h2 className="font-serif font-normal text-[26px] sm:text-[34px] leading-[1.2] text-[#181716] group-hover:underline">
                        {leadArticle.title}
                      </h2>
                      <p className="text-[12.5px] text-[#555555] mt-2.5">
                        By{" "}
                        <span className="font-bold text-[#181716] underline">
                          {leadArticle.author}
                        </span>
                        {leadArticle.authorRole ? `, ${leadArticle.authorRole}` : ""}
                      </p>
                    </div>
                  </Link>
                </article>
              )}

              {/* Compact 2-Column Horizontal Cards Below Lead */}
              {compactGrid.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6">
                  {compactGrid.map((item) => (
                    <Link
                      key={item.id}
                      href={`/news/${item.slug}`}
                      className="group flex items-start gap-3.5"
                    >
                      {item.image && (
                        <div className="w-[78px] h-[78px] shrink-0 bg-gray-100 overflow-hidden">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="text-[14px] font-bold leading-[1.35] text-[#181716] group-hover:underline line-clamp-3">
                          {item.title}
                        </h3>
                        <p className="text-[11.5px] text-[#555555] mt-1.5">
                          By{" "}
                          <span className="underline text-[#181716]">
                            {item.author}
                          </span>
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT 1/3: 2 Stacked Medium Cards */}
            <div className="lg:pl-7 space-y-7">
              {rightSideArticles.map((item) => (
                <article key={item.id}>
                  <Link href={`/news/${item.slug}`} className="group block">
                    {item.image && (
                      <div className="w-full aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                    )}
                    <h3 className="text-[17px] font-bold leading-[1.32] text-[#181716] group-hover:underline">
                      {item.title}
                    </h3>
                    <p className="text-[12px] text-[#555555] mt-2">
                      By{" "}
                      <span className="underline text-[#181716]">
                        {item.author}
                      </span>
                      {item.authorRole ? `, ${item.authorRole}` : ""}
                    </p>
                  </Link>
                </article>
              ))}
            </div>
          </div>

          {/* 3-Column Secondary Story Row */}
          {threeColRow.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8 border-b border-[#EAEAEA]">
              {threeColRow.map((item) => (
                <article key={item.id}>
                  <Link href={`/news/${item.slug}`} className="group block">
                    {item.image && (
                      <div className="w-full aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                    )}
                    <h3 className="text-[16.5px] font-bold leading-[1.32] text-[#181716] group-hover:underline">
                      {item.title}
                    </h3>
                    <p className="text-[12px] text-[#555555] mt-2">
                      By{" "}
                      <Link
                        href={`/author/${slugifyName(item.author)}`}
                        className="underline text-[#181716]"
                      >
                        {item.author}
                      </Link>
                      {item.authorRole ? `, ${item.authorRole}` : ""}
                    </p>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* More From Category / Subcategory Vertical Feed */}
        <CategoryFeedClient
          heading={`More From ${displayName}`}
          articles={feedArticles.length > 0 ? feedArticles : allArticles.slice(0, 8)}
        />
      </main>

      <CompactFooter />
    </div>
  );
}
