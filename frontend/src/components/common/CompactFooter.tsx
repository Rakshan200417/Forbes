import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/siteConfig";

const COMPACT_LINKS_ROW_1 = [
  { label: "AdChoices", href: "/privacy" },
  { label: "Privacy Statement", href: "/privacy" },
  { label: "Your Privacy Choices", href: "/privacy" },
  { label: "Cookie Preferences", href: "/cookies" },
  { label: "Digital Terms of Sale", href: "/terms" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Contact Us", href: "/contact-us" },
  { label: "Send Us Feedback", href: "/contact-us" },
  { label: "Editorial Standards", href: "/editorial-policy" },
  { label: "Advertise", href: "/advertise" },
];

export default function CompactFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#F4F4F4] border-t border-[#E2E2E2] py-9 px-4 text-center mt-14">
      <div className="max-w-[1100px] mx-auto">
        <Link href="/" className="inline-block" aria-label={`${siteConfig.brandName} Home`}>
          <img
            src={siteConfig.logos.footerDark}
            alt={siteConfig.brandName}
            className="h-[28px] w-auto mx-auto"
          />
        </Link>
        <p className="text-[11px] text-[#555555] mt-2">
          © {year} {siteConfig.legalName}. All Rights Reserved.
        </p>

        <div className="mt-5 pt-5 border-t border-[#E0E0E0] flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11.5px] text-[#333333]">
          {COMPACT_LINKS_ROW_1.map((item) => (
            <Link key={item.label} href={item.href} className="hover:underline">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
