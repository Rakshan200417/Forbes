"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Bell, Sparkles, LogOut, BookOpen, LayoutDashboard, PenSquare } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import {
  formatRoleLabel,
  getDashboardLabelForRole,
  getDashboardPathForRole,
} from "@/lib/roleRouting";

interface AccountDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSignIn?: () => void;
}

type DrawerTab = "account" | "notifications" | "settings";

const MOCK_NOTIFICATIONS = [
  {
    dateGroup: "Saturday, Dec 19",
    items: [
      {
        id: "n-1",
        tag: "DAILY COVER STORY",
        title: "How To Stop AI-Enabled Hackers From Stealing Your Money",
        timeAgo: "1d ago",
        slug: "mobile-security-malware-websites-report",
        image:
          "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=200&q=80",
      },
      {
        id: "n-2",
        tag: "BREAKING",
        title: "Federal Regulators Signal Major Shift In Cross-Border Antitrust Policy",
        timeAgo: "1d ago",
        slug: "major-corporate-ruling-markets-react",
        image:
          "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=200&q=80",
      },
    ],
  },
  {
    dateGroup: "Friday, Dec 18",
    items: [
      {
        id: "n-3",
        tag: "BREAKING",
        title: "Central Banks Weigh Slower Rate Cuts Heading Into The New Year",
        timeAgo: "2d ago",
        slug: "central-banks-rate-path-analysis",
        image:
          "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=200&q=80",
      },
      {
        id: "n-4",
        tag: "EDITORS' PICK",
        title: "Central Group's Tos Chirathivat Gives Thai Retail Giant A New Look",
        timeAgo: "2d ago",
        slug: "central-groups-tos-chirathivat-thai-retail-giant-new-look",
        image:
          "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=200&q=80",
      },
    ],
  },
];

export default function AccountDrawer({
  isOpen,
  onClose,
  onOpenSignIn,
}: AccountDrawerProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DrawerTab>("account");
  const [user, setUser] = useState<{
    name?: string;
    email: string;
    role: string;
  } | null>(null);

  useEffect(() => {
    const loadUser = () => {
      try {
        const raw = localStorage.getItem("user");
        setUser(raw ? JSON.parse(raw) : null);
      } catch {
        setUser(null);
      }
    };
    loadUser();
    window.addEventListener("userProfileUpdated", loadUser);
    window.addEventListener("storage", loadUser);
    return () => {
      window.removeEventListener("userProfileUpdated", loadUser);
      window.removeEventListener("storage", loadUser);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const dashboardHref = user
    ? getDashboardPathForRole(user.role)
    : "/login?path=/reading-list";
  const dashboardLabel = user
    ? getDashboardLabelForRole(user.role)
    : "Reading List";
  const isAdminRole = Boolean(
    user && ["admin", "super_admin"].includes(user.role)
  );
  const isWriterRole = Boolean(
    user && ["writer", "staff_writer", "contributor"].includes(user.role)
  );

  const handleSignInClick = () => {
    onClose();
    if (onOpenSignIn) {
      onOpenSignIn();
    } else {
      router.push("/login");
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    localStorage.removeItem("user");
    setUser(null);
    window.dispatchEvent(new CustomEvent("userProfileUpdated"));
    onClose();
    router.push("/");
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Account and Notifications"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity"
      />

      {/* Right Slide-Over Dark Panel */}
      <aside className="relative z-10 w-full max-w-[385px] h-full bg-[#181716] text-white flex flex-col shadow-2xl border-l border-white/10">
        {/* Top Row: Monogram + Close X */}
        <div className="px-6 pt-4 pb-2 flex items-center justify-between">
          <span className="font-serif font-bold text-[24px] leading-none text-white/85 select-none">
            {siteConfig.logos.monogram}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="w-8 h-8 rounded-full bg-[#2E2D2C] hover:bg-[#3E3D3C] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* 3-Tab Navigation */}
        <div className="px-6 pt-2 border-b border-white/15 flex items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveTab("account")}
            className={`pb-3 text-[13.5px] font-semibold transition-colors relative ${
              activeTab === "account"
                ? "text-white"
                : "text-white/70 hover:text-white"
            }`}
          >
            My Account
            {activeTab === "account" && (
              <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-white" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("notifications")}
            className={`pb-3 text-[13.5px] font-semibold transition-colors relative ${
              activeTab === "notifications"
                ? "text-white"
                : "text-white/70 hover:text-white"
            }`}
          >
            Notifications
            {activeTab === "notifications" && (
              <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-white" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            aria-label="Notification preferences"
            className={`pb-3 transition-colors relative flex items-center ${
              activeTab === "settings"
                ? "text-white"
                : "text-white/70 hover:text-white"
            }`}
          >
            <Bell className="w-4 h-4" />
            {activeTab === "settings" && (
              <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-white" />
            )}
          </button>
        </div>

        {/* TAB 1: MY ACCOUNT */}
        {activeTab === "account" && (
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {user && (
              <div className="mb-4 pb-4 border-b border-white/15">
                <p className="text-[15px] font-bold text-white">
                  {user.name || "User"}
                </p>
                <p className="text-[12px] text-white/65 truncate">{user.email}</p>
                <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-white/85">
                  {formatRoleLabel(user.role)}
                </span>
              </div>
            )}

            <nav className="divide-y divide-white/10">
              <Link
                href={user ? getDashboardPathForRole(user.role) : "/login?path=/for-you"}
                onClick={onClose}
                className="block py-4 text-[14px] font-semibold text-white hover:text-white/80 transition-colors"
              >
                For You
              </Link>
              <Link
                href="/newsletters"
                onClick={onClose}
                className="block py-4 text-[14px] font-semibold text-white hover:text-white/80 transition-colors"
              >
                Newsletters
              </Link>
              {/* Single dynamic slot: Reading List (Reader/Guest), Writer Dashboard (Writer/Contributor), or Admin Dashboard (Admin/Super Admin) */}
              <Link
                href={dashboardHref}
                onClick={onClose}
                className="flex items-center justify-between py-4 text-[14px] font-semibold text-white hover:text-white/80 transition-colors"
              >
                <span>{dashboardLabel}</span>
                {user &&
                  (isAdminRole ? (
                    <LayoutDashboard className="w-4 h-4 text-[#DC0000]" />
                  ) : isWriterRole ? (
                    <PenSquare className="w-4 h-4 text-[#58A6FF]" />
                  ) : (
                    <BookOpen className="w-4 h-4 text-[#58A6FF]" />
                  ))}
              </Link>
            </nav>

            {user ? (
              <div className="pt-6">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-red-400 hover:text-red-300 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="pt-5 text-[13.5px] text-white/80 space-y-2">
                <p>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={handleSignInClick}
                    className="font-bold text-white underline hover:text-white/85"
                  >
                    Sign In
                  </button>
                </p>
                <p className="text-[12.5px] text-white/65">
                  New reader?{" "}
                  <Link
                    href="/register"
                    onClick={onClose}
                    className="font-semibold text-[#58A6FF] underline hover:text-white"
                  >
                    Register Free
                  </Link>
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: NOTIFICATIONS */}
        {activeTab === "notifications" && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {MOCK_NOTIFICATIONS.map((group) => (
                <div key={group.dateGroup}>
                  <h3 className="text-[12px] font-bold text-white/90 mb-3.5">
                    {group.dateGroup}
                  </h3>
                  <div className="space-y-4">
                    {group.items.map((item) => (
                      <Link
                        key={item.id}
                        href={`/news/${item.slug}`}
                        onClick={onClose}
                        className="group flex items-start gap-3.5 pb-4 border-b border-white/10 last:border-b-0"
                      >
                        <div className="w-[70px] h-[70px] shrink-0 bg-white/10 overflow-hidden">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-white/60">
                            {item.tag}
                          </p>
                          <p className="text-[13.5px] font-medium leading-[1.35] text-white group-hover:underline mt-1">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-white/50 mt-1.5">
                            {item.timeAgo}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {!user && (
              <div className="bg-[#121110] border-t border-white/10 px-6 py-4">
                <p className="text-[14px] font-bold text-center text-white mb-3">
                  Get Custom Alerts With Member Perks
                </p>
                <Link
                  href="/login"
                  onClick={onClose}
                  className="block w-full text-center bg-[#007AC8] hover:bg-[#005F9E] text-white text-[13px] font-semibold py-2.5 rounded-[4px] transition-colors"
                >
                  Sign In or Create a Free Account
                </Link>
                <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-white/50">
                  <Sparkles className="w-3 h-3" />
                  <span>Powered by {siteConfig.brandName} Editorial</span>
                </p>
              </div>
            )}
          </>
        )}

        {/* TAB 3: NOTIFICATION PREFERENCES */}
        {activeTab === "settings" && (
          <div className="flex-1 relative overflow-hidden px-6 py-8 flex flex-col justify-center">
            <div className="absolute inset-x-6 top-8 opacity-20 blur-[2px] pointer-events-none select-none space-y-6">
              <p className="text-[16px] font-bold">Notification Preferences</p>
              <div className="flex items-center justify-between py-2 border-b border-white/15">
                <span className="text-[13px]">{siteConfig.brandName} Daily</span>
                <span className="w-9 h-5 rounded-full bg-emerald-600/80 inline-block" />
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/15">
                <span className="text-[13px]">Breaking News Alerts</span>
                <span className="w-9 h-5 rounded-full bg-emerald-600/80 inline-block" />
              </div>
            </div>

            <div className="relative z-10">
              <h3 className="font-serif text-[24px] leading-snug text-white mb-3">
                Customize Your Notifications
              </h3>
              <p className="text-[13.5px] leading-relaxed text-white/80 mb-6">
                Access more premium news alerts and other member perks.
              </p>
              {user ? (
                <Link
                  href={dashboardHref}
                  onClick={onClose}
                  className="block w-full text-center bg-[#007AC8] hover:bg-[#005F9E] text-white text-[13px] font-semibold py-3 rounded-[4px] transition-colors"
                >
                  Open {dashboardLabel}
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={onClose}
                  className="block w-full text-center bg-[#007AC8] hover:bg-[#005F9E] text-white text-[13px] font-semibold py-3 rounded-[4px] transition-colors"
                >
                  Sign In or Create a Free Account
                </Link>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
