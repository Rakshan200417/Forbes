import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeArticle } from "@/data/mockHomeData";
import { CategoryBandLayout } from "@/config/homepageConfig";

interface CategoryBandProps {
  category: string;
  slug: string;
  layout: CategoryBandLayout;
  count: number;
  articles: HomeArticle[];
}

export default function CategoryBand({
  category,
  slug,
  layout,
  count,
  articles,
}: CategoryBandProps) {
  // Slice articles according to configured count
  const bounded = articles.slice(0, count);
  const leadArticle = bounded[0] || null;
  const sideArticles = [bounded[1] || null, bounded[2] || null];
  const bottomSlotCount = Math.max(0, count - 3);
  const bottomSlots = Array.from(
    { length: bottomSlotCount },
    (_, i) => bounded[3 + i] || null
  );

  const LeadColumn = (
    <div
      className={
        layout === "lead-left"
          ? "lg:pr-7 lg:border-r lg:border-[#E6E6E6]"
          : "lg:pl-7"
      }
    >
      {/* Large Lead Feature Card */}
      {leadArticle ? (
        <article className="pb-6 border-b border-[#E6E6E6]">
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
            <div className="text-center mt-4 px-2">
              <h3 className="font-serif font-bold text-[22px] sm:text-[26px] leading-[1.24] text-[#181716] group-hover:underline">
                {leadArticle.title}
              </h3>
              <p className="text-[12px] text-[#555555] mt-2">
                By{" "}
                <span className="underline text-[#181716] font-medium">
                  {leadArticle.author}
                </span>
                {leadArticle.authorRole ? `, ${leadArticle.authorRole}` : ""}
              </p>
            </div>
          </Link>
        </article>
      ) : (
        <div className="pb-6 border-b border-[#E6E6E6]">
          <div className="w-full aspect-[16/10] bg-[#F4F4F4] border border-dashed border-[#D6D6D6] flex items-center justify-center">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#999999]">
              {category} Lead Slot
            </span>
          </div>
        </div>
      )}

      {/* Compact 2-Column Horizontal Cards Below Lead */}
      {bottomSlots.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 sm:gap-y-6 pt-5 sm:pt-6 divide-y divide-[#EFEFEF] sm:divide-y-0">
          {bottomSlots.map((item, idx) =>
            item ? (
              <article
                key={item.id}
                className={`${idx > 0 ? "pt-5 sm:pt-0" : ""} ${
                  idx % 2 === 1 ? "sm:border-l sm:border-[#E6E6E6] sm:pl-6" : ""
                }`}
              >
                <Link
                  href={`/news/${item.slug}`}
                  className="group flex items-start gap-3.5"
                >
                  {item.image && (
                    <div className="w-[82px] h-[82px] shrink-0 bg-gray-100 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif font-bold text-[14px] leading-[1.35] text-[#181716] group-hover:underline line-clamp-3">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-[#555555] mt-1.5">
                      By{" "}
                      <span className="underline text-[#181716]">
                        {item.author}
                      </span>
                      {item.authorRole ? `, ${item.authorRole}` : ""}
                    </p>
                  </div>
                </Link>
              </article>
            ) : (
              <div
                key={`empty-bottom-${slug}-${idx}`}
                className={`flex items-start gap-3.5 ${
                  idx % 2 === 1 ? "sm:border-l sm:border-[#E6E6E6] sm:pl-6" : ""
                }`}
              >
                <div className="w-[82px] h-[82px] shrink-0 bg-[#F4F4F4] border border-dashed border-[#D6D6D6]" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-3.5 w-11/12 bg-[#EFEFEF]" />
                  <div className="h-3.5 w-3/4 bg-[#EFEFEF]" />
                  <div className="h-2.5 w-1/2 bg-[#F4F4F4]" />
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );

  const SideColumn = (
    <div
      className={
        layout === "lead-right"
          ? "pt-6 border-t border-[#E6E6E6] lg:pt-0 lg:border-t-0 lg:pr-7 lg:border-r lg:border-[#E6E6E6] space-y-7"
          : "pt-6 border-t border-[#E6E6E6] lg:pt-0 lg:border-t-0 lg:pl-7 space-y-7"
      }
    >
      {sideArticles.map((item, idx) =>
        item ? (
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
              <h3 className="font-serif font-bold text-[17px] leading-[1.32] text-[#181716] group-hover:underline">
                {item.title}
              </h3>
              <p className="text-[11.5px] text-[#555555] mt-2">
                By{" "}
                <span className="underline text-[#181716]">{item.author}</span>
                {item.authorRole ? `, ${item.authorRole}` : ""}
              </p>
            </Link>
          </article>
        ) : (
          <div key={`empty-side-${slug}-${idx}`}>
            <div className="w-full aspect-[16/10] bg-[#F4F4F4] border border-dashed border-[#D6D6D6] mb-3" />
            <div className="h-4 w-5/6 bg-[#EFEFEF] mb-2" />
            <div className="h-3 w-1/2 bg-[#F4F4F4]" />
          </div>
        )
      )}
    </div>
  );

  return (
    <section className="w-full bg-white py-7">
      <div className="max-w-[1280px] 2xl:max-w-[1380px] mx-auto px-4 sm:px-6">
        {/* Thick Top Rule + Category Heading Link + Thin Bottom Rule */}
        <div className="border-t-[3px] border-[#181716] pt-4 pb-3 border-b border-[#DCDCDC] mb-6">
          <Link
            href={`/category/${slug}`}
            className="inline-flex items-center gap-2 group"
          >
            <h2 className="text-[20px] sm:text-[22px] font-bold tracking-[-0.01em] text-[#181716] group-hover:underline">
              {category}
            </h2>
            <ArrowRight className="w-4 h-4 text-[#181716] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Alternating 2/3 + 1/3 Editorial Grid */}
        {layout === "lead-left" ? (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-8 lg:gap-0">
            {LeadColumn}
            {SideColumn}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-8 lg:gap-0">
            <div className="order-2 lg:order-1">{SideColumn}</div>
            <div className="order-1 lg:order-2">{LeadColumn}</div>
          </div>
        )}
      </div>
    </section>
  );
}
