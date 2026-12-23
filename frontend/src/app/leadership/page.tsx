import React from "react";
import type { Metadata } from "next";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import LeadershipClient, { TeamMember } from "@/components/leadership/LeadershipClient";
import { siteConfig } from "@/config/siteConfig";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Leadership & Team | ${siteConfig.brandName}`,
  description: `Meet the executive leadership and contributors powering ${siteConfig.legalName}.`,
};

async function fetchTeamMembers(): Promise<TeamMember[]> {
  try {
    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");
    const res = await fetch(`${apiUrl}/api/team?_t=${Date.now()}`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.members) ? data.members : [];
  } catch {
    return [];
  }
}

export default async function LeadershipPage() {
  const members = await fetchTeamMembers();
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">
        <LeadershipClient members={members} />
      </div>
      <Footer />
    </div>
  );
}
