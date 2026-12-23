"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Mail,
  FileText,
  Users,
  Award,
  Megaphone,
  MessageSquare,
  TrendingUp,
  Database,
  CheckCircle2,
  XCircle,
  Edit,
  Trash2,
  Search,
  UserPlus,
  Ban,
  Unlock,
  ExternalLink,
  RefreshCw,
  Plus,
  Eye,
  X,
  Linkedin,
  ChevronUp,
  ChevronDown,
  Upload,
} from "lucide-react";
import DashboardShell, { NavItem } from "@/components/dashboard/DashboardShell";
import WriterEditor, { ArticleData } from "@/components/writer/WriterEditor";
import { TAXONOMY } from "@/config/taxonomy";
import { formatRoleLabel } from "@/lib/roleRouting";
import { uploadCompressedImage } from "@/lib/imageUpload";

type AdminTab =
  | "overview"
  | "newsletter"
  | "published"
  | "users"
  | "team"
  | "ads"
  | "contact"
  | "leads"
  | "backups";

type UserFilterTab =
  | "all"
  | "super_admin"
  | "admin"
  | "writers"
  | "contributors"
  | "readers"
  | "blocked";

function normalizeArticle(raw: any): ArticleData {
  let subs: string[] = [];
  let tags: string[] = [];
  try {
    subs = Array.isArray(raw.subcategories)
      ? raw.subcategories
      : JSON.parse(raw.subcategories || "[]");
  } catch {}
  try {
    tags = Array.isArray(raw.tags) ? raw.tags : JSON.parse(raw.tags || "[]");
  } catch {}
  return {
    id: raw.id,
    writer_email: raw.writer_email,
    writer_name: raw.writer_name,
    title: raw.title || "Untitled",
    slug: raw.slug || "",
    deck: raw.deck || "",
    content: raw.content || "",
    category: raw.category || "Business",
    subcategories: subs,
    tags,
    read_time: raw.read_time || "4 min read",
    status: raw.status || "pending",
    rejection_reason: raw.rejection_reason || "",
    card_summary: raw.card_summary || "",
    focus_keyword: raw.focus_keyword || "",
    meta_description: raw.meta_description || "",
    image: raw.image || "",
    image_caption: raw.image_caption || "",
    image_credit: raw.image_credit || "",
    homepage_placement: raw.homepage_placement || "None",
    is_sponsored: Boolean(raw.is_sponsored),
    views: Number(raw.views || 0),
    created_at: raw.created_at,
    updated_at: raw.updated_at,
  };
}

const SUPER_ADMIN_EMAILS = new Set([
  "akramyoonos006@gmail.com",
  "geethliyanage979@gmail.com",
]);

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [editingArticle, setEditingArticle] = useState<ArticleData | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<{
    email: string;
    role: string;
    name?: string;
  } | null>(null);

  // Data states
  const [pendingArticles, setPendingArticles] = useState<ArticleData[]>([]);
  const [publishedArticles, setPublishedArticles] = useState<ArticleData[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [backupInfo, setBackupInfo] = useState<{
    database?: string;
    tables?: Record<string, number>;
    generatedAt?: string;
  } | null>(null);

  // Filter / Modal states
  const [publishedSearch, setPublishedSearch] = useState("");
  const [publishedCatFilter, setPublishedCatFilter] = useState("All");
  const [userFilter, setUserFilter] = useState<UserFilterTab>("all");
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [viewUser, setViewUser] = useState<any | null>(null);
  const [editUser, setEditUser] = useState<any | null>(null);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "writer",
    bio: "",
    linkedin_url: "",
  });
  const [editUserForm, setEditUserForm] = useState({
    id: 0,
    name: "",
    email: "",
    password: "",
    role: "writer",
    bio: "",
    linkedin_url: "",
  });

  const [newTeam, setNewTeam] = useState({
    name: "",
    role_title: "",
    section: "executive",
    image_url: "",
    bio: "",
  });
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [editingTeamMember, setEditingTeamMember] = useState<any | null>(null);
  const [uploadingTeamImg, setUploadingTeamImg] = useState(false);
  const [newAd, setNewAd] = useState({
    name: "",
    slot_key: "top-banner",
    dimensions: "970 x 250",
    link: "",
    image: "",
  });

  const isSuperAdmin = Boolean(
    currentUser &&
      (currentUser.role === "super_admin" ||
        SUPER_ADMIN_EMAILS.has((currentUser.email || "").toLowerCase().trim()))
  );

  const canManageUser = (u: any): boolean => {
    const targetIsSuperAdmin =
      u.role === "super_admin" ||
      SUPER_ADMIN_EMAILS.has((u.email || "").toLowerCase().trim());
    if (targetIsSuperAdmin) return false;
    if (isSuperAdmin) return true;
    return ["writer", "staff_writer", "contributor"].includes(u.role);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const loadAll = useCallback(async () => {
    try {
      const [pRes, pubRes, uRes, nRes, tRes, aRes, cRes, lRes, bRes] =
        await Promise.all([
          fetch(`/api/articles?status=pending&_t=${Date.now()}`),
          fetch(`/api/articles?status=published&_t=${Date.now()}`),
          fetch(`/api/users?_t=${Date.now()}`),
          fetch(`/api/newsletter?_t=${Date.now()}`),
          fetch(`/api/team?_t=${Date.now()}`),
          fetch(`/api/ads?_t=${Date.now()}`),
          fetch(`/api/contact?_t=${Date.now()}`),
          fetch(`/api/advertise?_t=${Date.now()}`),
          fetch(`/api/database-backups?_t=${Date.now()}`),
        ]);

      if (pRes.ok) {
        const d = await pRes.json();
        setPendingArticles((d.articles || []).map(normalizeArticle));
      }
      if (pubRes.ok) {
        const d = await pubRes.json();
        setPublishedArticles((d.articles || []).map(normalizeArticle));
      }
      if (uRes.ok) setUsers((await uRes.json()).users || []);
      if (nRes.ok) setSubscribers((await nRes.json()).subscribers || []);
      if (tRes.ok) setTeamMembers((await tRes.json()).members || []);
      if (aRes.ok) setAds((await aRes.json()).ads || []);
      if (cRes.ok) setContacts((await cRes.json()).submissions || []);
      if (lRes.ok) setLeads((await lRes.json()).leads || []);
      if (bRes.ok) setBackupInfo(await bRes.json());
    } catch (err) {
      console.warn("Admin load error:", err);
    }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("user");
      if (raw) {
        const parsed = JSON.parse(raw);
        setCurrentUser(parsed);
        if (["admin", "super_admin"].includes(parsed?.role)) {
          loadAll();
        }
      }
    } catch {}
  }, [loadAll]);

  // Clean single-line sidebar labels
  const navItems: NavItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      badge: pendingArticles.length,
    },
    {
      id: "newsletter",
      label: "Newsletter",
      icon: Mail,
      badge: subscribers.length,
    },
    {
      id: "published",
      label: "Published Posts",
      icon: FileText,
      badge: publishedArticles.length,
    },
    { id: "users", label: "Users", icon: Users, badge: users.length },
    { id: "team", label: "Leadership / Team", icon: Award },
    { id: "ads", label: "Manage Ads", icon: Megaphone },
    {
      id: "contact",
      label: "Contact Submissions",
      icon: MessageSquare,
      badge: contacts.length,
    },
    {
      id: "leads",
      label: "Advertise Leads",
      icon: TrendingUp,
      badge: leads.length,
    },
    { id: "backups", label: "Database Backups", icon: Database },
  ];

  // Analytics KPI Cards rendered across ALL sections
  const analyticsKpis = useMemo(() => {
    const writersCount = users.filter((u) =>
      ["writer", "staff_writer", "contributor"].includes(u.role)
    ).length;
    const blockedCount = users.filter((u) => Boolean(u.is_held)).length;
    const newContactsCount = contacts.filter((c) => c.status === "New").length;
    const newLeadsCount = leads.filter((l) => l.status === "New").length;
    const totalTables = backupInfo?.tables
      ? Object.keys(backupInfo.tables).length
      : 0;
    const totalRows = backupInfo?.tables
      ? Object.values(backupInfo.tables).reduce((a, b) => a + b, 0)
      : 0;

    if (activeTab === "users") {
      return [
        { label: "Total Users", value: users.length },
        { label: "Writers & Contributors", value: writersCount },
        {
          label: "Readers",
          value: users.filter((u) => u.role === "reader").length,
        },
        { label: "Blocked / On Hold", value: blockedCount },
      ];
    }
    if (activeTab === "published") {
      return [
        { label: "Published Posts", value: publishedArticles.length },
        { label: "Pending Review", value: pendingArticles.length },
        {
          label: "Homepage Placed",
          value: publishedArticles.filter(
            (a) => a.homepage_placement && a.homepage_placement !== "None"
          ).length,
        },
        {
          label: "Total Views",
          value: publishedArticles.reduce((sum, a) => sum + (a.views || 0), 0),
        },
      ];
    }
    if (activeTab === "newsletter") {
      return [
        { label: "Total Subscribers", value: subscribers.length },
        {
          label: "Active",
          value: subscribers.filter((s) => s.status === "active").length,
        },
        { label: "Published Stories", value: publishedArticles.length },
        { label: "Categories", value: TAXONOMY.length },
      ];
    }
    if (activeTab === "team") {
      return [
        { label: "Total Members", value: teamMembers.length },
        {
          label: "Executives",
          value: teamMembers.filter((m) => m.section === "executive").length,
        },
        {
          label: "Contributors",
          value: teamMembers.filter((m) => m.section === "contributor").length,
        },
        { label: "Active Staff Users", value: writersCount },
      ];
    }
    if (activeTab === "ads") {
      return [
        { label: "Total Ad Slots", value: ads.length },
        { label: "Active Ads", value: ads.filter((a) => a.active).length },
        { label: "Advertise Leads", value: leads.length },
        { label: "New Leads", value: newLeadsCount },
      ];
    }
    if (activeTab === "contact") {
      return [
        { label: "Total Messages", value: contacts.length },
        { label: "New / Unread", value: newContactsCount },
        {
          label: "Reviewed",
          value: contacts.filter((c) => c.status === "Reviewed").length,
        },
        {
          label: "Resolved",
          value: contacts.filter((c) => c.status === "Resolved").length,
        },
      ];
    }
    if (activeTab === "leads") {
      return [
        { label: "Total Leads", value: leads.length },
        { label: "New Inquiries", value: newLeadsCount },
        {
          label: "Contacted",
          value: leads.filter((l) => l.status === "Contacted").length,
        },
        {
          label: "Closed Deals",
          value: leads.filter((l) => l.status === "Closed").length,
        },
      ];
    }
    if (activeTab === "backups") {
      return [
        { label: "Database Tables", value: totalTables },
        { label: "Total Rows", value: totalRows },
        { label: "Articles Stored", value: publishedArticles.length + pendingArticles.length },
        { label: "Users Stored", value: users.length },
      ];
    }
    // Overview default
    return [
      { label: "Pending Review", value: pendingArticles.length },
      { label: "Published Posts", value: publishedArticles.length },
      { label: "Total Users", value: users.length },
      { label: "Newsletter Subscribers", value: subscribers.length },
    ];
  }, [
    activeTab,
    pendingArticles,
    publishedArticles,
    users,
    subscribers,
    teamMembers,
    ads,
    contacts,
    leads,
    backupInfo,
  ]);

  // Article Actions
  const handleRejectArticle = async (art: ArticleData) => {
    if (!art.id) return;
    const reason = window.prompt("Enter rejection reason for the writer:");
    if (!reason) return;
    const res = await fetch("/api/articles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: art.id,
        status: "rejected",
        rejection_reason: reason,
      }),
    });
    if (res.ok) {
      showToast("Article rejected with feedback");
      loadAll();
    }
  };

  const handleDeleteArticle = async (id?: number) => {
    if (!id || !window.confirm("Delete this article permanently?")) return;
    const res = await fetch(`/api/articles?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Article deleted");
      loadAll();
    }
  };

  // User Actions (Create, Edit, Block/Unblock, Delete)
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data?.error || "Could not create user");
      return;
    }
    setNewUser({
      name: "",
      email: "",
      password: "",
      role: "writer",
      bio: "",
      linkedin_url: "",
    });
    setShowAddUserModal(false);
    showToast("User account created in database");
    loadAll();
  };

  const handleOpenEditUser = (u: any) => {
    setEditUser(u);
    setEditUserForm({
      id: u.id,
      name: u.name || "",
      email: u.email || "",
      password: "",
      role: u.role || "writer",
      bio: u.bio || "",
      linkedin_url: u.linkedin_url || "",
    });
  };

  const handleSaveEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      id: editUserForm.id,
      name: editUserForm.name.trim(),
      email: editUserForm.email.trim(),
      role: editUserForm.role,
      bio: editUserForm.bio.trim(),
      linkedin_url: editUserForm.linkedin_url.trim(),
    };
    if (editUserForm.password.trim().length >= 6) {
      payload.password = editUserForm.password.trim();
    }

    const res = await fetch("/api/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data?.error || "Could not update user");
      return;
    }
    setEditUser(null);
    showToast("User details updated in database");
    loadAll();
  };

  const handleToggleHoldUser = async (u: any) => {
    if (!canManageUser(u)) {
      showToast("You do not have permission to block this user");
      return;
    }
    const nextHeld = !u.is_held;
    const reason = nextHeld
      ? window.prompt("Reason for blocking this user:", "Policy or quota hold") ||
        "Account blocked"
      : "";
    const res = await fetch("/api/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, is_held: nextHeld, hold_reason: reason }),
    });
    if (res.ok) {
      showToast(nextHeld ? "User blocked" : "User unblocked");
      loadAll();
    }
  };

  const handleDeleteUser = async (u: any) => {
    if (!canManageUser(u)) {
      showToast("You do not have permission to delete this user");
      return;
    }
    if (!window.confirm(`Permanently delete user ${u.email}?`)) return;
    const res = await fetch(`/api/users?id=${u.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("User deleted from database");
      loadAll();
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (userFilter === "all") return true;
      if (userFilter === "super_admin") return u.role === "super_admin";
      if (userFilter === "admin") return u.role === "admin";
      if (userFilter === "writers")
        return (u.role === "writer" || u.role === "staff_writer") && !u.is_held;
      if (userFilter === "contributors")
        return u.role === "contributor" && !u.is_held;
      if (userFilter === "readers") return u.role === "reader";
      if (userFilter === "blocked") return Boolean(u.is_held);
      return true;
    });
  }, [users, userFilter]);

  const filteredPublished = useMemo(() => {
    const q = publishedSearch.trim().toLowerCase();
    return publishedArticles.filter((a) => {
      if (publishedCatFilter !== "All" && a.category !== publishedCatFilter)
        return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        (a.writer_name || "").toLowerCase().includes(q)
      );
    });
  }, [publishedArticles, publishedSearch, publishedCatFilter]);

  return (
    <DashboardShell
      portalTitle="ADMIN DASHBOARD"
      role="admin"
      navItems={navItems}
      activeTab={activeTab}
      hideSidebar={Boolean(editingArticle)}
      onTabChange={(id) => {
        setEditingArticle(null);
        setActiveTab(id as AdminTab);
      }}
      topAction={
        <button
          type="button"
          onClick={loadAll}
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#333333] hover:text-[#181716] border border-[#DCDCDC] bg-white px-3 py-1.5 rounded-[4px]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      }
    >
      {editingArticle ? (
        <WriterEditor
          initialArticle={editingArticle}
          userEmail={editingArticle.writer_email || currentUser?.email || "admin@forbes.com"}
          userName={editingArticle.writer_name || currentUser?.name || "Forbes Staff"}
          isAdminMode={true}
          onCancel={() => setEditingArticle(null)}
          onSaveSuccess={(_saved, action) => {
            setEditingArticle(null);
            loadAll();
            showToast(
              action === "published"
                ? "Article approved & published!"
                : "Article updated in database"
            );
          }}
        />
      ) : (
        <div className="space-y-6">
          {/* Analytics Boxes Shown On EVERY Admin Section — Donezo Bento Style */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {analyticsKpis.map((kpi, idx) => {
              const isHero = idx === 0;
              return (
                <div
                  key={kpi.label}
                  className={`rounded-2xl p-5 border shadow-[0_1px_3px_rgba(0,0,0,0.03)] ${
                    isHero
                      ? "bg-[#181716] border-[#181716] text-white"
                      : "bg-white border-[#EAEAEA] text-[#181716]"
                  }`}
                >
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
              );
            })}
          </div>

          {/* 1. OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="bg-white border border-[#EAEAEA] rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between pb-4 border-b border-[#EFEFEF] mb-4">
                <div>
                  <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-[#181716]">
                    Pending Review Queue
                  </h2>
                  <p className="text-[12.5px] text-[#666666] mt-0.5">
                    Review submitted writer stories, assign Main/Sub categories and Homepage Placement priority, then approve or reject.
                  </p>
                </div>
                <span className="text-[11.5px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full">
                  {pendingArticles.length} Pending
                </span>
              </div>

              {pendingArticles.length === 0 ? (
                <p className="py-10 text-center text-[13.5px] text-[#666666]">
                  No pending articles waiting for review right now.
                </p>
              ) : (
                <div className="divide-y divide-[#EFEFEF]">
                  {pendingArticles.map((art) => (
                    <div
                      key={art.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#DC0000]">
                          {art.category}
                        </span>
                        <h3 className="font-serif font-bold text-[17px] text-[#181716] mt-0.5">
                          {art.title}
                        </h3>
                        <p className="text-[12px] text-[#666666] mt-1">
                          By {art.writer_name} ({art.writer_email})
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingArticle(art)}
                          className="inline-flex items-center gap-1.5 bg-[#181716] hover:bg-[#333333] text-white text-[12px] font-semibold px-3.5 py-2 rounded-[4px]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Review &amp; Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectArticle(art)}
                          className="inline-flex items-center gap-1.5 border border-red-200 text-red-700 hover:bg-red-50 text-[12px] font-semibold px-3 py-2 rounded-[4px]"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. NEWSLETTER TAB */}
          {activeTab === "newsletter" && (
            <div className="bg-white border border-[#E5E5E5] rounded-[4px] p-6 shadow-2xs">
              <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-[#181716] pb-4 border-b border-[#EFEFEF] mb-4">
                Newsletter Subscribers ({subscribers.length})
              </h2>
              {subscribers.length === 0 ? (
                <p className="py-8 text-center text-[13.5px] text-[#666666]">
                  No newsletter subscribers yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-[#E5E5E5] text-[11px] uppercase tracking-wider text-[#666666]">
                        <th className="py-2.5 pr-4">Email</th>
                        <th className="py-2.5 pr-4">Categories</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F0F0]">
                      {subscribers.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 pr-4 font-medium">{s.email}</td>
                          <td className="py-3 pr-4 text-[#555555]">
                            {s.categories}
                          </td>
                          <td className="py-3 pr-4 capitalize">{s.status}</td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch(`/api/newsletter?id=${s.id}`, {
                                  method: "DELETE",
                                });
                                showToast("Subscriber removed");
                                loadAll();
                              }}
                              className="text-red-600 hover:underline text-[12px]"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 3. PUBLISHED POSTS TAB */}
          {activeTab === "published" && (
            <div className="bg-white border border-[#E5E5E5] rounded-[4px] p-6 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFEFEF]">
                <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-[#181716]">
                  Published Posts ({filteredPublished.length})
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={publishedCatFilter}
                    onChange={(e) => setPublishedCatFilter(e.target.value)}
                    className="h-[36px] px-3 border border-[#DCDCDC] rounded-[4px] text-[12.5px] bg-white"
                  >
                    <option value="All">All Categories</option>
                    {TAXONOMY.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={publishedSearch}
                      onChange={(e) => setPublishedSearch(e.target.value)}
                      placeholder="Search posts..."
                      className="h-[36px] pl-8 pr-3 border border-[#DCDCDC] rounded-[4px] text-[12.5px]"
                    />
                  </div>
                </div>
              </div>

              {filteredPublished.length === 0 ? (
                <p className="py-10 text-center text-[13.5px] text-[#666666]">
                  No published posts found.
                </p>
              ) : (
                <div className="divide-y divide-[#EFEFEF]">
                  {filteredPublished.map((art) => (
                    <div
                      key={art.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#DC0000]">
                            {art.category}
                          </span>
                          {art.homepage_placement &&
                            art.homepage_placement !== "None" && (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#181716] text-white">
                                {art.homepage_placement}
                              </span>
                            )}
                        </div>
                        <h3 className="font-serif font-bold text-[16.5px] text-[#181716] mt-0.5">
                          {art.title}
                        </h3>
                        <p className="text-[12px] text-[#666666] mt-0.5">
                          By {art.writer_name} • {art.views || 0} views
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          href={`/news/${art.slug}`}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#007AC8] border border-[#007AC8]/30 px-2.5 py-1.5 rounded-[4px]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>View</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => setEditingArticle(art)}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#181716] border border-[#DCDCDC] px-2.5 py-1.5 rounded-[4px]"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteArticle(art.id)}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-red-700 border border-red-200 px-2.5 py-1.5 rounded-[4px]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. USERS MANAGEMENT TAB (Popup Add, Eye View Details, Edit Details, Block, Delete) */}
          {activeTab === "users" && (
            <div className="bg-white border border-[#E5E5E5] rounded-[4px] p-6 shadow-2xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFEFEF]">
                <div>
                  <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-[#181716]">
                    User Management
                  </h2>
                  <p className="text-[12.5px] text-[#666666] mt-0.5">
                    {isSuperAdmin
                      ? "Super Admin access: Manage Admins, Writers, Contributors, and Readers."
                      : "Admin access: Manage Writers and Contributors only."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(true)}
                  className="inline-flex items-center gap-1.5 bg-[#DC0000] hover:bg-[#B30000] text-white text-[12.5px] font-semibold px-4 py-2 rounded-[4px]"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Add User</span>
                </button>
              </div>

              {/* Role Filter Sub-Tabs */}
              <div className="flex flex-wrap items-center gap-4 border-b border-[#EFEFEF]">
                {[
                  { id: "all", label: "All Users" },
                  { id: "super_admin", label: "Super Admins" },
                  { id: "admin", label: "Admins" },
                  { id: "writers", label: "Writers" },
                  { id: "contributors", label: "Contributors" },
                  { id: "readers", label: "Readers" },
                  { id: "blocked", label: "Blocked" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setUserFilter(t.id as UserFilterTab)}
                    className={`pb-2.5 text-[12px] font-bold uppercase tracking-wider border-b-2 transition-colors ${
                      userFilter === t.id
                        ? "border-[#DC0000] text-[#181716]"
                        : "border-transparent text-[#737373] hover:text-[#181716]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] text-[11px] uppercase tracking-wider text-[#666666]">
                      <th className="py-2.5 pr-4">User</th>
                      <th className="py-2.5 pr-4">Email</th>
                      <th className="py-2.5 pr-4">Role</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F0]">
                    {filteredUsers.map((u) => {
                      const manageable = canManageUser(u);
                      return (
                        <tr key={u.id}>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full overflow-hidden bg-[#181716] text-white text-[12px] font-serif font-bold flex items-center justify-center shrink-0">
                                {u.avatar_url ? (
                                  <img
                                    src={u.avatar_url}
                                    alt={u.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  (u.name || u.email || "U")
                                    .charAt(0)
                                    .toUpperCase()
                                )}
                              </div>
                              <span className="font-semibold text-[#181716]">
                                {u.name || "—"}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-[#4A4A4A]">{u.email}</td>
                          <td className="py-3 pr-4">
                            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#F4F4F4] text-[#181716]">
                              {formatRoleLabel(u.role)}
                            </span>
                          </td>
                          <td className="py-3 pr-4">
                            {u.is_held ? (
                              <span className="text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded">
                                Blocked
                              </span>
                            ) : (
                              <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded">
                                Active
                              </span>
                            )}
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {/* EYE ICON: View User Details Popup */}
                              <button
                                type="button"
                                title="View Details"
                                onClick={() => setViewUser(u)}
                                className="p-1.5 border border-[#DCDCDC] rounded hover:bg-gray-100 text-[#333333]"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              {manageable ? (
                                <>
                                  {/* EDIT ICON: Edit User Details Popup */}
                                  <button
                                    type="button"
                                    title="Edit User"
                                    onClick={() => handleOpenEditUser(u)}
                                    className="p-1.5 border border-[#DCDCDC] rounded hover:bg-blue-50 text-[#007AC8]"
                                  >
                                    <Edit className="w-3.5 h-3.5" />
                                  </button>

                                  {/* BLOCK / UNBLOCK BUTTON */}
                                  <button
                                    type="button"
                                    title={u.is_held ? "Unblock User" : "Block User"}
                                    onClick={() => handleToggleHoldUser(u)}
                                    className="inline-flex items-center gap-1 text-[11.5px] font-semibold px-2.5 py-1 border border-[#DCDCDC] rounded hover:bg-gray-50"
                                  >
                                    {u.is_held ? (
                                      <>
                                        <Unlock className="w-3 h-3 text-emerald-600" />
                                        <span>Unblock</span>
                                      </>
                                    ) : (
                                      <>
                                        <Ban className="w-3 h-3 text-amber-600" />
                                        <span>Block</span>
                                      </>
                                    )}
                                  </button>

                                  {/* DELETE BUTTON */}
                                  <button
                                    type="button"
                                    title="Delete User"
                                    onClick={() => handleDeleteUser(u)}
                                    className="p-1.5 text-red-700 border border-red-200 rounded hover:bg-red-50"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              ) : (
                                <span className="text-[11px] text-[#999999] pl-1">
                                  {u.role === "super_admin"
                                    ? "Protected"
                                    : "Super Admin"}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. LEADERSHIP / TEAM TAB */}
          {activeTab === "team" && (
            <div className="bg-white border border-[#EAEAEA] rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFEFEF]">
                <div>
                  <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-[#181716]">
                    Leadership &amp; Editorial Team
                  </h2>
                  <p className="text-[12.5px] text-[#666666] mt-0.5">
                    Add, edit, or reorder team members. Any change reflects immediately on{" "}
                    <Link href="/leadership" target="_blank" className="text-[#DC0000] hover:underline font-semibold">
                      /leadership
                    </Link>
                    .
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditingTeamMember(null);
                    setNewTeam({
                      name: "",
                      role_title: "",
                      section: "executive",
                      image_url: "",
                      bio: "",
                    });
                    setShowTeamModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 bg-[#181716] hover:bg-[#2E2D2B] text-white text-[12.5px] font-semibold px-4 py-2 rounded-full transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Member</span>
                </button>
              </div>

              {teamMembers.length === 0 ? (
                <p className="py-10 text-center text-[13.5px] text-[#666666]">
                  No leadership or contributor members added yet. Click <strong>Add Member</strong> to get started.
                </p>
              ) : (
                <div className="divide-y divide-[#EFEFEF]">
                  {teamMembers.map((m, idx) => {
                    const moveMember = async (direction: -1 | 1) => {
                      const targetIdx = idx + direction;
                      if (targetIdx < 0 || targetIdx >= teamMembers.length) return;
                      const reordered = [...teamMembers];
                      const [moved] = reordered.splice(idx, 1);
                      reordered.splice(targetIdx, 0, moved);
                      const orders = reordered.map((item, pos) => ({
                        id: item.id,
                        display_order: pos + 1,
                      }));
                      setTeamMembers(
                        reordered.map((item, pos) => ({
                          ...item,
                          display_order: pos + 1,
                        }))
                      );
                      const res = await fetch("/api/team/reorder", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ orders }),
                      });
                      if (res.ok) {
                        showToast("Team position updated — live on /leadership!");
                      } else {
                        loadAll();
                      }
                    };

                    return (
                      <div
                        key={m.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="text-[11px] font-bold text-[#999999] w-5 text-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="w-12 h-12 rounded-full bg-[#181716] text-white overflow-hidden flex items-center justify-center font-serif font-bold text-[15px] shrink-0 border border-[#E5E5E5]">
                            {m.image_url ? (
                              <img
                                src={m.image_url}
                                alt={m.name}
                                className="w-full h-full object-cover object-top"
                              />
                            ) : (
                              <span>{(m.name || "M").charAt(0).toUpperCase()}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-[14.5px] text-[#181716] truncate">
                              {m.name}
                            </p>
                            <p className="text-[12.5px] text-[#666666] truncate">
                              {m.role_title} •{" "}
                              <span className="uppercase font-semibold text-[#DC0000]">
                                {m.section}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveMember(-1)}
                            title="Move Up"
                            className="p-1.5 border border-[#DCDCDC] rounded hover:bg-gray-100 disabled:opacity-35"
                          >
                            <ChevronUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === teamMembers.length - 1}
                            onClick={() => moveMember(1)}
                            title="Move Down"
                            className="p-1.5 border border-[#DCDCDC] rounded hover:bg-gray-100 disabled:opacity-35"
                          >
                            <ChevronDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title="Edit Member"
                            onClick={() => {
                              setEditingTeamMember(m);
                              setNewTeam({
                                name: m.name || "",
                                role_title: m.role_title || "",
                                section: m.section || "executive",
                                image_url: m.image_url || "",
                                bio: m.bio || "",
                              });
                              setShowTeamModal(true);
                            }}
                            className="p-1.5 border border-[#DCDCDC] rounded hover:bg-blue-50 text-[#007AC8]"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Remove Member"
                            onClick={async () => {
                              if (!window.confirm(`Remove ${m.name} from Leadership?`)) return;
                              await fetch(`/api/team?id=${m.id}`, {
                                method: "DELETE",
                              });
                              showToast("Team member removed");
                              loadAll();
                            }}
                            className="p-1.5 border border-red-200 rounded hover:bg-red-50 text-red-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 6. MANAGE ADS TAB */}
          {activeTab === "ads" && (
            <div className="bg-white border border-[#E5E5E5] rounded-[4px] p-6 shadow-2xs space-y-5">
              <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-[#181716] pb-3 border-b border-[#EFEFEF]">
                Manage Ad Slots
              </h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/ads", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newAd),
                  });
                  if (res.ok) {
                    setNewAd({
                      name: "",
                      slot_key: "mid-banner",
                      dimensions: "970 x 200",
                      link: "",
                      image: "",
                    });
                    showToast("Ad slot saved to database");
                    loadAll();
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Campaign Name"
                  value={newAd.name}
                  onChange={(e) => setNewAd({ ...newAd, name: e.target.value })}
                  className="h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                />
                <input
                  type="text"
                  required
                  placeholder="Slot Key (e.g. top-banner)"
                  value={newAd.slot_key}
                  onChange={(e) =>
                    setNewAd({ ...newAd, slot_key: e.target.value })
                  }
                  className="h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                />
                <input
                  type="text"
                  placeholder="Image URL"
                  value={newAd.image}
                  onChange={(e) =>
                    setNewAd({ ...newAd, image: e.target.value })
                  }
                  className="h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                />
                <input
                  type="text"
                  placeholder="Target Link"
                  value={newAd.link}
                  onChange={(e) => setNewAd({ ...newAd, link: e.target.value })}
                  className="h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                />
                <button
                  type="submit"
                  className="h-[38px] bg-[#181716] text-white text-[12.5px] font-semibold rounded-[4px]"
                >
                  Save Ad Slot
                </button>
              </form>

              <div className="divide-y divide-[#EFEFEF]">
                {ads.map((ad) => (
                  <div
                    key={ad.id}
                    className="py-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-[14px] text-[#181716]">
                        {ad.name}{" "}
                        <span className="text-[11px] font-mono text-[#666666]">
                          ({ad.slot_key})
                        </span>
                      </p>
                      <p className="text-[12px] text-[#666666]">
                        {ad.dimensions} • {ad.link || "No link"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/ads?id=${ad.id}`, {
                          method: "DELETE",
                        });
                        showToast("Ad slot deleted");
                        loadAll();
                      }}
                      className="text-red-600 hover:underline text-[12px]"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. CONTACT SUBMISSIONS TAB */}
          {activeTab === "contact" && (
            <div className="bg-white border border-[#E5E5E5] rounded-[4px] p-6 shadow-2xs">
              <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-[#181716] pb-4 border-b border-[#EFEFEF] mb-4">
                Contact Submissions ({contacts.length})
              </h2>
              {contacts.length === 0 ? (
                <p className="py-8 text-center text-[13.5px] text-[#666666]">
                  No contact submissions yet. Messages from /contact-us appear here instantly.
                </p>
              ) : (
                <div className="divide-y divide-[#EFEFEF]">
                  {contacts.map((c) => (
                    <div key={c.id} className="py-4 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-[14.5px] text-[#181716]">
                          {c.subject} —{" "}
                          <span className="font-normal text-[#555555]">
                            {c.name} ({c.email})
                          </span>
                        </p>
                        <div className="flex items-center gap-2">
                          <select
                            value={c.status || "New"}
                            onChange={async (e) => {
                              await fetch("/api/contact", {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  id: c.id,
                                  status: e.target.value,
                                }),
                              });
                              showToast("Status updated");
                              loadAll();
                            }}
                            className="h-[30px] px-2 border border-[#DCDCDC] rounded text-[12px]"
                          >
                            <option value="New">New</option>
                            <option value="Reviewed">Reviewed</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/contact?id=${c.id}`, {
                                method: "DELETE",
                              });
                              showToast("Submission deleted");
                              loadAll();
                            }}
                            className="text-red-600 hover:underline text-[12px]"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="text-[13px] text-[#4A4A4A]">{c.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 8. ADVERTISE LEADS TAB */}
          {activeTab === "leads" && (
            <div className="bg-white border border-[#E5E5E5] rounded-[4px] p-6 shadow-2xs">
              <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-[#181716] pb-4 border-b border-[#EFEFEF] mb-4">
                Advertise Leads ({leads.length})
              </h2>
              {leads.length === 0 ? (
                <p className="py-8 text-center text-[13.5px] text-[#666666]">
                  No advertising leads yet. Inquiries from /advertise appear here instantly.
                </p>
              ) : (
                <div className="divide-y divide-[#EFEFEF]">
                  {leads.map((l) => (
                    <div key={l.id} className="py-4 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-[14.5px] text-[#181716]">
                          {l.name} {l.company ? `(${l.company})` : ""} —{" "}
                          <span className="text-[#DC0000]">
                            {l.service_option}
                          </span>
                        </p>
                        <div className="flex items-center gap-2">
                          <select
                            value={l.status || "New"}
                            onChange={async (e) => {
                              await fetch("/api/advertise", {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  id: l.id,
                                  status: e.target.value,
                                }),
                              });
                              showToast("Lead status updated");
                              loadAll();
                            }}
                            className="h-[30px] px-2 border border-[#DCDCDC] rounded text-[12px]"
                          >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Closed">Closed</option>
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/advertise?id=${l.id}`, {
                                method: "DELETE",
                              });
                              showToast("Lead deleted");
                              loadAll();
                            }}
                            className="text-red-600 hover:underline text-[12px]"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="text-[12.5px] text-[#555555]">
                        Email: {l.email} {l.phone ? `• Phone: ${l.phone}` : ""}{" "}
                        {l.whatsapp ? `• WhatsApp: ${l.whatsapp}` : ""}
                      </p>
                      {l.requirements && (
                        <p className="text-[13px] text-[#4A4A4A]">
                          {l.requirements}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 9. DATABASE BACKUPS TAB */}
          {activeTab === "backups" && (
            <div className="bg-white border border-[#E5E5E5] rounded-[4px] p-6 shadow-2xs space-y-4">
              <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-[#181716] pb-3 border-b border-[#EFEFEF]">
                Database Status &amp; Backups ({backupInfo?.database || "forbes_news"})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {backupInfo?.tables &&
                  Object.entries(backupInfo.tables).map(([tbl, count]) => (
                    <div
                      key={tbl}
                      className="border border-[#E5E5E5] rounded-[4px] p-3.5 bg-[#FAFAFA]"
                    >
                      <p className="text-[11px] font-mono text-[#666666] truncate">
                        {tbl}
                      </p>
                      <p className="text-[20px] font-bold text-[#181716] mt-1">
                        {count} rows
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* POPUP MODAL 1: ADD USER */}
      {showAddUserModal && (
        <div
          className="fixed inset-0 z-[90] bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowAddUserModal(false)}
        >
          <div
            className="bg-white w-full max-w-[480px] rounded-[6px] shadow-2xl border border-[#E5E5E5] max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#EFEFEF] flex items-center justify-between">
              <h3 className="font-serif font-bold text-[20px] text-[#181716]">
                Add New User
              </h3>
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="p-1 rounded hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  Password (min. 6 chars) *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({ ...newUser, password: e.target.value })
                  }
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  Role *
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({ ...newUser, role: e.target.value })
                  }
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px] bg-white"
                >
                  {isSuperAdmin && <option value="admin">Admin</option>}
                  <option value="writer">Writer</option>
                  <option value="contributor">Contributor</option>
                  {isSuperAdmin && <option value="reader">Reader</option>}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  Bio (Optional)
                </label>
                <textarea
                  rows={2}
                  value={newUser.bio}
                  onChange={(e) =>
                    setNewUser({ ...newUser, bio: e.target.value })
                  }
                  className="w-full p-2.5 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  LinkedIn URL (Optional)
                </label>
                <input
                  type="url"
                  value={newUser.linkedin_url}
                  onChange={(e) =>
                    setNewUser({ ...newUser, linkedin_url: e.target.value })
                  }
                  placeholder="https://linkedin.com/in/..."
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 text-[13px] font-semibold text-[#555555]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#DC0000] hover:bg-[#B30000] text-white text-[13px] font-semibold rounded-[4px]"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL 2: VIEW USER DETAILS (Eye Icon) */}
      {viewUser && (
        <div
          className="fixed inset-0 z-[90] bg-black/60 flex items-center justify-center p-4"
          onClick={() => setViewUser(null)}
        >
          <div
            className="bg-white w-full max-w-[460px] rounded-[6px] shadow-2xl border border-[#E5E5E5]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#EFEFEF] flex items-center justify-between">
              <h3 className="font-serif font-bold text-[20px] text-[#181716]">
                User Details
              </h3>
              <button
                type="button"
                onClick={() => setViewUser(null)}
                className="p-1 rounded hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-[#181716] text-white flex items-center justify-center font-serif font-bold text-[22px] shrink-0">
                  {viewUser.avatar_url ? (
                    <img
                      src={viewUser.avatar_url}
                      alt={viewUser.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (viewUser.name || viewUser.email || "U")
                      .charAt(0)
                      .toUpperCase()
                  )}
                </div>
                <div>
                  <p className="text-[18px] font-bold text-[#181716]">
                    {viewUser.name || "Unnamed User"}
                  </p>
                  <p className="text-[13px] text-[#555555]">{viewUser.email}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#181716] text-white">
                      {formatRoleLabel(viewUser.role)}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        viewUser.is_held
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      }`}
                    >
                      {viewUser.is_held ? "Blocked" : "Active"}
                    </span>
                  </div>
                </div>
              </div>

              {viewUser.is_held && viewUser.hold_reason && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-[12.5px] text-red-800">
                  <strong>Block Reason:</strong> {viewUser.hold_reason}
                </div>
              )}

              <div className="pt-2 border-t border-[#EFEFEF] space-y-2 text-[13px]">
                <p>
                  <strong className="text-[#555555]">Bio:</strong>{" "}
                  {viewUser.bio || "No bio added yet."}
                </p>
                {viewUser.linkedin_url && (
                  <p className="flex items-center gap-1.5">
                    <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                    <a
                      href={viewUser.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#007AC8] hover:underline truncate"
                    >
                      {viewUser.linkedin_url}
                    </a>
                  </p>
                )}
                <p className="text-[12px] text-[#737373]">
                  Joined:{" "}
                  {viewUser.created_at
                    ? new Date(viewUser.created_at).toLocaleDateString()
                    : "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 3: EDIT USER DETAILS (Edit Icon) */}
      {editUser && (
        <div
          className="fixed inset-0 z-[90] bg-black/60 flex items-center justify-center p-4"
          onClick={() => setEditUser(null)}
        >
          <div
            className="bg-white w-full max-w-[480px] rounded-[6px] shadow-2xl border border-[#E5E5E5] max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#EFEFEF] flex items-center justify-between">
              <h3 className="font-serif font-bold text-[20px] text-[#181716]">
                Edit User Details
              </h3>
              <button
                type="button"
                onClick={() => setEditUser(null)}
                className="p-1 rounded hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEditUser} className="p-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={editUserForm.name}
                  onChange={(e) =>
                    setEditUserForm({ ...editUserForm, name: e.target.value })
                  }
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={editUserForm.email}
                  onChange={(e) =>
                    setEditUserForm({ ...editUserForm, email: e.target.value })
                  }
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  Role *
                </label>
                <select
                  value={editUserForm.role}
                  onChange={(e) =>
                    setEditUserForm({ ...editUserForm, role: e.target.value })
                  }
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px] bg-white"
                >
                  {(isSuperAdmin || editUserForm.role === "admin") && (
                    <option value="admin">Admin</option>
                  )}
                  <option value="writer">Writer</option>
                  <option value="contributor">Contributor</option>
                  {(isSuperAdmin || editUserForm.role === "reader") && (
                    <option value="reader">Reader</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  New Password (leave blank to keep current)
                </label>
                <input
                  type="password"
                  minLength={6}
                  value={editUserForm.password}
                  onChange={(e) =>
                    setEditUserForm({
                      ...editUserForm,
                      password: e.target.value,
                    })
                  }
                  placeholder="Optional password reset"
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  Bio
                </label>
                <textarea
                  rows={2}
                  value={editUserForm.bio}
                  onChange={(e) =>
                    setEditUserForm({ ...editUserForm, bio: e.target.value })
                  }
                  className="w-full p-2.5 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={editUserForm.linkedin_url}
                  onChange={(e) =>
                    setEditUserForm({
                      ...editUserForm,
                      linkedin_url: e.target.value,
                    })
                  }
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditUser(null)}
                  className="px-4 py-2 text-[13px] font-semibold text-[#555555]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#181716] hover:bg-[#333333] text-white text-[13px] font-semibold rounded-[4px]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT TEAM MEMBER POPUP MODAL */}
      {showTeamModal && (
        <div
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowTeamModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-[#EAEAEA] w-full max-w-[500px] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#EFEFEF] flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#181716]">
                {editingTeamMember ? "Edit Leadership Member" : "Add Leadership Member"}
              </h3>
              <button
                type="button"
                onClick={() => setShowTeamModal(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-[#666666]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const url = "/api/team";
                const method = editingTeamMember ? "PUT" : "POST";
                const payload = editingTeamMember
                  ? { id: editingTeamMember.id, ...newTeam }
                  : newTeam;
                const res = await fetch(url, {
                  method,
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(payload),
                });
                if (res.ok) {
                  setShowTeamModal(false);
                  setEditingTeamMember(null);
                  setNewTeam({
                    name: "",
                    role_title: "",
                    section: "executive",
                    image_url: "",
                    bio: "",
                  });
                  showToast(
                    editingTeamMember
                      ? "Member updated — live on /leadership!"
                      : "Member added — live on /leadership!"
                  );
                  loadAll();
                } else {
                  const err = await res.json().catch(() => ({}));
                  showToast(err?.error || "Could not save team member");
                }
              }}
              className="p-6 space-y-4 max-h-[78vh] overflow-y-auto"
            >
              {/* Photo Upload + Preview */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#181716] text-white overflow-hidden flex items-center justify-center font-serif font-bold text-[22px] shrink-0 border border-[#E5E5E5]">
                  {newTeam.image_url ? (
                    <img
                      src={newTeam.image_url}
                      alt="Member preview"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span>{(newTeam.name || "M").charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#DCDCDC] hover:border-[#181716] text-[12px] font-semibold cursor-pointer bg-[#FAFAFA]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingTeamImg ? "Uploading..." : "Upload Photo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingTeamImg}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingTeamImg(true);
                        try {
                          const uploaded = await uploadCompressedImage(file, "team");
                          setNewTeam((prev) => ({ ...prev, image_url: uploaded.url }));
                        } finally {
                          setUploadingTeamImg(false);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Or paste photo URL (https://...)"
                    value={newTeam.image_url}
                    onChange={(e) =>
                      setNewTeam({ ...newTeam, image_url: e.target.value })
                    }
                    className="w-full h-[36px] px-3 border border-[#DCDCDC] rounded-[4px] text-[12px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newTeam.name}
                  onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                  placeholder="e.g. Jane Doe"
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                    Position / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTeam.role_title}
                    onChange={(e) =>
                      setNewTeam({ ...newTeam, role_title: e.target.value })
                    }
                    placeholder="e.g. Editor-in-Chief"
                    className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                    Section *
                  </label>
                  <select
                    value={newTeam.section}
                    onChange={(e) =>
                      setNewTeam({ ...newTeam, section: e.target.value })
                    }
                    className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px] bg-white"
                  >
                    <option value="executive">Executive Leadership</option>
                    <option value="contributor">Our Contributors</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                  Bio / Description
                </label>
                <textarea
                  rows={3}
                  value={newTeam.bio}
                  onChange={(e) => setNewTeam({ ...newTeam, bio: e.target.value })}
                  placeholder="Short biography displayed on the Leadership page..."
                  className="w-full p-2.5 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTeamModal(false)}
                  className="px-4 py-2 text-[13px] font-semibold text-[#555555]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#181716] hover:bg-[#2E2D2B] text-white text-[13px] font-semibold rounded-full"
                >
                  {editingTeamMember ? "Save Changes" : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#181716] text-white text-[13px] font-semibold px-4 py-3 rounded-[4px] shadow-xl">
          {toast}
        </div>
      )}
    </DashboardShell>
  );
}
