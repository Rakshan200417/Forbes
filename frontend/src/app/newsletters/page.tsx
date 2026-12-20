"use client";

import React, { useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Plus, Check, X } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

interface NewsletterItem {
  id: string;
  name: string;
  schedule: string;
  description: string;
  hasPreview?: boolean;
  category: string;
}

interface NewsletterGroup {
  title: string;
  items: NewsletterItem[];
}

const NEWSLETTER_GROUPS: NewsletterGroup[] = [
  {
    title: "Featured Newsletters",
    items: [
      {
        id: "forbes-daily",
        name: `${siteConfig.brandName} Daily`,
        schedule: "SENT WEEKDAYS",
        description:
          "Get our best stories, exclusive reporting and essential analysis of the day's news in your inbox.",
        hasPreview: true,
        category: "Business",
      },
      {
        id: "forbes-weekly",
        name: `${siteConfig.brandName} Weekly`,
        schedule: "SENT SATURDAYS",
        description:
          `A weekly version of the ${siteConfig.brandName} Daily newsletter, this is a quick roundup of the week's most important stories.`,
        category: "Business",
      },
      {
        id: "the-billie",
        name: "The Billie",
        schedule: "SENT MONDAYS",
        description: "How the world's most successful people made it.",
        category: "Billionaires",
      },
    ],
  },
  {
    title: "C-Suite And Leadership Newsletters",
    items: [
      {
        id: "ceo",
        name: "CEO",
        schedule: "SENT MONDAYS",
        description:
          "Curated for today's and tomorrow's leaders and decision makers, our expert rundown of smart business insights and the latest must-know headlines.",
        hasPreview: true,
        category: "Leadership",
      },
      {
        id: "cio",
        name: "CIO",
        schedule: "SENT THURSDAYS",
        description:
          "Essential trends and news in the critical area of enterprise tech and digital transformation, from AI and cybersecurity to startups and innovation.",
        hasPreview: true,
        category: "Innovation",
      },
      {
        id: "cmo",
        name: "CMO",
        schedule: "SENT WEDNESDAYS",
        description:
          "Top insights on marketing, brand strategy and messaging to help communicators separate signal from noise.",
        hasPreview: true,
        category: "Leadership",
      },
      {
        id: "cfo",
        name: "CFO",
        schedule: "SENT TUESDAYS",
        description:
          "Stay ahead of the curve with the most important corporate finance headlines and the latest on how local, national and global economies will impact business.",
        hasPreview: true,
        category: "Money",
      },
      {
        id: "women",
        name: `${siteConfig.brandName}Women`,
        schedule: "SENT THURSDAYS",
        description:
          "News and analysis about female entrepreneurs, leaders and investors.",
        hasPreview: true,
        category: "Leadership",
      },
      {
        id: "careers",
        name: "Careers",
        schedule: "SENT TUESDAYS",
        description:
          `Advance your career with advice from ${siteConfig.brandName} staff and experts.`,
        hasPreview: true,
        category: "Leadership",
      },
      {
        id: "under-30",
        name: "Under 30",
        schedule: "SENT FRIDAYS",
        description:
          "From finance to food, fashion to philanthropy, get the latest news on young risk-takers shaking up industries.",
        hasPreview: true,
        category: "Lists",
      },
    ],
  },
  {
    title: "Finance And Investing Newsletters",
    items: [
      {
        id: "cryptocodex",
        name: "CryptoCodex",
        schedule: "SENT WEEKDAYS",
        description:
          "A daily newsletter for traders, investors and the crypto-curious that will keep you ahead of the market.",
        category: "Digital Assets",
      },
    ],
  },
  {
    title: "Tech And Science Newsletters",
    items: [
      {
        id: "the-prompt",
        name: "The Prompt",
        schedule: "SENT TUESDAYS",
        description:
          "All things AI: The biggest news, buzziest companies and boldest breakthroughs.",
        hasPreview: true,
        category: "Innovation",
      },
      {
        id: "the-prototype",
        name: "The Prototype",
        schedule: "SENT FRIDAYS",
        description:
          "Tomorrow's emerging tech and science news today, from senior editors.",
        hasPreview: true,
        category: "Innovation",
      },
      {
        id: "the-wiretap",
        name: "The Wiretap",
        schedule: "SENT TUESDAYS",
        description:
          "Essential briefings on cybersecurity, internet privacy and surveillance news, along with investigative features that you need to know about today.",
        hasPreview: true,
        category: "Innovation",
      },
      {
        id: "innovation-rx",
        name: "InnovationRx",
        schedule: "SENT WEDNESDAYS",
        description:
          "From cutting-edge science to biotech and business, stay up to date on the most important health news.",
        hasPreview: true,
        category: "Health",
      },
    ],
  },
  {
    title: "Courses",
    items: [
      {
        id: "ai-life-hacks",
        name: "AI Life Hacks",
        schedule: "SENT INSTANTLY, ONE-WEEK SERIES",
        description:
          "Falling behind on life's busywork? Supercharge your productivity by unleashing the power of AI tools.",
        category: "Innovation",
      },
      {
        id: "personal-finance-101",
        name: "Personal Finance 101",
        schedule: "SENT INSTANTLY, ONE-WEEK SERIES",
        description:
          "Take control of your finances with tips for beginners on budgeting, investing, saving for retirement and more.",
        category: "Money",
      },
      {
        id: "invest-like-a-pro",
        name: "Invest Like A Pro",
        schedule: "SENT INSTANTLY, TEN-DAY SERIES",
        description:
          "Jump start your path to financial success and learn to grow your money like a pro in 10 days.",
        category: "Money",
      },
      {
        id: "digital-assets-101",
        name: "Introduction to Digital Wallets",
        schedule: "SENT INSTANTLY, FIVE-DAY SERIES",
        description:
          "Dive into the power of blockchain technology and learn how you can join the decentralized world of web3.",
        category: "Digital Assets",
      },
    ],
  },
];

export default function NewslettersPage() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewItem, setPreviewItem] = useState<NewsletterItem | null>(null);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const toggleSelect = (id: string) => {
    setSubmitted(false);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || selectedIds.length === 0) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <main className="flex-1 max-w-[1180px] w-full mx-auto px-4 sm:px-6 pt-12 pb-24">
        {/* Page Heading */}
        <div className="pb-8 border-b border-[#DCDCDC]">
          <h1 className="font-serif font-normal text-[38px] sm:text-[48px] leading-[1.1] text-[#181716]">
            {siteConfig.brandName} Newsletters
          </h1>
          <p className="text-[16px] leading-[1.6] text-[#333333] max-w-[660px] mt-4">
            <em className="font-serif">{siteConfig.brandName}&apos;</em> newsletters send straight to your inbox packed with insights on the most important news and business headlines, C-suite leadership, finance and investing, AI and emerging tech, and more.
          </p>
        </div>

        {/* Grouped 4-Column Newsletter Cards */}
        <div className="space-y-12 pt-8">
          {NEWSLETTER_GROUPS.map((group) => (
            <section key={group.title}>
              <h2 className="text-[20px] font-bold text-[#181716] mb-5">
                {group.title}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {group.items.map((item) => {
                  const isSelected = selectedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`border ${
                        isSelected
                          ? "border-[#007AC8] bg-[#F7FBFF]"
                          : "border-[#E5E5E5] bg-white"
                      } p-5 flex flex-col justify-between min-h-[250px] transition-colors`}
                    >
                      <div>
                        <h3 className="text-[20px] font-bold text-[#181716] leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#737373] mt-1">
                          {item.schedule}
                        </p>
                        <p className="text-[13.5px] leading-[1.55] text-[#333333] mt-3">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => toggleSelect(item.id)}
                          aria-label={
                            isSelected
                              ? `Remove ${item.name}`
                              : `Select ${item.name}`
                          }
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-white transition-colors ${
                            isSelected
                              ? "bg-emerald-600 hover:bg-emerald-700"
                              : "bg-[#007AC8] hover:bg-[#005F9E]"
                          }`}
                        >
                          {isSelected ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Plus className="w-5 h-5" />
                          )}
                        </button>

                        {item.hasPreview && (
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="text-[13px] font-medium text-[#333333] hover:text-[#181716] hover:underline"
                          >
                            Preview
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </main>

      {/* Sticky Bottom Subscription Bar when 1+ newsletters are selected */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-[#181716] text-white border-t border-white/15 shadow-2xl">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-[13.5px]">
              <span className="font-bold text-white">
                {selectedIds.length}{" "}
                {selectedIds.length === 1 ? "newsletter" : "newsletters"} selected
              </span>
              {submitted && (
                <span className="ml-3 text-emerald-400 font-medium">
                  Subscribed successfully!
                </span>
              )}
            </div>

            <form
              onSubmit={handleSubscribe}
              className="flex items-center gap-2.5 w-full sm:w-auto"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 sm:w-[280px] h-[40px] px-3.5 rounded-[4px] bg-white text-[#181716] text-[13.5px] focus:outline-none"
              />
              <button
                type="submit"
                className="h-[40px] px-5 bg-[#007AC8] hover:bg-[#005F9E] text-white text-[13px] font-semibold rounded-[4px] transition-colors whitespace-nowrap"
              >
                Sign Up Free
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Newsletter Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="bg-white max-w-[520px] w-full p-6 rounded-[4px] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#E5E5E5] pb-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#007AC8]">
                  {previewItem.schedule}
                </p>
                <h3 className="font-serif font-bold text-[22px] text-[#181716] mt-0.5">
                  {previewItem.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close preview"
                className="p-1 text-[#666666] hover:text-[#181716]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[14px] leading-relaxed text-[#333333] mt-4">
              {previewItem.description}
            </p>
            <div className="mt-5 p-4 bg-[#F7F7F7] border border-[#E5E5E5] text-[13px] text-[#4A4A4A] space-y-2">
              <p className="font-bold text-[#181716]">Sample Issue Highlights</p>
              <p>• Top breaking developments in {previewItem.category}</p>
              <p>• Exclusive interviews and data-driven market briefings</p>
              <p>• Curated must-reads from our editors</p>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="px-4 py-2 text-[13px] font-semibold text-[#555555] hover:text-[#181716]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!selectedIds.includes(previewItem.id)) {
                    toggleSelect(previewItem.id);
                  }
                  setPreviewItem(null);
                }}
                className="px-4 py-2 bg-[#007AC8] hover:bg-[#005F9E] text-white text-[13px] font-semibold rounded-[4px]"
              >
                Select Newsletter
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
