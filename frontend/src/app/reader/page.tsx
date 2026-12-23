"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Clock,
  Bookmark,
  ArrowUpRight,
  LogOut,
  ChevronDown,
  Settings,
  ArrowLeft,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { formatRoleLabel } from "@/lib/roleRouting";
import ProfileSettingsModal from "@/components/profile/ProfileSettingsModal";

interface SavedArticle {
  id?: number;
  slug: string;
  title: string;
  deck?: string;
  image?: string;
  category?: string;
  byline?: string;
  read_time?: string;
  created_at?: string;
}

export default function ReaderDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{
    name?: string;
    email: string;
    role: string;
    avatar_url?: string;
  } | null>(null);
  const [articles, setArticles] = useState<SavedArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
  };

  const loadSavedArticles = useCallback(async (userEmail: string) => {
    const cacheKey = `forbes_saved_${userEmail}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          setArticles(parsed);
          setIsLoading(false);
        }
      }
    } catch {}

    try {
      const res = await fetch(
        `/api/saved-articles?email=${encodeURIComponent(userEmail)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.articles)) {
          setArticles(data.articles);
          try {
            localStorage.setItem(cacheKey, JSON.stringify(data.articles));
          } catch {}
        }
      }
    } catch (err) {
      console.warn("Could not load saved articles from backend:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkUser = () => {
      const stored = localStorage.getItem("user");
      if (!stored) {
        setUser(null);
        setArticles([]);
        setIsLoading(false);
        return;
      }
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.email) {
          setUser(parsed);
          loadSavedArticles(parsed.email);

          fetch(`/api/profile?email=${encodeURIComponent(parsed.email)}`)
            .then((r) => r.json())
            .then((d) => {
              if (d?.profile) {
                const hydrated = {
                  ...parsed,
                  name: d.profile.full_name || parsed.name,
                  avatar_url: d.profile.avatar_url || parsed.avatar_url || "",
                };
                setUser(hydrated);
                localStorage.setItem("user", JSON.stringify(hydrated));
              }
            })
            .catch(() => {});
        } else {
          setIsLoading(false);
        }
      } catch {
        setIsLoading(false);
      }
    };

    checkUser();
    window.addEventListener("savedArticlesUpdated", checkUser);
    window.addEventListener("userProfileUpdated", checkUser);
    return () => {
      window.removeEventListener("savedArticlesUpdated", checkUser);
      window.removeEventListener("userProfileUpdated", checkUser);
    };
  }, [loadSavedArticles]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [dropdownOpen]);

  const handleRemoveArticle = async (
    e: React.MouseEvent,
    article: SavedArticle
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user?.email) return;

    const updated = articles.filter((a) => a.slug !== article.slug);
    setArticles(updated);
    showToast("Article removed from your Reading List");

    try {
      localStorage.setItem(
        `forbes_saved_${user.email}`,
        JSON.stringify(updated)
      );
    } catch {}

    try {
      await fetch(
        `/api/saved-articles?email=${encodeURIComponent(
          user.email
        )}&slug=${encodeURIComponent(article.slug)}`,
        { method: "DELETE" }
      );
    } catch (err) {
      console.warn("Could not delete saved article from DB:", err);
    }

    window.dispatchEvent(new CustomEvent("savedArticlesUpdated"));
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    localStorage.removeItem("user");
    window.dispatchEvent(new CustomEvent("userProfileUpdated"));
    router.push("/");
  };

  const handleGoBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const displayName = user?.name || user?.email?.split("@")[0] || "Reader";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans">
      {/* FULL-WIDTH DARK BANNER (MyForbes Pattern) */}
      <header className="w-full bg-[#181716] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          {/* Row 1: Centered Forbes Logo | Right Profile Dropdown */}
          <div className="relative h-[64px] flex items-center justify-end">
            <Link
              href="/"
              aria-label={`${siteConfig.brandName} Home`}
              className="absolute left-1/2 -translate-x-1/2 inline-flex items-center"
            >
              <img
                src={siteConfig.logos.headerLight}
                alt={siteConfig.brandName}
                className="h-[26px] sm:h-[28px] w-auto"
              />
            </Link>

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((p) => !p)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full hover:bg-white/10 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full overflow-hidden bg-white text-[#181716] flex items-center justify-center font-serif font-bold text-[12.5px] shrink-0">
                    {user.avatar_url ? (
                      <img
                        src={user.avatar_url}
                        alt={displayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{initial}</span>
                    )}
                  </div>
                  <span className="hidden sm:inline text-[13px] font-semibold text-white max-w-[140px] truncate">
                    {displayName}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-white/80" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-[232px] bg-white text-[#181716] border border-[#E5E5E5] shadow-2xl rounded-xl py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-[#F0F0F0]">
                      <p className="text-[13px] font-bold truncate">
                        {displayName}
                      </p>
                      <p className="text-[11.5px] text-[#6F6F6F] truncate">
                        {user.email}
                      </p>
                      <span className="inline-block mt-1.5 text-[9.5px] font-bold uppercase tracking-[0.1em] bg-[#181716] text-white px-2 py-0.5 rounded-full">
                        {formatRoleLabel(user.role)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        setProfileOpen(true);
                      }}
                      className="w-full px-4 py-2.5 text-left text-[13px] font-medium hover:bg-[#F5F5F6] flex items-center gap-2.5"
                    >
                      <Settings className="w-4 h-4 text-[#555555]" />
                      <span>Profile Settings</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full px-4 py-2.5 text-left text-[13px] font-medium text-[#DC0000] hover:bg-red-50 flex items-center gap-2.5"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login?path=/reading-list"
                className="bg-[#DC0000] hover:bg-[#B30000] text-white text-[12.5px] font-semibold px-4 py-1.5 rounded-[4px]"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Row 2: Greeting */}
          <div className="pt-4 pb-6">
            <h1 className="font-serif font-normal text-[34px] sm:text-[42px] leading-[1.1] tracking-[-0.01em] text-white">
              Hello, {displayName}
            </h1>
          </div>

          {/* Row 3: Navigation Bar — Go Back (in For You slot) + Reading List Tab */}
          <nav className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-6 sm:gap-8">
              <button
                type="button"
                onClick={handleGoBack}
                className="inline-flex items-center gap-1.5 pb-3.5 text-[14px] font-medium text-white/80 hover:text-white border-b-[3px] border-transparent whitespace-nowrap transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Go Back</span>
              </button>

              <span className="inline-flex items-center pb-3.5 text-[14px] font-bold text-white border-b-[3px] border-white whitespace-nowrap">
                Reading List
              </span>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content (Clean White Surface, No Footer, No KPI Cards) */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-8 py-10">
        {!isLoading && !user && (
          <div className="border border-[#E5E5E5] rounded-[4px] p-10 text-center max-w-[520px] mx-auto my-8">
            <Bookmark className="w-10 h-10 text-[#007AC8] mx-auto mb-4" />
            <h2 className="font-serif font-bold text-[22px] text-[#181716]">
              Sign In To Access Your Reading List
            </h2>
            <p className="text-[14px] text-[#555555] mt-2 leading-relaxed">
              Register or sign in to bookmark articles across the site and manage your saved stories here.
            </p>
            <Link
              href="/login?path=/reading-list"
              className="inline-block mt-6 bg-[#007AC8] hover:bg-[#005F9E] text-white text-[14px] font-semibold px-6 py-2.5 rounded-[4px] transition-colors"
            >
              Sign In or Register
            </Link>
          </div>
        )}

        {user && (
          <>
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-[#F6F6F6] border border-[#EAEAEA] h-[320px] rounded-[4px]"
                  />
                ))}
              </div>
            ) : articles.length === 0 ? (
              <div className="max-w-[560px] py-6">
                <h2 className="font-serif font-normal text-[30px] sm:text-[34px] text-[#181716] leading-tight">
                  Your reading list is empty!
                </h2>
                <p className="text-[14.5px] text-[#555555] mt-3 leading-relaxed">
                  Open any article across the site and click the{" "}
                  <strong className="text-[#181716]">Bookmark icon</strong> to
                  save it here for later reading.
                </p>
                <Link
                  href="/"
                  className="inline-block mt-6 bg-[#007AC8] hover:bg-[#005F9E] text-white text-[13.5px] font-semibold px-6 py-2.5 rounded-[4px] transition-colors"
                >
                  Explore Stories
                </Link>
              </div>
            ) : (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#666666] mb-5">
                  SAVED ARTICLES ({articles.length})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {articles.map((article) => (
                    <article
                      key={article.slug}
                      className="bg-white border border-[#E5E5E5] rounded-[4px] overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
                    >
                      <div>
                        <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden">
                          <Link
                            href={`/news/${article.slug}`}
                            className="block w-full h-full"
                          >
                            {article.image ? (
                              <img
                                src={article.image}
                                alt={article.title}
                                className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[#999999] text-[12px]">
                                No Image
                              </div>
                            )}
                          </Link>

                          <button
                            type="button"
                            onClick={(e) => handleRemoveArticle(e, article)}
                            title="Remove from Reading List"
                            aria-label={`Remove ${article.title} from Reading List`}
                            className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/95 hover:bg-[#DC0000] text-[#333333] hover:text-white shadow-md flex items-center justify-center transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="p-5">
                          <span className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#DC0000]">
                            {article.category || "News"}
                          </span>

                          <Link
                            href={`/news/${article.slug}`}
                            className="group block mt-1.5"
                          >
                            <h3 className="font-serif font-bold text-[17px] leading-[1.35] text-[#181716] group-hover:underline line-clamp-3">
                              {article.title}
                            </h3>
                          </Link>

                          {article.deck && (
                            <p className="text-[13px] text-[#555555] mt-2 line-clamp-2 leading-relaxed">
                              {article.deck}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-[#EFEFEF] flex items-center justify-between gap-2 bg-[#FAFAFA]">
                        <div className="text-[11.5px] text-[#666666] flex items-center gap-1.5 min-w-0">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {article.read_time || "4 min read"}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => handleRemoveArticle(e, article)}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#666666] hover:text-[#DC0000] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>

                          <Link
                            href={`/news/${article.slug}`}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#007AC8] hover:underline"
                          >
                            <span>Read</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#181716] text-white text-[13px] font-semibold px-4 py-3 rounded-[4px] shadow-xl border border-white/15">
          {toastMessage}
        </div>
      )}

      {user && (
        <ProfileSettingsModal
          isOpen={profileOpen}
          onClose={() => setProfileOpen(false)}
          user={user}
          onProfileUpdated={(u) => setUser(u)}
        />
      )}
    </div>
  );
}
