import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { TAXONOMY } from "@/config/taxonomy";
import { siteConfig } from "@/config/siteConfig";

export const metadata: Metadata = {
  title: `Site Map | ${siteConfig.brandName}`,
  description: `Browse the complete directory and sitemap of ${siteConfig.brandName} categories, editorial sections, feeds, and portals.`,
};

export default function SitemapPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-12 md:py-16">
        <header className="border-b border-[#E5E5E5] pb-6 mb-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[#181716] tracking-tight">
            Site Map
          </h1>
          <p className="text-sm sm:text-base text-[#555555] mt-2">
            Explore every {siteConfig.brandName} section, subcategory, RSS feed, and portal page.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {/* Categories & Subcategories */}
          {TAXONOMY.map((cat) => (
            <div key={cat.id} className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#DC0000] border-b border-[#E5E5E5] pb-2">
                <Link href={`/category/${cat.slug}`} className="hover:underline">
                  {cat.name}
                </Link>
              </h2>
              <ul className="space-y-1.5 text-sm text-[#333333]">
                <li>
                  <Link href={`/category/${cat.slug}`} className="font-semibold hover:text-[#DC0000] hover:underline">
                    All {cat.name}
                  </Link>
                </li>
                {cat.subcategories.map((sub) => (
                  <li key={sub.slug}>
                    <Link
                      href={`/category/${sub.slug}`}
                      className="hover:text-[#DC0000] hover:underline block py-0.5"
                    >
                      {sub.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Company & Feeds */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#DC0000] border-b border-[#E5E5E5] pb-2">
              Editorial &amp; Information
            </h2>
            <ul className="space-y-1.5 text-sm text-[#333333]">
              <li><Link href="/leadership" className="hover:text-[#DC0000] hover:underline">Leadership / Team</Link></li>
              <li><Link href="/contact-us" className="hover:text-[#DC0000] hover:underline">Contact Us</Link></li>
              <li><Link href="/advertise" className="hover:text-[#DC0000] hover:underline">Advertise With Us</Link></li>
              <li><Link href="/newsletters" className="hover:text-[#DC0000] hover:underline">Newsletters</Link></li>
              <li><Link href="/subscribe" className="hover:text-[#DC0000] hover:underline">Subscribe</Link></li>
              <li><a href="/rss.xml" className="hover:text-[#DC0000] hover:underline">RSS Feed (XML)</a></li>
              <li><a href="/sitemap.xml" className="hover:text-[#DC0000] hover:underline">XML Sitemap</a></li>
            </ul>
          </div>

          {/* Account & Portals */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#DC0000] border-b border-[#E5E5E5] pb-2">
              Account &amp; Portals
            </h2>
            <ul className="space-y-1.5 text-sm text-[#333333]">
              <li><Link href="/login" className="hover:text-[#DC0000] hover:underline">Sign In / Register</Link></li>
              <li><Link href="/reader" className="hover:text-[#DC0000] hover:underline">Readers Dashboard</Link></li>
              <li><Link href="/writer" className="hover:text-[#DC0000] hover:underline">Writer Dashboard</Link></li>
              <li><Link href="/admin" className="hover:text-[#DC0000] hover:underline">Admin Dashboard</Link></li>
            </ul>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
