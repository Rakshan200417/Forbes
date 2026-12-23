"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, LogOut, ChevronDown, Settings } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { formatRoleLabel, getDashboardPathForRole } from "@/lib/roleRouting";
import ProfileSettingsModal from "@/components/profile/ProfileSettingsModal";

export interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string | number;
}

interface DashboardShellProps {
  portalTitle: string;
  role: "writer" | "admin";
  navItems: NavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  topAction?: React.ReactNode;
  hideSidebar?: boolean;
  children: React.ReactNode;
}

export default function DashboardShell({
  portalTitle,
  role,
  navItems,
  activeTab,
  onTabChange,
  topAction,
  hideSidebar = false,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<{
    name?: string;
    email: string;
    role: string;
    avatar_url?: string;
  } | null>(null);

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

        const isAllowed =
          role === "admin"
            ? ["admin", "super_admin"].includes(parsed.role)
            : ["writer", "staff_writer", "contributor"].includes(parsed.role);

        if (!isAllowed) {
          router.replace(getDashboardPathForRole(parsed.role));
          return;
        }

        setUser(parsed);
        setAuthReady(true);

        fetch(`/api/profile?email=${encodeURIComponent(parsed.email)}`)
          .then((r) => r.json())
          .then((data) => {
            if (data?.profile) {
              const hydrated = {
                ...parsed,
                name: data.profile.full_name || parsed.name,
                avatar_url: data.profile.avatar_url || parsed.avatar_url || "",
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
  }, [role, router]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [dropdownOpen]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    localStorage.removeItem("user");
    window.dispatchEvent(new CustomEvent("userProfileUpdated"));
    router.push("/");
  };

  if (!authReady || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6] text-[#555555] text-[13.5px] font-medium">
        Checking credentials...
      </div>
    );
  }

  const displayName = user.name || user.email.split("@")[0] || "User";
  const initial = displayName.charAt(0).toUpperCase();
  const roleBadgeLabel = formatRoleLabel(user.role);

  // Full-screen editor mode: left sidebar completely disappears
  if (hideSidebar) {
    return (
      <div className="min-h-screen bg-[#F3F4F6] text-[#181716] font-sans">
        {children}
        <ProfileSettingsModal
          isOpen={profileOpen}
          onClose={() => setProfileOpen(false)}
          user={user}
          onProfileUpdated={(u) => setUser(u)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F3F4F6] text-[#181716] font-sans p-2.5 sm:p-4 lg:p-5 gap-4">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* Left Sidebar — Donezo Rounded Layout with Dark Forbes Surface */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-5 left-0 z-50 h-screen lg:h-[calc(100vh-40px)] w-[252px] bg-[#181716] text-white lg:rounded-2xl border-r lg:border border-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.08)] flex flex-col shrink-0 transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Clean Brand Logo Only */}
        <div className="h-[68px] px-6 flex items-center justify-between shrink-0">
          <Link href="/" className="inline-flex items-center">
            <img
              src={siteConfig.logos.headerLight}
              alt={siteConfig.brandName}
              className="h-[26px] w-auto"
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links with Donezo Left Vertical Indicator Bar */}
        <nav className="px-3 pb-4 pt-2 flex-1 overflow-y-auto space-y-1">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">
            Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id);
                  setSidebarOpen(false);
                }}
                className={`relative w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13px] text-left transition-colors ${
                  isActive
                    ? "bg-white/15 text-white font-bold"
                    : "text-white/70 font-medium hover:bg-white/10 hover:text-white"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-3 top-2 bottom-2 w-[4px] rounded-r-full bg-[#DC0000]"
                  />
                )}
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-[17px] h-[17px] shrink-0 ${
                      isActive ? "text-white" : "text-white/60"
                    }`}
                  />
                  <span className="truncate whitespace-nowrap text-left">
                    {item.label}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col gap-4">
        {/* Main Top Bar — Donezo-Style Rounded White Floating Card */}
        <header className="sticky top-2.5 sm:top-4 lg:top-5 z-30 h-[68px] bg-white rounded-2xl border border-[#EAEAEA] shadow-[0_1px_3px_rgba(0,0,0,0.03)] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl hover:bg-[#F3F4F6] text-[#181716]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-[15px] sm:text-[17px] font-bold tracking-[-0.01em] text-[#181716] truncate">
              {portalTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {topAction}

            {/* Top-Right Profile Dropdown (Donezo Clean Avatar Cluster) */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((p) => !p)}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-full hover:bg-[#F5F5F6] transition-colors"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden bg-[#181716] text-white flex items-center justify-center font-serif font-bold text-[13.5px] shrink-0">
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

                <div className="hidden sm:flex flex-col items-start leading-tight pr-0.5">
                  <span className="text-[13px] font-bold text-[#181716] max-w-[150px] truncate">
                    {displayName}
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#777777] max-w-[150px] truncate">
                    {roleBadgeLabel}
                  </span>
                </div>

                <ChevronDown className="w-3.5 h-3.5 text-[#777777]" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-[236px] bg-white border border-[#EAEAEA] shadow-xl rounded-2xl py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-[#F0F0F0]">
                    <p className="text-[13px] font-bold text-[#181716] truncate">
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
                    className="w-full px-4 py-2.5 text-left text-[13px] font-medium text-[#181716] hover:bg-[#F5F5F6] flex items-center gap-2.5"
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
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 w-full pb-6">{children}</main>
      </div>

      {/* Centered Profile Settings Popup */}
      <ProfileSettingsModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        onProfileUpdated={(u) => setUser(u)}
      />
    </div>
  );
}
