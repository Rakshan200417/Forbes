"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, X } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import SearchOverlay from "@/components/common/SearchOverlay";
import AccountDrawer from "@/components/common/AccountDrawer";
import SignInModal from "@/components/common/SignInModal";

interface HeaderProps {
  onOpenSearch?: () => void;
  onOpenAccountDrawer?: () => void;
  notificationCount?: number;
}

export default function Header({
  onOpenSearch,
  onOpenAccountDrawer,
  notificationCount = 2,
}: HeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);

  // Lock body scroll when Search Overlay is open & allow Escape key to close
  useEffect(() => {
    if (!isSearchOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSearchOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSearchOpen]);

  const handleToggleSearch = () => {
    if (onOpenSearch) {
      onOpenSearch();
    } else {
      setIsAccountOpen(false);
      setIsSearchOpen((prev) => !prev);
    }
  };

  const handleToggleAccount = () => {
    if (onOpenAccountDrawer) {
      onOpenAccountDrawer();
    } else {
      setIsSearchOpen(false);
      setIsAccountOpen((prev) => !prev);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-[#181716] text-white border-b border-white/10">
        {/* Exact edge-to-edge full-width container so left & right controls sit at exact corners */}
        <div className="w-full h-[54px] sm:h-[56px] px-2.5 sm:px-4 2xl:px-6 flex items-center justify-between">
          {/* Far-Left Corner: Hamburger + Search icon (or circular X when Search Overlay is open) */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={handleToggleSearch}
              aria-label={isSearchOpen ? "Close search and menu" : "Open menu and search"}
              className="text-white/90 hover:text-white transition-colors flex items-center justify-center focus:outline-none"
            >
              {isSearchOpen ? (
                <span className="w-8 h-8 rounded-full bg-[#2E2D2C] hover:bg-[#3E3D3C] flex items-center justify-center transition-colors">
                  <X className="w-4 h-4 text-white" />
                </span>
              ) : (
                <span className="p-1.5 rounded hover:bg-white/10 transition-colors">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="3" y1="6" x2="12" y2="6" />
                    <line x1="3" y1="12" x2="9" y2="12" />
                    <line x1="3" y1="18" x2="11" y2="18" />
                    <circle cx="15.5" cy="11.5" r="4" />
                    <line x1="18.5" y1="14.5" x2="21.5" y2="17.5" />
                  </svg>
                </span>
              )}
            </button>
          </div>

          {/* Exact Center: Brand Masthead Logo */}
          <div className="absolute left-1/2 -translate-x-1/2 flex items-center pointer-events-auto">
            <Link
              href="/"
              onClick={() => setIsSearchOpen(false)}
              aria-label={`${siteConfig.brandName} Home`}
              className="inline-flex items-center"
            >
              <img
                src={siteConfig.logos.headerLight}
                alt={siteConfig.brandName}
                className="h-[24px] sm:h-[32px] lg:h-[34px] w-auto select-none"
              />
            </Link>
          </div>

          {/* Far-Right Corner: Subscribe CTA + Account/Notification Pill */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-3">
            <Link
              href="/subscribe"
              onClick={() => setIsSearchOpen(false)}
              className="bg-[#DC0000] hover:bg-[#B30000] text-white text-[11.5px] sm:text-[13px] font-semibold px-2.5 sm:px-4 py-[6px] sm:py-[7px] rounded-[4px] transition-colors whitespace-nowrap"
            >
              Subscribe
            </Link>

            <button
              type="button"
              onClick={handleToggleAccount}
              aria-label="Open account and notifications"
              className="relative flex items-center gap-0.5 sm:gap-1 bg-[#2A2928] hover:bg-[#383736] border border-white/15 rounded-full pl-2 pr-1.5 py-1 sm:pl-2.5 sm:pr-2 sm:py-1 transition-colors"
            >
              <span className="font-serif font-bold text-[14px] sm:text-[15px] leading-none text-white">
                {siteConfig.logos.monogram}
              </span>
              {notificationCount > 0 && (
                <span className="absolute -top-1 left-3.5 sm:left-4 min-w-[15px] sm:min-w-[16px] h-[15px] sm:h-[16px] px-1 rounded-full bg-[#DC0000] text-white text-[9.5px] sm:text-[10px] font-bold flex items-center justify-center leading-none">
                  {notificationCount}
                </span>
              )}
              <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/80 ml-0.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Dark Search & Category Directory Overlay */}
      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Right Slide-Over Dark Account & Notifications Drawer */}
      <AccountDrawer
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
        onOpenSignIn={() => setIsSignInOpen(true)}
      />

      {/* Sign In Modal */}
      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
      />
    </>
  );
}
