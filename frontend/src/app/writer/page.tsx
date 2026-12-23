"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  FileText,
  XCircle,
  Trash2,
  Plus,
  Search,
  Edit,
  Eye,
  RotateCcw,
  ExternalLink,
  AlertTriangle,
  ChevronDown,
  Settings,
  LogOut,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { formatRoleLabel, getDashboardPathForRole } from "@/lib/roleRouting";
import ProfileSettingsModal from "@/components/profile/ProfileSettingsModal";
import WriterEditor, { ArticleData } from "@/components/writer/WriterEditor";

type WriterTab = "published" | "pending" | "drafts" | "rejected" | "trash";

function normalizeArticle(raw: any): ArticleData {
  let subs: string[] = [];
  let tags: string[] = [];
  try {
    subs = Array.isArray(raw.subcategories)
      ? raw.subcategories
      : JSON.parse(raw.subcategories || "[]");
  } catch {
    subs = [];
  }
  try {
    tags = Array.isArray(raw.tags) ? raw.tags : JSON.parse(raw.tags || "[]");
  } catch {
    tags = [];
  }
  return {
    id: raw.id,
    writer_email: raw.writer_email,
    writer_name: raw.writer_name,
    title: raw.title || "Untitled Story",
    slug: raw.slug || "",
    deck: raw.deck || "",
    content: raw.content || "",
    category: raw.category || "Business",
    subcategories: subs,
    tags,
    read_time: raw.read_time || "4 min read",
    status: raw.status || "draft",
    rejection_reason: raw.rejection_reason || "",
    focus_keyword: raw.focus_keyword || "",
    meta_description: raw.meta_description || "",
    image: raw.image || "",
    image_caption: raw.image_caption || "",
    image_credit: raw.image_credit || "",
    homepage_placement: raw.homepage_placement || "None",
    views: Number(raw.views || 0),
    created_at: raw.created_at,
    updated_at: raw.updated_at,
  };
}

const WRITER_TABS: Array<{ id: WriterTab; label: string }> = [
  { id: "published", label: "Published Stories" },
  { id: "pending", label: "Pending Review" },
  { id: "drafts", label: "Saved Drafts" },
  { id: "rejected", label: "Rejected Stories" },
  { id: "trash", label: "Trash" },
];

export default function WriterDashboardPage() {
  const router = useRouter();
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<WriterTab>("published");
  const [searchQuery, setSearchQuery] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editingArticle, setEditingArticle] = useState<ArticleData | null>(null);
  const [previewArticle, setPreviewArticle] = useState<ArticleData | null>(null);
  const [articles, setArticles] = useState<ArticleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<{
    name?: string;
    email: string;
    role: string;
    avatar_url?: string;
  } | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  // Auth guard + hydrate profile from MySQL
  useEffect(() => {
    const syncUser = () => {
      try {
        const raw = localStorage.getItem("user");
        if (!raw) {
          router.replace("/login");
          return;
        }
        const parsed = JSON.parse(raw);
        if (!parsed?.email || !parsed?.role) {
          router.replace("/login");
          return;
        }
        if (!["writer", "staff_writer", "contributor"].includes(parsed.role)) {
          router.replace(getDashboardPathForRole(parsed.role));
          return;
        }

        setUser(parsed);
        setAuthReady(true);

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
      } catch {
        router.replace("/login");
      }
    };

    syncUser();
    window.addEventListener("userProfileUpdated", syncUser);
    return () => window.removeEventListener("userProfileUpdated", syncUser);
  }, [router]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [dropdownOpen]);

  const fetchWriterArticles = useCallback(async (email: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/articles?writer_email=${encodeURIComponent(email)}&_t=${Date.now()}`
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.articles)) {
          setArticles(data.articles.map(normalizeArticle));
        }
      }
    } catch (err) {
      console.warn("Could not fetch writer articles:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.email) {
      fetchWriterArticles(user.email);
    }
  }, [user?.email, fetchWriterArticles]);

  // Lock page scrollbar while Quick Preview modal is open (single scrollbar only)
  useEffect(() => {
    if (!previewArticle) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [previewArticle]);

  const counts = useMemo(() => {
    return {
      published: articles.filter((a) => a.status === "published").length,
      pending: articles.filter((a) => a.status === "pending").length,
      drafts: articles.filter((a) => a.status === "draft").length,
      rejected: articles.filter((a) => a.status === "rejected").length,
      trash: articles.filter((a) => a.status === "trash").length,
    };
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((art) => {
      if (activeTab === "published" && art.status !== "published") return false;
      if (activeTab === "pending" && art.status !== "pending") return false;
      if (activeTab === "drafts" && art.status !== "draft") return false;
      if (activeTab === "rejected" && art.status !== "rejected") return false;
      if (activeTab === "trash" && art.status !== "trash") return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q)
      );
    });
  }, [articles, activeTab, searchQuery]);

  const handleOpenCreate = () => {
    setEditingArticle(null);
    setIsEditing(true);
  };

  const handleOpenEdit = (art: ArticleData) => {
    setEditingArticle(art);
    setIsEditing(true);
  };

  const handleMoveToTrash = async (art: ArticleData) => {
    if (!art.id) return;
    try {
      const res = await fetch("/api/articles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: art.id, status: "trash" }),
      });
      if (res.ok) {
        showToast("Draft moved to Trash");
        if (user?.email) fetchWriterArticles(user.email);
      }
    } catch {}
  };

  const handlePermanentDelete = async (art: ArticleData) => {
    if (!art.id) return;
    try {
      const res = await fetch(`/api/articles?id=${art.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Story permanently deleted");
        if (user?.email) fetchWriterArticles(user.email);
      }
    } catch {}
  };

  const handleRestoreDraft = async (art: ArticleData) => {
    if (!art.id) return;
    try {
      const res = await fetch("/api/articles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: art.id, status: "draft" }),
      });
      if (res.ok) {
        showToast("Story restored to Saved Drafts");
        if (user?.email) fetchWriterArticles(user.email);
      }
    } catch {}
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    localStorage.removeItem("user");
    window.dispatchEvent(new CustomEvent("userProfileUpdated"));
    router.push("/");
  };

  const statusBadge = (status: ArticleData["status"]) => {
    switch (status) {
      case "published":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "rejected":
        return "bg-red-50 text-red-700 border-red-200";
      case "trash":
        return "bg-gray-100 text-gray-600 border-gray-200";
      default:
        return "bg-blue-50 text-blue-700 border-blue-200";
    }
  };

  if (!authReady || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F6F6] text-[#555555] text-[13.5px] font-medium">
        Checking credentials...
      </div>
    );
  }

  const displayName = user.name || user.email.split("@")[0] || "Writer";
  const initial = displayName.charAt(0).toUpperCase();
  const roleBadgeLabel = formatRoleLabel(user.role);

  // Full-Screen Story Editor Mode (hides the MyForbes dark banner completely)
  if (isEditing) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] text-[#181716] font-sans">
        <WriterEditor
          initialArticle={editingArticle}
          userEmail={user.email}
          userName={displayName}
          onCancel={() => {
            setIsEditing(false);
            setEditingArticle(null);
          }}
          onSaveSuccess={(_saved, action) => {
            setIsEditing(false);
            setEditingArticle(null);
            fetchWriterArticles(user.email);
            if (action === "pending") {
              setActiveTab("pending");
              showToast("Story submitted for Admin review!");
            } else if (action === "trash") {
              setActiveTab("trash");
              showToast("Draft moved to Trash");
            } else {
              setActiveTab("drafts");
              showToast("Draft saved successfully");
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F8] text-[#181716] font-sans">
      {/* FULL-WIDTH DARK BANNER (MyForbes Pattern — No Left Sidebar, No Overview) */}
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
                <div className="absolute right-0 top-full mt-2 w-[236px] bg-white text-[#181716] border border-[#E5E5E5] shadow-2xl rounded-xl py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-[#F0F0F0]">
                    <p className="text-[13px] font-bold truncate">
                      {displayName}
                    </p>
                    <p className="text-[11.5px] text-[#6F6F6F] truncate">
                      {user.email}
                    </p>
                    <span className="inline-block mt-1.5 text-[9.5px] font-bold uppercase tracking-[0.1em] bg-[#181716] text-white px-2 py-0.5 rounded-full">
                      {roleBadgeLabel}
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
          </div>

          {/* Row 2: Greeting */}
          <div className="pt-4 pb-6">
            <h1 className="font-serif font-normal text-[34px] sm:text-[42px] leading-[1.1] tracking-[-0.01em] text-white">
              Hello, {displayName}
            </h1>
          </div>

          {/* Row 3: Writer Navigation Tabs (left) | Create New Story (right, in Manage Account slot) */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <nav className="flex items-center gap-6 sm:gap-7 overflow-x-auto no-scrollbar">
              {WRITER_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-3.5 text-[14px] whitespace-nowrap border-b-[3px] transition-colors ${
                      isActive
                        ? "text-white font-bold border-white"
                        : "text-white/75 font-medium border-transparent hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <div className="pb-2.5 shrink-0">
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-1.5 bg-[#DC0000] hover:bg-[#B30000] text-white text-[12.5px] font-semibold px-4 py-2 rounded-full transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Story</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content (No Footer) */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Analytics Counts — directly under the horizontal navigation tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Published Stories",
              value: counts.published,
              tab: "published" as WriterTab,
              icon: CheckCircle2,
            },
            {
              label: "Submitted for Review",
              value: counts.pending,
              tab: "pending" as WriterTab,
              icon: Clock,
            },
            {
              label: "Saved Drafts",
              value: counts.drafts,
              tab: "drafts" as WriterTab,
              icon: FileText,
            },
            {
              label: "Rejected by Admin",
              value: counts.rejected,
              tab: "rejected" as WriterTab,
              icon: XCircle,
            },
          ].map((kpi, idx) => {
            const Icon = kpi.icon;
            const isHero = idx === 0;
            return (
              <button
                key={kpi.label}
                type="button"
                onClick={() => setActiveTab(kpi.tab)}
                className={`rounded-2xl p-5 text-left flex items-center justify-between transition-all border shadow-[0_1px_3px_rgba(0,0,0,0.03)] ${
                  isHero
                    ? "bg-[#181716] border-[#181716] text-white hover:bg-[#262524]"
                    : "bg-white border-[#EAEAEA] text-[#181716] hover:border-[#BDBDBD]"
                }`}
              >
                <div>
                  <p
                    className={`text-[11.5px] font-semibold ${
                      isHero ? "text-white/75" : "text-[#6F6F6F]"
                    }`}
                  >
                    {kpi.label}
                  </p>
                  <p className="text-[32px] font-bold mt-2 leading-none">
                    {kpi.value}
                  </p>
                </div>
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    isHero
                      ? "bg-white/15 text-white"
                      : "bg-[#F3F4F6] text-[#181716]"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Section Heading & Search Bar */}
        <div className="bg-white border border-[#EAEAEA] rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <h2 className="text-[14px] font-bold uppercase tracking-[0.08em] text-[#181716]">
            {activeTab === "published"
              ? "Published Stories"
              : activeTab === "pending"
              ? "Pending Admin Review"
              : activeTab === "drafts"
              ? "Saved Drafts"
              : activeTab === "rejected"
              ? "Rejected Stories"
              : "Trash"}
          </h2>

          <div className="relative w-full sm:w-[280px]">
            <Search className="w-4 h-4 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by headline or category..."
              className="w-full h-[38px] pl-9 pr-3 border border-[#DCDCDC] rounded-full text-[13px] focus:outline-none focus:border-[#181716]"
            />
          </div>
        </div>

        {/* Articles List for Selected Tab */}
        {loading ? (
          <div className="bg-white border border-[#EAEAEA] rounded-2xl p-10 text-center text-[13.5px] text-[#666666]">
            Loading your stories from MySQL...
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="bg-white border border-[#EAEAEA] rounded-2xl p-12 text-center shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <FileText className="w-9 h-9 text-[#CCCCCC] mx-auto mb-3" />
            <p className="font-serif font-bold text-[19px] text-[#181716]">
              No stories in this section yet
            </p>
            <p className="text-[13.5px] text-[#666666] mt-1.5">
              Start writing a new story, save drafts, or submit for Admin review.
            </p>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="mt-5 inline-flex items-center gap-1.5 bg-[#DC0000] hover:bg-[#B30000] text-white text-[13px] font-semibold px-5 py-2.5 rounded-full transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Story</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredArticles.map((art) => (
              <article
                key={art.id || art.slug}
                className="bg-white border border-[#EAEAEA] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:border-[#D4D4D4] transition-colors"
              >
                {art.image && (
                  <div className="w-full sm:w-[175px] aspect-[16/10] bg-gray-100 shrink-0 overflow-hidden rounded-xl">
                    <img
                      src={art.image}
                      alt={art.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span
                        className={`text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[2px] border ${statusBadge(
                          art.status
                        )}`}
                      >
                        {art.status === "pending"
                          ? "Pending Review"
                          : art.status}
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC0000]">
                        {art.category}
                      </span>
                      <span className="text-[11.5px] text-[#767676]">
                        • {art.read_time}
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-[18px] leading-snug text-[#181716]">
                      {art.title}
                    </h3>

                    {art.deck && (
                      <p className="text-[13px] text-[#555555] mt-1 line-clamp-2">
                        {art.deck}
                      </p>
                    )}

                    {art.status === "rejected" && art.rejection_reason && (
                      <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-[4px] flex items-start gap-2 text-[12.5px] text-red-800">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-bold">Admin Feedback: </strong>
                          <span>{art.rejection_reason}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F0F0F0] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11.5px] text-[#767676]">
                      {art.updated_at
                        ? `Updated ${new Date(art.updated_at).toLocaleDateString()}`
                        : "Saved in database"}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewArticle(art)}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#333333] hover:text-[#181716] px-2.5 py-1.5 border border-[#DCDCDC] rounded-[4px]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>

                      {art.status === "published" && art.slug && (
                        <Link
                          href={`/news/${art.slug}`}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#007AC8] hover:underline px-2.5 py-1.5 border border-[#007AC8]/30 rounded-[4px]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>View Live</span>
                        </Link>
                      )}

                      {art.status !== "published" && art.status !== "trash" && (
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(art)}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-white bg-[#181716] hover:bg-[#333333] px-3 py-1.5 rounded-[4px]"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>
                            {art.status === "rejected"
                              ? "Edit & Resubmit"
                              : "Edit"}
                          </span>
                        </button>
                      )}

                      {art.status === "draft" && (
                        <button
                          type="button"
                          onClick={() => handleMoveToTrash(art)}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-red-700 hover:bg-red-50 px-2.5 py-1.5 border border-red-200 rounded-[4px]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Draft</span>
                        </button>
                      )}

                      {art.status === "trash" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleRestoreDraft(art)}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#007AC8] hover:bg-blue-50 px-2.5 py-1.5 border border-blue-200 rounded-[4px]"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Restore</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePermanentDelete(art)}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-white bg-[#DC0000] hover:bg-[#B30000] px-2.5 py-1.5 rounded-[4px]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Forever</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Quick Preview Modal — Single Scrollbar, Exact Other Article Layout */}
      {previewArticle && (
        <div
          className="fixed inset-0 z-[90] bg-white overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="sticky top-0 z-20 h-[54px] bg-[#181716] text-white px-6 flex items-center justify-between">
            <span className="text-[12px] font-bold uppercase tracking-[0.14em]">
              Story Preview ({previewArticle.status})
            </span>
            <button
              type="button"
              onClick={() => setPreviewArticle(null)}
              className="bg-white/10 hover:bg-white/20 px-3.5 py-1.5 rounded-[4px] text-[12.5px] font-semibold"
            >
              Close ✕
            </button>
          </div>
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-8 pb-16">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] mb-3">
              <span className="text-[#DC0000]">BREAKING</span>
              <span className="text-[#CCCCCC] mx-2">|</span>
              <span className="text-[#555555]">{previewArticle.category}</span>
            </p>
            <h1 className="font-serif font-normal text-[32px] sm:text-[42px] leading-[1.16] text-[#181716] max-w-[920px]">
              {previewArticle.title}
            </h1>
            <p className="text-[13px] text-[#555555] mt-4 pb-5 border-b border-[#EFEFEF]">
              By{" "}
              <span className="font-bold text-[#181716] underline">
                {previewArticle.writer_name || displayName}
              </span>{" "}
              • {previewArticle.read_time}
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-10 pt-6">
              <div className="min-w-0 overflow-x-hidden">
                {(previewArticle.deck ||
                  (previewArticle.image &&
                    !/<img\b/i.test(previewArticle.content || ""))) && (
                  <div className="bg-[#FCF5F2] p-5 sm:p-7 rounded-[2px]">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D84315] mb-2.5">
                      TOPLINE
                    </p>
                    {previewArticle.deck && (
                      <p className="font-serif text-[17px] leading-[1.6] text-[#181716] mb-5 break-words">
                        {previewArticle.deck}
                      </p>
                    )}
                    {previewArticle.image &&
                      !/<img\b/i.test(previewArticle.content || "") && (
                        <img
                          src={previewArticle.image}
                          alt={previewArticle.title}
                          className="w-full aspect-[16/10] object-cover"
                        />
                      )}
                  </div>
                )}
                <div className="mt-8 min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D84315] mb-3">
                    KEY FACTS
                  </p>
                  <div
                    className="article-body-prose max-w-none font-serif text-[17px] text-[#181716] leading-[1.8]"
                    dangerouslySetInnerHTML={{ __html: previewArticle.content }}
                  />
                </div>
              </div>
              <aside className="border border-dashed border-[#D9D9D9] bg-[#FAFAFA] h-[250px] flex flex-col items-center justify-center text-center p-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#888888]">
                  ADVERTISEMENT
                </span>
                <p className="text-[12px] text-[#AAAAAA] mt-1">300 × 250 Slot</p>
              </aside>
            </div>
          </div>
        </div>
      )}

      {/* Profile Settings Popup (with LinkedIn for Writer/Contributor) */}
      <ProfileSettingsModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        onProfileUpdated={(u) => setUser(u)}
      />

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#181716] text-white text-[13px] font-semibold px-4 py-3 rounded-[4px] shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
