"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import Header from "@/components/common/Header";
import { siteConfig } from "@/config/siteConfig";

const MEMBER_BENEFITS = [
  {
    title: `${siteConfig.brandName} Magazine`,
    desc: "Delivered to your door throughout the year. Explore stories that drive change from the world's leading voice for business news and financial information.",
  },
  {
    title: "Unlimited Digital Access",
    desc: "Gain actionable information, unparalleled insight and boundless inspiration through diverse, in-depth, unique journalism.",
  },
  {
    title: "Member Events & Video",
    desc: `Join ${siteConfig.brandName} experts for exclusive live, virtual events with audience Q&A covering leadership, wealth building, and more. Plus, immerse yourself in an extensive video library of world-class events.`,
  },
  {
    title: `${siteConfig.brandName} App`,
    desc: "Take your insights on the go. Enjoy an elevated reading environment with smarter search, seamless navigation, and unlimited article saving to curate the content that matters most to you.",
  },
  {
    title: `${siteConfig.brandName} Insider`,
    desc: `An exclusive newsletter for ${siteConfig.brandName} Members, taking you inside the newsroom and behind our biggest stories.`,
  },
  {
    title: "Enhanced Browsing & Extras",
    desc: "Enjoy a premium reading experience with fewer ads, plus special discounts, early access to select product launches, and more.",
  },
];

const MORE_OPTIONS = [
  {
    id: "bundle",
    title: `${siteConfig.brandName} Magazine + Membership Bundle`,
    details:
      "Includes unlimited digital access across web and mobile plus 6 print issues of the magazine delivered directly to your door every year.",
  },
  {
    id: "digital",
    title: "Digital-Only Annual Membership",
    details:
      "Full unlimited digital access to all articles, investigative reports, signature lists, and member-only newsletters.",
  },
  {
    id: "gift",
    title: "Gift Subscriptions & Corporate Teams",
    details:
      "Share trusted business journalism with colleagues, clients, or enterprise teams with flexible group billing.",
  },
];

const FAQS = [
  {
    id: "what-is",
    q: `What is a ${siteConfig.brandName} digital membership?`,
    a: `A ${siteConfig.brandName} digital membership unlocks unlimited access to all articles, special reports, signature rankings, member-only newsletters, and an enhanced browsing experience with fewer ads.`,
  },
  {
    id: "cancel",
    q: "What is the cancellation policy?",
    a: "Memberships renew automatically at the end of each billing cycle. You can manage or cancel your subscription at any time from your account settings prior to your renewal date.",
  },
];

export default function SubscribePage() {
  const [openOption, setOpenOption] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      {/* Dark Hero Section with Overlapping Pricing Cards */}
      <section className="w-full relative">
        {/* Dark Background Band */}
        <div className="bg-[#232323] text-white pt-10 pb-36 sm:pt-14 sm:pb-44 px-4 text-center">
          <div className="max-w-[760px] mx-auto">
            <h1 className="font-serif font-normal text-[30px] sm:text-[46px] leading-[1.15]">
              {siteConfig.tagline}
            </h1>
            <p className="text-[14.5px] sm:text-[17px] leading-[1.6] text-white/85 mt-3.5 sm:mt-4 max-w-[600px] mx-auto">
              Unlock unlimited digital access to the stories you care about, plus receive our award-winning magazine delivered directly to you—all year long.
            </p>
          </div>
        </div>

        {/* Overlapping 2-Column Pricing Cards */}
        <div className="max-w-[820px] mx-auto px-4 -mt-24 sm:-mt-32 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Plan 1: ANNUAL (Most Popular) */}
            <div className="relative bg-white border border-[#E5E5E5] shadow-[0_6px_24px_rgba(0,0,0,0.08)] rounded-[4px] p-7 text-center flex flex-col justify-between">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#DC0000] text-white text-[10.5px] font-bold uppercase tracking-[0.08em] px-3.5 py-1 rounded-[2px] whitespace-nowrap">
                MOST POPULAR
              </span>

              <div>
                <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#181716] pb-4 border-b border-[#EFEFEF]">
                  ANNUAL
                </p>

                <div className="py-6">
                  <div className="flex items-start justify-center">
                    <span className="text-[16px] font-bold text-[#181716] mt-1.5 mr-0.5">
                      $
                    </span>
                    <span className="text-[44px] font-bold leading-none text-[#181716]">
                      119
                    </span>
                  </div>
                  <p className="text-[13px] text-[#555555] mt-2">
                    For Your First Year
                  </p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setSelectedPlan("Annual ($119 / First Year)")}
                  className="w-full h-[46px] bg-[#DC0000] hover:bg-[#B30000] text-white text-[14px] font-semibold rounded-[4px] transition-colors"
                >
                  Subscribe
                </button>
                <p className="text-[12px] text-[#6F6F6F] mt-3">
                  Renews at $135.99 annually
                </p>
              </div>
            </div>

            {/* Plan 2: TWO YEAR */}
            <div className="bg-white border border-[#E5E5E5] shadow-[0_6px_24px_rgba(0,0,0,0.08)] rounded-[4px] p-7 text-center flex flex-col justify-between">
              <div>
                <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#181716] pb-4 border-b border-[#EFEFEF]">
                  TWO YEAR
                </p>

                <div className="py-6">
                  <div className="flex items-start justify-center">
                    <span className="text-[16px] font-bold text-[#181716] mt-1.5 mr-0.5">
                      $
                    </span>
                    <span className="text-[44px] font-bold leading-none text-[#181716]">
                      215
                    </span>
                  </div>
                  <p className="text-[13px] text-[#555555] mt-2">
                    For Your First 2 Years
                  </p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setSelectedPlan("Two Year ($215 / First 2 Years)")}
                  className="w-full h-[46px] bg-[#333333] hover:bg-[#181716] text-white text-[14px] font-semibold rounded-[4px] transition-colors"
                >
                  Subscribe
                </button>
                <p className="text-[12px] text-[#6F6F6F] mt-3">
                  Renews at $246.99 biennially
                </p>
              </div>
            </div>
          </div>

          {selectedPlan && (
            <div className="mt-5 p-4 bg-[#F0F8FF] border border-[#007AC8]/30 rounded-[4px] text-center text-[13.5px] text-[#005F9E]">
              Selected plan: <strong>{selectedPlan}</strong>.{" "}
              <Link href="/login" className="underline font-semibold ml-1">
                Sign in to continue to checkout →
              </Link>
            </div>
          )}

          <p className="text-[12.5px] text-center text-[#555555] mt-6">
            Memberships renew automatically. Taxes added at checkout. You can cancel your membership at any time.
          </p>
        </div>
      </section>

      {/* Member Benefits 2-Column List */}
      <section className="max-w-[820px] mx-auto px-4 py-16">
        <h2 className="font-serif font-normal text-[34px] sm:text-[40px] text-center text-[#181716] mb-12">
          Member Benefits
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
          {MEMBER_BENEFITS.map((b) => (
            <div key={b.title}>
              <h3 className="text-[16px] font-bold text-[#181716] flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#181716] shrink-0" />
                <span>{b.title}</span>
              </h3>
              <p className="font-serif text-[14px] leading-[1.7] text-[#333333] mt-2 pl-3.5">
                {b.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-[1100px] w-full mx-auto px-4">
        <div className="border-t border-[#E5E5E5]" />
      </div>

      {/* Alternating Editorial Showcase Sections */}
      <section className="max-w-[1060px] mx-auto px-4 py-16 space-y-20">
        {/* Block 1: Magazine */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#DC0000] mb-2">
              {siteConfig.brandName.toUpperCase()} MAGAZINE
            </p>
            <h3 className="font-serif font-normal text-[32px] sm:text-[36px] leading-[1.15] text-[#181716]">
              Stay One Step Ahead
            </h3>
            <p className="font-serif text-[14.5px] leading-[1.75] text-[#333333] mt-4">
              Explore each issue and delve deeper into stories that drive change from the world&apos;s leading voice for reliable business news and features. Secure a strategic advantage with exclusive insights and coverage of the most influential leaders, innovators and entrepreneurs.
            </p>
          </div>
          <div className="aspect-[16/11] bg-[#181716] overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=900&q=80"
              alt="Magazine issues"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Block 2: Digital Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="order-2 md:order-1 aspect-[16/11] bg-[#181716] overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80"
              alt="Digital content"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="order-1 md:order-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#DC0000] mb-2">
              DIGITAL CONTENT
            </p>
            <h3 className="font-serif font-normal text-[32px] sm:text-[36px] leading-[1.15] text-[#181716]">
              Empower Your Decisions
            </h3>
            <p className="font-serif text-[14.5px] leading-[1.75] text-[#333333] mt-4">
              Elevate your journey with daily access to thoughtful analysis, up-to-date insights, and advanced strategies that empower you to challenge your perspectives, fuel your ambition and make an impact in a transforming world.
            </p>
          </div>
        </div>

        {/* Block 3: Member Exclusives */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#DC0000] mb-2">
              MEMBER EXCLUSIVES
            </p>
            <h3 className="font-serif font-normal text-[32px] sm:text-[36px] leading-[1.15] text-[#181716]">
              Learn &amp; Connect With The Best
            </h3>
            <p className="font-serif text-[14.5px] leading-[1.75] text-[#333333] mt-4">
              Watch premier highlights from world-renowned summits at your own pace. Plus, unlock practical advice and insider tips from leading trailblazers and thought leaders through member-only events covering leadership, wealth building, taxes and more.
            </p>
          </div>
          <div className="aspect-[16/11] bg-[#F4F4F4] border border-[#E5E5E5] p-6 flex flex-col justify-center gap-3.5">
            {[
              { tag: "SUMMIT", title: "2026 Iconoclast Summit: Premium Highlights" },
              { tag: "30/50", title: "2026 Global Leadership Summit: Keynotes" },
              { tag: "HEALTH", title: "Healthcare Innovation Summit: Exclusive Panel" },
            ].map((ev) => (
              <div
                key={ev.title}
                className="bg-white border border-[#E5E5E5] p-3.5 flex items-center gap-4 shadow-2xs"
              >
                <div className="w-20 h-12 bg-[#181716] text-white text-[10px] font-bold tracking-wider flex items-center justify-center shrink-0">
                  {ev.tag}
                </div>
                <div>
                  <p className="text-[13px] font-bold text-[#181716] leading-snug">
                    {ev.title}
                  </p>
                  <p className="text-[11px] text-[#737373] mt-0.5">
                    By {siteConfig.brandName} Membership
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Block 4: App */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="order-2 md:order-1 aspect-[16/11] bg-[#181716] overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=80"
              alt="Mobile reading experience"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="order-1 md:order-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#DC0000] mb-2">
              {siteConfig.brandName.toUpperCase()} APP
            </p>
            <h3 className="font-serif font-normal text-[32px] sm:text-[36px] leading-[1.15] text-[#181716]">
              Take Your Insights On The Go
            </h3>
            <p className="font-serif text-[14.5px] leading-[1.75] text-[#333333] mt-4">
              Experience {siteConfig.brandName} wherever your day takes you with unlimited access on mobile. Enjoy an elevated reading environment with smarter search, seamless navigation, and unlimited article saving across web and mobile.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-[1100px] w-full mx-auto px-4">
        <div className="border-t border-[#E5E5E5]" />
      </div>

      {/* More Membership Options Accordion */}
      <section className="max-w-[640px] w-full mx-auto px-4 py-14">
        <h2 className="font-serif font-normal text-[34px] text-center text-[#181716] mb-8">
          More Membership Options
        </h2>

        <div className="space-y-3">
          {MORE_OPTIONS.map((opt) => {
            const isOpen = openOption === opt.id;
            return (
              <div
                key={opt.id}
                className="bg-white border border-[#E5E5E5] rounded-[4px] shadow-[0_2px_10px_rgba(0,0,0,0.04)]"
              >
                <button
                  type="button"
                  onClick={() => setOpenOption(isOpen ? null : opt.id)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left"
                >
                  <span className="text-[16px] font-bold text-[#181716]">
                    {opt.title}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#333333] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-[14px] leading-relaxed text-[#4A4A4A] border-t border-[#F0F0F0] pt-3">
                    {opt.details}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="max-w-[1100px] w-full mx-auto px-4">
        <div className="border-t border-[#E5E5E5]" />
      </div>

      {/* FAQ: How can we help? */}
      <section className="max-w-[640px] w-full mx-auto px-4 py-14">
        <h2 className="font-serif font-normal text-[34px] text-center text-[#181716] mb-8">
          How can we help?
        </h2>

        <div className="divide-y divide-[#E5E5E5] border-b border-[#E5E5E5]">
          {FAQS.map((faq) => {
            const isOpen = openFaq === faq.id;
            return (
              <div key={faq.id} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                  className="w-full flex items-center justify-between text-left gap-4"
                >
                  <span className="text-[14.5px] font-bold text-[#181716]">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#333333] shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-[13.5px] leading-relaxed text-[#4A4A4A] mt-3">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-[14px] font-semibold text-[#181716] mt-7 leading-relaxed">
          Can&apos;t find what you&apos;re looking for? Contact{" "}
          <a
            href="mailto:support@forbes.com"
            className="underline hover:text-[#007AC8]"
          >
            support@forbes.com
          </a>{" "}
          for additional information.
        </p>
      </section>

      {/* Compact Membership Footer (exact match to Screenshot 120408) */}
      <footer className="w-full bg-[#F4F4F4] border-t border-[#E2E2E2] py-8 px-4 text-center">
        <div className="max-w-[1100px] mx-auto">
          <Link href="/" className="inline-block">
            <img
              src={siteConfig.logos.footerDark}
              alt={siteConfig.brandName}
              className="h-[26px] w-auto mx-auto"
            />
          </Link>
          <p className="text-[11px] text-[#666666] mt-2">
            © {new Date().getFullYear()} {siteConfig.legalName}. All Rights Reserved.
          </p>
          <div className="mt-5 pt-4 border-t border-[#E0E0E0] flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11.5px] text-[#333333]">
            {[
              { label: "AdChoices", href: "/privacy" },
              { label: "Privacy Statement", href: "/privacy" },
              { label: "Your Privacy Choices", href: "/privacy" },
              { label: "Cookie Preferences", href: "/cookies" },
              { label: "Digital Terms of Sale", href: "/terms" },
              { label: "Terms of Service", href: "/terms" },
              { label: "Contact Us", href: "/contact-us" },
              { label: "Send Us Feedback", href: "/contact-us" },
              { label: "Advertise", href: "/advertise" },
            ].map((item) => (
              <Link key={item.label} href={item.href} className="hover:underline">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
