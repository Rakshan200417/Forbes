import {
  BREAKING_NEWS_MOCK,
  CATEGORY_BAND_MOCKS,
  COVER_STORY_MOCK,
  EDITORS_PICKS_MOCK,
  FEATURED_CAROUSEL_MOCK,
  HERO_SUB_STORIES_MOCK,
  NEW_FOR_YOU_MOCK,
  TRENDING_MOCK,
  HomeArticle,
} from "@/data/mockHomeData";

export interface FullArticle {
  id: number | string;
  slug: string;
  title: string;
  deck: string;
  content: string;
  category: string;
  subcategories?: string[];
  writer_name: string;
  writer_role?: string;
  writer_email?: string;
  image?: string;
  image_caption?: string;
  image_credit?: string;
  read_time?: string;
  views?: number;
  homepage_placement?: string;
  isTopArticle: boolean;
  topLabel?: string;
  created_at?: string;
  updated_at?: string;
}

export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getAllMockArticles(): HomeArticle[] {
  const raw: HomeArticle[] = [
    COVER_STORY_MOCK,
    ...HERO_SUB_STORIES_MOCK,
    ...BREAKING_NEWS_MOCK,
    ...NEW_FOR_YOU_MOCK,
    ...TRENDING_MOCK,
    ...EDITORS_PICKS_MOCK,
    ...FEATURED_CAROUSEL_MOCK,
    ...Object.values(CATEGORY_BAND_MOCKS).flat(),
  ];
  const seen = new Set<string>();
  return raw.filter((item) => {
    if (seen.has(item.slug)) return false;
    seen.add(item.slug);
    return true;
  });
}

function isMockTopArticle(slug: string): { isTop: boolean; label: string } {
  if (slug === COVER_STORY_MOCK.slug) {
    return { isTop: true, label: "COVER STORY" };
  }
  for (const bandList of Object.values(CATEGORY_BAND_MOCKS)) {
    if (bandList[0]?.slug === slug) {
      return { isTop: true, label: "EDITORS' PICK" };
    }
  }
  return { isTop: false, label: "" };
}

function mapDbToFull(a: any): FullArticle {
  let subs: string[] = [];
  try {
    subs = Array.isArray(a.subcategories)
      ? a.subcategories
      : JSON.parse(a.subcategories || "[]");
  } catch {}
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    deck: a.deck || "",
    content: a.content || "",
    category: a.category || "Business",
    subcategories: subs,
    writer_name: a.writer_name || "Forbes Staff",
    writer_role: a.writer_role || "Forbes Staff",
    writer_email: a.writer_email || "",
    image: a.image || "",
    image_caption: a.image_caption || "",
    image_credit: a.image_credit || "",
    read_time: a.read_time || "4 min read",
    views: Number(a.views || 0),
    homepage_placement: a.homepage_placement || "None",
    isTopArticle: Boolean(a.is_top_article),
    topLabel: a.top_label || "EDITORS' PICK",
    created_at: a.created_at,
    updated_at: a.updated_at,
  };
}

export function mapDbToHomeCard(a: any): HomeArticle {
  return {
    id: String(a.id || a.slug),
    slug: a.slug,
    title: a.title,
    deck: a.deck || "",
    author: a.writer_name || "Forbes Staff",
    authorRole: "Forbes Staff",
    authorSlug: slugifyName(a.writer_name || "forbes-staff"),
    category: a.category || "Business",
    image: a.image || undefined,
    timeAgo: a.updated_at || a.created_at ? formatRelativeDate(a.updated_at || a.created_at) : undefined,
    viewsLabel: a.views ? `${Number(a.views).toLocaleString()} views` : undefined,
  };
}

export function formatRelativeDate(dateStr?: string): string {
  if (!dateStr) return "Recently";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "Recently";
  const diffMs = Date.now() - d.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays <= 7) return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatArticleTimestamp(dateStr?: string): string {
  const d = dateStr ? new Date(dateStr) : new Date();
  if (Number.isNaN(d.getTime())) return "Published recently";
  return `Published ${d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  })}, ${d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })} EST`;
}

export async function fetchArticleBySlug(slug: string): Promise<FullArticle | null> {
  // 1. Live MySQL backend first (includes dynamic is_top_article flag)
  try {
    const res = await fetch(
      `${API_BASE}/api/public?action=bySlug&slug=${encodeURIComponent(slug)}&incrementViews=true`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const data = await res.json();
      if (data?.article) {
        return mapDbToFull(data.article);
      }
    }
  } catch {}

  // 2. Fallback to mock article (automatically uses Top layout for Cover Story + #1 lead of each category band)
  const mock = getAllMockArticles().find((a) => a.slug === slug);
  if (!mock) return null;

  const topInfo = isMockTopArticle(slug);

  return {
    id: mock.id,
    slug: mock.slug,
    title: mock.title,
    deck:
      mock.deck ||
      `In-depth reporting and analysis from our ${mock.category} desk covering key market shifts, executive decisions, and what comes next.`,
    content: `
      <p>The industry landscape is shifting rapidly as global executives and institutional investors evaluate developments around <strong>${mock.title}</strong>. According to analysts briefed on the latest data, organizations moving decisively on capital allocation, operational resilience, and long-term strategy are pulling ahead of peers across both developed and emerging markets.</p>
      <p>To meet the challenge, senior decision-makers are accelerating investments in core infrastructure, next-generation technology platforms, and disciplined balance-sheet management. Executives interviewed across the sector note that execution speed—not just scale—is increasingly determining market share heading into 2027.</p>
      <h2>Key Strategic Shifts Ahead</h2>
      <p>Across global boardrooms, leaders emphasize three priorities: modernizing customer experiences, diversifying cross-border supply chains, and adapting governance frameworks to match evolving regulatory expectations.</p>
      <p>Analysts expect capital deployment to broaden meaningfully over the next several quarters as clarity improves around interest rates, trade corridors, and enterprise technology budgets.</p>
      <p>Check back for continued reporting and follow-up commentary from our ${mock.category} desk as new filings and executive briefings are released.</p>
    `,
    category: mock.category,
    writer_name: mock.author,
    writer_role: mock.authorRole || "Forbes Staff",
    image: mock.image || "",
    image_caption: `${mock.title} — editorial feature coverage.`,
    image_credit: "EDITORIAL ARCHIVE",
    read_time: "5 min read",
    isTopArticle: topInfo.isTop,
    topLabel: topInfo.label || "EDITORS' PICK",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export async function fetchRelatedArticles(category: string, currentSlug: string, limit = 8): Promise<HomeArticle[]> {
  try {
    const res = await fetch(
      `${API_BASE}/api/public?action=related&category=${encodeURIComponent(category)}&currentSlug=${encodeURIComponent(currentSlug)}&limit=${limit}`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.articles) && data.articles.length >= 4) {
        return data.articles.map(mapDbToHomeCard);
      }
    }
  } catch {}

  const mocks = getAllMockArticles().filter((a) => a.slug !== currentSlug && a.image);
  const sameCat = mocks.filter((a) => a.category.toLowerCase() === category.toLowerCase());
  const others = mocks.filter((a) => a.category.toLowerCase() !== category.toLowerCase());
  return [...sameCat, ...others].slice(0, limit);
}

export async function fetchLivePlacement(placement: string, limit = 5): Promise<HomeArticle[]> {
  try {
    const res = await fetch(
      `${API_BASE}/api/public?action=byPlacement&placement=${encodeURIComponent(placement)}&limit=${limit}`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.articles)) {
        return data.articles.map(mapDbToHomeCard);
      }
    }
  } catch {}
  return [];
}

export async function fetchLiveCategory(
  category: string,
  limit = 10,
  excludeHomepagePlaced = false,
  mainCategoryOnly = false
): Promise<HomeArticle[]> {
  try {
    const qs = new URLSearchParams({
      action: "byCategory",
      category,
      limit: String(limit),
      excludeHomepagePlaced: String(excludeHomepagePlaced),
      mainCategoryOnly: String(mainCategoryOnly),
    });
    const res = await fetch(`${API_BASE}/api/public?${qs.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.articles)) {
        return data.articles.map(mapDbToHomeCard);
      }
    }
  } catch {}
  return [];
}

export async function fetchAuthorData(
  slug: string,
  sort: "latest" | "popular" | "archive" = "latest"
): Promise<{
  profile: {
    name: string;
    role_title: string;
    edition: string;
    bio: string;
    avatar_url: string;
  };
  articles: HomeArticle[];
  totalArticles: number;
}> {
  try {
    const res = await fetch(
      `${API_BASE}/api/public?action=byAuthor&slug=${encodeURIComponent(slug)}&sort=${sort}&limit=20`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.articles) && data.articles.length > 0 && data.profile) {
        return {
          profile: data.profile,
          articles: data.articles.map(mapDbToHomeCard),
          totalArticles: Number(data.totalArticles || data.articles.length),
        };
      }
    }
  } catch {}

  const allMocks = getAllMockArticles();
  const matched = allMocks.filter(
    (a) => slugifyName(a.author) === slug.toLowerCase()
  );
  const displayName =
    matched[0]?.author ||
    slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  return {
    profile: {
      name: displayName,
      role_title: matched[0]?.authorRole || "Forbes Staff",
      edition: "ASIA",
      bio: `I cover global business, markets, corporate leadership, and technology trends with a focus on exclusive interviews and data-driven reporting across major economies.`,
      avatar_url: "",
    },
    articles: matched.length > 0 ? matched : allMocks.slice(0, 6),
    totalArticles: matched.length > 0 ? matched.length : 6,
  };
}
