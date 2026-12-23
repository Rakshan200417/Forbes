import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/siteConfig";
import { FOOTER_BAR_CATEGORIES } from "@/config/taxonomy";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#F4F4F4] text-[#181716] mt-10 border-t border-[#E2E2E2]">
      <div className="max-w-[1280px] 2xl:max-w-[1380px] mx-auto px-4 sm:px-6 pt-9 pb-8">
        {/* Top Row: Brand Logo + Horizontal Category Links */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-4 border-b border-[#181716]">
          <Link href="/" aria-label={`${siteConfig.brandName} Home`} className="shrink-0 mr-2">
            <img
              src={siteConfig.logos.footerDark}
              alt={siteConfig.brandName}
              className="h-[28px] w-auto"
            />
          </Link>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {FOOTER_BAR_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="text-[13px] font-semibold text-[#181716] hover:underline"
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Main Directory Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 py-8">
          {/* Col 1: Conferences & Newsletters */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h3 className="text-[14px] font-bold text-[#181716] mb-2.5">
                Conferences
              </h3>
              <ul className="space-y-2 text-[12px] text-[#333333]">
                {siteConfig.footer.conferences.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[14px] font-bold text-[#181716] mb-2.5">
                Newsletters
              </h3>
              <ul className="space-y-2 text-[12px] text-[#333333]">
                {siteConfig.footer.newsletters.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Col 2: Products & Company Info */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h3 className="text-[14px] font-bold text-[#181716] mb-2.5">
                Products
              </h3>
              <ul className="space-y-2 text-[12px] text-[#333333]">
                {siteConfig.footer.products.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[14px] font-bold text-[#181716] mb-2.5">
                Company Info
              </h3>
              <ul className="space-y-2 text-[12px] text-[#333333]">
                {siteConfig.footer.companyInfo.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Col 3: Councils & Education */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <h3 className="text-[14px] font-bold text-[#181716] mb-2.5">
                {siteConfig.brandName} Councils
              </h3>
              <ul className="space-y-2 text-[12px] text-[#333333]">
                {siteConfig.footer.councils.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[14px] font-bold text-[#181716] mb-2.5">
                Education
              </h3>
              <Link
                href="/category/leadership"
                className="text-[12px] text-[#333333] hover:underline"
              >
                Executive Education &amp; Guides
              </Link>
            </div>
          </div>

          {/* Col 4: Magazine Showcase + International Editions */}
          <div className="lg:col-span-5">
            {/* 3 Magazine Cover Cards */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {[
                {
                  title: siteConfig.brandName,
                  sub: "SPECIAL ISSUE",
                  bg: "from-[#222222] to-[#0B0B0B]",
                },
                {
                  title: `${siteConfig.brandName} Asia`,
                  sub: "ASIA EDITION",
                  bg: "from-[#1A3326] to-[#0B1711]",
                },
                {
                  title: `${siteConfig.brandName}Life`,
                  sub: "LUXURY & CULTURE",
                  bg: "from-[#4A3B2A] to-[#1E1812]",
                },
              ].map((mag) => (
                <Link
                  key={mag.title}
                  href="/subscribe"
                  className={`aspect-[3/4] bg-gradient-to-b ${mag.bg} text-white p-2 sm:p-3 flex flex-col justify-between shadow-sm hover:opacity-95 transition-opacity overflow-hidden`}
                >
                  <span className="text-[7.5px] sm:text-[9px] tracking-[0.12em] uppercase text-white/75 leading-tight">
                    {mag.sub}
                  </span>
                  <span className="font-serif font-bold text-[13px] sm:text-[16px] lg:text-[18px] leading-tight break-words">
                    {mag.title}
                  </span>
                </Link>
              ))}
            </div>

            {/* Crimson Subscription Strip */}
            <div className="mt-3 pb-4 border-b border-[#DCDCDC] text-center text-[11.5px] text-[#B30000] font-medium">
              <Link href="/subscribe" className="hover:underline">
                {siteConfig.brandName} Magazine: 1-Year for $20
              </Link>
              <span className="mx-1.5 text-[#999999]">|</span>
              <Link href="/subscribe" className="hover:underline">
                Subscriber Services
              </Link>
              <span className="mx-1.5 text-[#999999]">|</span>
              <Link href="/subscribe" className="hover:underline">
                Gift Subscription
              </Link>
            </div>

            {/* International Editions 2-Column List */}
            <div className="grid grid-cols-2 gap-x-6 pt-4 text-[11.5px] text-[#333333]">
              <ul className="space-y-1.5">
                {siteConfig.footer.internationalEditionsLeft.map((ed) => (
                  <li key={ed}>
                    <Link href="/category/business" className="hover:underline">
                      {ed}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="space-y-1.5">
                {siteConfig.footer.internationalEditionsRight.map((ed) => (
                  <li key={ed}>
                    <Link href="/category/business" className="hover:underline">
                      {ed}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="pt-6 border-t border-[#DCDCDC] flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-[11px] text-[#555555]">
          <div className="flex flex-wrap items-center gap-3">
            <p>
              © {currentYear} {siteConfig.legalName}. All Rights Reserved.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/advertise"
                className="bg-[#DC0000] hover:bg-[#B30000] text-white text-[11px] font-semibold px-3 py-1.5 rounded-[3px] transition-colors"
              >
                Advertise With Us
              </Link>
              <Link
                href="/contact-us"
                className="bg-[#181716] hover:bg-[#333333] text-white text-[11px] font-semibold px-3 py-1.5 rounded-[3px] transition-colors"
              >
                Contact Us
              </Link>
              <Link
                href="/leadership"
                className="bg-white hover:bg-[#EAEAEA] text-[#181716] border border-[#CCCCCC] text-[11px] font-semibold px-3 py-1.5 rounded-[3px] transition-colors"
              >
                Leadership
              </Link>
              <a
                href="/rss.xml"
                className="bg-white hover:bg-[#EAEAEA] text-[#181716] border border-[#CCCCCC] text-[11px] font-semibold px-3 py-1.5 rounded-[3px] transition-colors"
              >
                RSS Feed
              </a>
              <Link
                href="/sitemap"
                className="bg-white hover:bg-[#EAEAEA] text-[#181716] border border-[#CCCCCC] text-[11px] font-semibold px-3 py-1.5 rounded-[3px] transition-colors"
              >
                Sitemap
              </Link>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {siteConfig.footer.legalLinks.map((link, idx) => (
              <React.Fragment key={link.label}>
                {idx > 0 && <span className="text-[#CCCCCC]">|</span>}
                <Link href={link.href} className="hover:underline">
                  {link.label}
                </Link>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
