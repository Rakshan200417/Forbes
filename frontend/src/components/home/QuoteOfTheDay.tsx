import React from "react";
import { Share2, Mail, Linkedin } from "lucide-react";

interface QuoteOfTheDayProps {
  quote: string;
  author: string;
  role: string;
}

export default function QuoteOfTheDay({
  quote,
  author,
  role,
}: QuoteOfTheDayProps) {
  return (
    <section id="quote-of-the-day" className="w-full bg-white py-8">
      <div className="max-w-[1280px] 2xl:max-w-[1380px] mx-auto px-4 sm:px-6">
        <div className="relative border-[5px] sm:border-[6px] border-[#E8E2C8] px-5 sm:px-14 py-8 sm:py-9 text-center">
          {/* Overlapping Top Title */}
          <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-white px-4 text-[13px] font-medium tracking-[0.14em] uppercase text-[#767676] whitespace-nowrap">
            QUOTE OF THE DAY
          </span>

          <blockquote className="font-serif font-bold text-[18px] sm:text-[21px] leading-[1.45] text-[#181716] max-w-[900px] mx-auto">
            &ldquo;{quote}&rdquo;
          </blockquote>

          <p className="mt-3 text-[13.5px] text-[#555555]">
            <span className="font-bold text-[#181716]">{author}</span>, {role}
          </p>

          {/* Share Icons Row */}
          <div className="mt-4 flex items-center justify-center gap-2 sm:gap-4 text-[#666666]">
            <button
              type="button"
              aria-label="Share quote"
              className="p-2 hover:text-[#181716] transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Share on Facebook"
              className="p-2 hover:text-[#181716] transition-colors text-[13px] font-bold"
            >
              f
            </button>
            <button
              type="button"
              aria-label="Share on X"
              className="p-2 hover:text-[#181716] transition-colors text-[13px] font-bold"
            >
              𝕏
            </button>
            <button
              type="button"
              aria-label="Share on LinkedIn"
              className="p-2 hover:text-[#181716] transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Share via Email"
              className="p-2 hover:text-[#181716] transition-colors"
            >
              <Mail className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
